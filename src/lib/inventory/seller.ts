import { db, json, txImmediate } from '../db';
import { slugify } from '../format';
import { resolveImage } from '../images';
import { ALLOCATION_SELECT, SHIP_BY_HOURS, fulfil, setStock, setTracking, removeStockRow, type AllocationView } from './stock';

/**
 * Read models and actions for the vendor's Seller Hub. Every function is scoped to one
 * source id, so a vendor can only ever see or change their own listings and order lines.
 * Nothing here exposes prices.
 */

function D(): any {
  const d = db();
  if (!d) throw new Error('The Seller Hub is unavailable right now.');
  return d;
}

export function productImage(image: string, images: string): string {
  const key = json<string[]>(images, [])[0] || image || '';
  if (!key) return '';
  try {
    const res = resolveImage(key);
    return res.kind === 'upload' ? res.src : res.meta.src;
  } catch {
    return '';
  }
}

/* ------------------------------ Orders ------------------------------ */

export type OrderTab = 'unshipped' | 'shipped' | 'delivered' | 'cancelled';

const TAB_STATUS: Record<OrderTab, string[]> = {
  unshipped: ['ASSIGNED', 'ACCEPTED'],
  shipped: ['SHIPPED'],
  delivered: ['DELIVERED', 'RETURNED'],
  cancelled: ['CANCELLED', 'REJECTED'],
};

export interface SellerLine extends AllocationView {
  image: string;
}

export interface SellerOrder {
  orderId: number;
  ref: string;
  placedAt: string;
  assignedAt: string | null;
  shipBy: Date | null;
  late: boolean;
  customer: { name: string; phone: string; line1: string; line2: string; city: string; state: string; pincode: string };
  lines: SellerLine[];
}

const parseUtc = (s: string | null) => (s ? new Date(s.includes('T') ? s : s.replace(' ', 'T') + 'Z') : null);

export function sellerOrders(sourceId: number, tab: OrderTab, q = '', limit = 100): SellerOrder[] {
  const statuses = TAB_STATUS[tab];
  const params: any[] = [sourceId, ...statuses];
  let search = '';
  if (q) {
    search = ' AND (o.order_id LIKE ? OR o.customer_name LIKE ?)';
    params.push(`%${q}%`, `%${q}%`);
  }
  const rows = D()
    .prepare(
      `${ALLOCATION_SELECT.replace('SELECT a.id,', 'SELECT p.image AS p_image, p.images AS p_images, a.id,')}
       WHERE a.source_id = ? AND a.status IN (${statuses.map(() => '?').join(',')})${search}
       ORDER BY ${tab === 'unshipped' ? 'a.assigned_at ASC' : 'a.updated_at DESC'}, a.id
       LIMIT 400`,
    )
    .all(...params) as (AllocationView & { p_image: string; p_images: string })[];

  const byOrder = new Map<number, SellerOrder>();
  for (const r of rows) {
    let o = byOrder.get(r.order_id);
    if (!o) {
      const assigned = parseUtc(r.assigned_at);
      const shipBy = assigned ? new Date(+assigned + SHIP_BY_HOURS * 3600_000) : null;
      o = {
        orderId: r.order_id,
        ref: r.order_ref,
        placedAt: r.created_at,
        assignedAt: r.assigned_at,
        shipBy,
        late: tab === 'unshipped' && !!shipBy && shipBy.getTime() < Date.now(),
        customer: { name: r.customer_name, phone: r.customer_phone, line1: r.address_line1, line2: r.address_line2, city: r.city, state: r.state, pincode: r.pincode },
        lines: [],
      };
      byOrder.set(r.order_id, o);
    }
    o.lines.push({ ...r, image: productImage(r.p_image, r.p_images) });
  }
  return [...byOrder.values()].slice(0, limit);
}

export function sellerCounts(sourceId: number) {
  const d = D();
  const n = (sql: string, ...p: any[]) => (d.prepare(sql).get(sourceId, ...p) as { n: number }).n;
  return {
    toShip: n("SELECT COUNT(DISTINCT order_id) AS n FROM inv_allocations WHERE source_id = ? AND status IN ('ASSIGNED','ACCEPTED')"),
    late: n(`SELECT COUNT(DISTINCT order_id) AS n FROM inv_allocations WHERE source_id = ? AND status IN ('ASSIGNED','ACCEPTED') AND assigned_at <= datetime('now', '-${SHIP_BY_HOURS} hours')`),
    inTransit: n("SELECT COUNT(DISTINCT order_id) AS n FROM inv_allocations WHERE source_id = ? AND status = 'SHIPPED'"),
    shipped7: n("SELECT COUNT(DISTINCT order_id) AS n FROM inv_allocations WHERE source_id = ? AND status IN ('SHIPPED','DELIVERED') AND shipped_at >= datetime('now', '-7 days')"),
    delivered30: n("SELECT COUNT(DISTINCT order_id) AS n FROM inv_allocations WHERE source_id = ? AND status = 'DELIVERED' AND delivered_at >= datetime('now', '-30 days')"),
  };
}

function linesOf(sourceId: number, orderId: number, statuses: string[]): number[] {
  return (D()
    .prepare(`SELECT id FROM inv_allocations WHERE source_id = ? AND order_id = ? AND status IN (${statuses.map(() => '?').join(',')})`)
    .all(sourceId, orderId, ...statuses) as { id: number }[]).map((r) => r.id);
}

const actorOf = (vendor: { id: number; name: string }) => ({ kind: 'vendor' as const, name: `Vendor: ${vendor.name}`, sourceId: vendor.id });

/** Confirms shipment of every unshipped line this vendor has in the order. */
export function confirmShipment(vendor: { id: number; name: string }, orderId: number, courier: string, trackingNo: string) {
  if (!courier.trim()) throw new Error('Choose or type the courier.');
  const ids = linesOf(vendor.id, orderId, ['ASSIGNED', 'ACCEPTED']);
  if (!ids.length) throw new Error('This order has nothing left to ship.');
  for (const id of ids) fulfil(id, 'ship', actorOf(vendor), { courier, trackingNo });
  return `Shipment confirmed for ${ids.length} item${ids.length === 1 ? '' : 's'}.`;
}

export function markDelivered(vendor: { id: number; name: string }, orderId: number) {
  const ids = linesOf(vendor.id, orderId, ['SHIPPED']);
  if (!ids.length) throw new Error('Nothing in this order is waiting for delivery.');
  for (const id of ids) fulfil(id, 'deliver', actorOf(vendor));
  return 'Marked as delivered. Thank you!';
}

/** "Cancel order" for the vendor = cannot fulfil: Virnobyte passes the items to another source. */
export function cannotFulfil(vendor: { id: number; name: string }, orderId: number, reason: string) {
  if (!reason.trim()) throw new Error('Choose a reason.');
  const ids = linesOf(vendor.id, orderId, ['ASSIGNED', 'ACCEPTED']);
  if (!ids.length) throw new Error('This order can no longer be cancelled.');
  const productIds = (D()
    .prepare(`SELECT DISTINCT product_id FROM inv_allocations WHERE id IN (${ids.map(() => '?').join(',')})`)
    .all(...ids) as { product_id: number }[]).map((r) => r.product_id);
  for (const id of ids) fulfil(id, 'reject', actorOf(vendor), { note: reason });
  // "Out of stock" means the listing is wrong: stop sending this vendor more orders for it.
  if (/^out of stock/i.test(reason)) {
    saveAvailability(vendor, productIds.map((productId) => ({ productId, available: 0 })));
    return 'Order cancelled for you, and those products are now marked out of stock. Virnobyte will handle the order.';
  }
  return 'Order cancelled for you. Virnobyte will handle it — no need to ship.';
}

/* ----------------------------- Inventory ---------------------------- */

export interface Listing {
  product_id: number;
  name: string;
  category: string;
  slug: string;
  image: string;
  sku: string;
  /** Vendor's own price per unit (GST-incl). null = not set yet. */
  price: number | null;
  mrp: number | null;
  qty: number;
  reserved: number;
  available: number;
  updated_at: string;
  isOwnProduct: boolean;
}

const RESERVED = `COALESCE((SELECT SUM(a.qty) FROM inv_allocations a WHERE a.source_id = st.source_id AND a.product_id = st.product_id
  AND (a.status IN ('ASSIGNED','ACCEPTED') OR (a.status = 'HELD' AND a.expires_at > datetime('now')))), 0)`;

export function listings(sourceId: number): Listing[] {
  const rows = D()
    .prepare(
      `SELECT st.product_id, st.sku, st.price, st.qty, st.updated_at, p.name, p.category, p.slug, p.image AS p_image, p.images AS p_images,
              p.price AS retail_price, p.mrp, p.vendor_source_id,
              ${RESERVED} AS reserved
       FROM inv_stock st JOIN products p ON p.id = st.product_id
       WHERE st.source_id = ? ORDER BY p.name COLLATE NOCASE`,
    )
    .all(sourceId) as any[];
  return rows.map((r) => ({
    product_id: r.product_id,
    name: r.name,
    category: r.category,
    slug: r.slug,
    image: productImage(r.p_image, r.p_images),
    sku: r.sku,
    price: r.price ?? r.retail_price ?? null,
    mrp: r.mrp ?? null,
    qty: r.qty,
    reserved: r.reserved,
    available: Math.max(0, r.qty - r.reserved),
    updated_at: r.updated_at,
    isOwnProduct: r.vendor_source_id === sourceId,
  }));
}

/**
 * The vendor edits "Available" (what they can still sell). Units already promised to orders
 * are added back, so the stored on-hand count stays right.
 */
export function saveAvailability(vendor: { id: number; name: string }, edits: { productId: number; available: number; sku?: string }[]) {
  const current = new Map(listings(vendor.id).map((l) => [l.product_id, l]));
  const rows = edits
    .filter((e) => current.has(e.productId))
    .map((e) => {
      const l = current.get(e.productId)!;
      const available = Math.max(0, Math.min(100000, Math.trunc(e.available) || 0));
      return { productId: e.productId, qty: available + l.reserved, sku: e.sku ?? l.sku, changed: available !== l.available || (e.sku != null && e.sku !== l.sku) };
    })
    .filter((r) => r.changed);
  setStock(vendor.id, rows, 'PORTAL', `Vendor: ${vendor.name}`);
  return rows.length;
}

/** Products from the Virnobyte catalogue the vendor does not list yet. */
export function catalogSearch(sourceId: number, q: string, limit = 20) {
  const like = `%${q.trim()}%`;
  return (D()
    .prepare(
      `SELECT p.id, p.name, p.category, p.image, p.images FROM products p
       WHERE p.published = 1 AND p.id NOT IN (SELECT product_id FROM inv_stock WHERE source_id = ?)
         AND (? = '%%' OR p.name LIKE ? OR p.category LIKE ?)
       ORDER BY p.name COLLATE NOCASE LIMIT ?`,
    )
    .all(sourceId, like, like, like, limit) as any[]).map((p) => ({ id: p.id as number, name: p.name as string, category: p.category as string, image: productImage(p.image, p.images) }));
}

export function addListing(vendor: { id: number; name: string }, productId: number, sku: string, available: number, price: number | null = null) {
  const p = D().prepare('SELECT id FROM products WHERE id = ? AND published = 1').get(productId);
  if (!p) throw new Error('That product is not in the catalogue.');
  setStock(vendor.id, [{ productId, qty: Math.max(0, Math.trunc(available) || 0), sku: sku.trim() }], 'PORTAL', `Vendor: ${vendor.name}`);
  if (price != null) saveSupplyPrices(vendor, [{ productId, price }]);
}

export function removeListing(vendor: { id: number; name: string }, productId: number) {
  const open = D()
    .prepare("SELECT 1 FROM inv_allocations WHERE source_id = ? AND product_id = ? AND status IN ('ASSIGNED','ACCEPTED') LIMIT 1")
    .get(vendor.id, productId);
  if (open) throw new Error('This product has orders waiting to ship. Ship or cancel them first.');
  removeStockRow(vendor.id, productId, `Vendor: ${vendor.name}`);
  D().prepare('UPDATE products SET published = 0, in_stock = 0 WHERE id = ? AND vendor_source_id = ?').run(productId, vendor.id);
}

/* --------------------------- Supply price --------------------------- */

/** Saves the vendor's own per-unit price (GST-inclusive). For vendor-owned products, also updates the storefront price. */
export function saveSupplyPrices(vendor: { id: number }, edits: { productId: number; price: number | null }[]) {
  const d = D();
  const cur = new Map(
    (
      d
        .prepare(
          `SELECT st.product_id, st.price, p.vendor_source_id
           FROM inv_stock st JOIN products p ON p.id = st.product_id
           WHERE st.source_id = ?`,
        )
        .all(vendor.id) as { product_id: number; price: number | null; vendor_source_id: number | null }[]
    ).map((r) => [r.product_id, r]),
  );
  let n = 0;
  for (const e of edits) {
    const row = cur.get(e.productId);
    if (!row) continue;
    const price = e.price == null || !Number.isFinite(e.price) ? null : Math.max(0, Math.min(10_000_000, Math.round(e.price)));
    if (price === row.price) continue;
    d.prepare('UPDATE inv_stock SET price = ? WHERE source_id = ? AND product_id = ?').run(price, vendor.id, e.productId);
    if (row.vendor_source_id === vendor.id && price != null && price > 0) {
      d.prepare('UPDATE products SET price = ? WHERE id = ? AND vendor_source_id = ?').run(price, e.productId, vendor.id);
    }
    n++;
  }
  return n;
}

export function supplyPrices(sourceId: number): Map<number, number | null> {
  return new Map(
    (D().prepare('SELECT product_id, price FROM inv_stock WHERE source_id = ?').all(sourceId) as { product_id: number; price: number | null }[]).map((r) => [r.product_id, r.price]),
  );
}

/* ------------------------- New product listings ------------------------- */

export interface ListingRequest {
  id: number;
  source_id: number;
  name: string;
  category: string;
  brand: string;
  summary: string;
  specs: string;
  mrp: number | null;
  price: number | null;
  supply_price: number | null;
  hsn: string;
  gst_rate: number;
  condition: string;
  warranty: string;
  images: string[];
  qty: number;
  sku: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  product_id: number | null;
  review_note: string;
  created_at: string;
  reviewed_at: string | null;
}

const hydrateReq = (r: any): ListingRequest => ({ ...r, images: json<string[]>(r.images, []) });

export function catalogCategories(): string[] {
  return (D().prepare("SELECT DISTINCT category FROM products WHERE category != '' ORDER BY category COLLATE NOCASE").all() as { category: string }[]).map((r) => r.category);
}

export function listingRequests(sourceId: number | null, status?: string): (ListingRequest & { vendor_name: string })[] {
  const where: string[] = [];
  const params: any[] = [];
  if (sourceId) {
    where.push('r.source_id = ?');
    params.push(sourceId);
  }
  if (status) {
    where.push('r.status = ?');
    params.push(status);
  }
  return (D()
    .prepare(
      `SELECT r.*, s.name AS vendor_name FROM inv_listing_requests r JOIN inv_sources s ON s.id = r.source_id
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY CASE r.status WHEN 'PENDING' THEN 0 ELSE 1 END, r.id DESC LIMIT 300`,
    )
    .all(...params) as any[]).map((r) => ({ ...hydrateReq(r), vendor_name: r.vendor_name }));
}

export function listingRequest(id: number, sourceId?: number): ListingRequest | undefined {
  const r = sourceId
    ? D().prepare('SELECT * FROM inv_listing_requests WHERE id = ? AND source_id = ?').get(id, sourceId)
    : D().prepare('SELECT * FROM inv_listing_requests WHERE id = ?').get(id);
  return r ? hydrateReq(r) : undefined;
}

const money = (v: unknown) => {
  const s = String(v ?? '').replace(/[,\s₹]/g, '');
  if (!s) return null;
  const n = Math.round(Number(s));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, 10_000_000) : null;
};

/** Vendor submits a product that is not in the catalogue yet. Throws Errors fit to show the vendor. */
export function submitListing(vendor: { id: number }, f: Record<string, unknown>, images: string[], resubmitId = 0): number {
  const s = (k: string, max = 200) => String(f[k] ?? '').trim().slice(0, max);
  const name = s('name', 160);
  if (name.length < 4) throw new Error('Enter the full product name (brand, model and key spec).');
  const category = s('category', 60);
  if (!category) throw new Error('Choose a category.');
  const mrp = money(f.mrp);
  const price = money(f.price);
  const supply = money(f.supply_price);
  if (supply == null || supply <= 0) throw new Error('Enter your price per unit (what Virnobyte pays you, incl. GST).');
  if (mrp != null && price != null && price > mrp) throw new Error('Selling price cannot be more than the MRP.');
  if (price != null && supply > price) throw new Error('Your price should not be more than the suggested selling price.');
  const gst = Math.trunc(Number(f.gst_rate) || 0);
  if (![0, 5, 12, 18, 28].includes(gst)) throw new Error('Choose a GST rate.');
  const qty = Math.max(0, Math.min(100000, Math.trunc(Number(f.qty) || 0)));
  if (!images.length) throw new Error('Add at least one clear product photo.');
  const vals = [
    name, category, s('brand', 60), s('summary', 400), s('specs', 4000), mrp, price, supply,
    s('hsn', 10).replace(/\D/g, ''), gst, ['New', 'Preowned product and Tested', 'Open box', 'Used'].includes(s('condition')) ? s('condition') : s('condition') === 'Refurbished' ? 'Preowned product and Tested' : 'New',
    s('warranty', 120), JSON.stringify(images.slice(0, 6)), qty, s('sku', 60),
  ];
  const cols = 'name, category, brand, summary, specs, mrp, price, supply_price, hsn, gst_rate, condition, warranty, images, qty, sku';
  const d = D();
  if (resubmitId) {
    const old = listingRequest(resubmitId, vendor.id);
    if (!old || old.status === 'APPROVED') throw new Error('That listing can no longer be edited.');
    d.prepare(`UPDATE inv_listing_requests SET ${cols.split(', ').map((c) => `${c} = ?`).join(', ')}, status = 'PENDING', review_note = '', reviewed_at = NULL, created_at = datetime('now') WHERE id = ? AND source_id = ?`)
      .run(...vals, resubmitId, vendor.id);
    return resubmitId;
  }
  const open = (d.prepare("SELECT COUNT(*) AS n FROM inv_listing_requests WHERE source_id = ? AND status = 'PENDING'").get(vendor.id) as { n: number }).n;
  if (open >= 50) throw new Error('You have 50 listings waiting for review. Please wait for those to be checked first.');
  const res = d.prepare(`INSERT INTO inv_listing_requests (source_id, ${cols}) VALUES (?, ${cols.split(', ').map(() => '?').join(', ')})`).run(vendor.id, ...vals);
  return Number(res.lastInsertRowid);
}

export function withdrawListing(vendor: { id: number }, id: number) {
  const r = D().prepare("DELETE FROM inv_listing_requests WHERE id = ? AND source_id = ? AND status != 'APPROVED'").run(id, vendor.id);
  if (!r.changes) throw new Error('That listing can no longer be withdrawn.');
}

/* ------------------------- Direct Vendor Products ------------------------- */

export interface VendorProduct {
  id: number;
  slug: string;
  name: string;
  category: string;
  summary: string;
  price: number | null;
  mrp: number | null;
  condition: string;
  warranty: string;
  hsn: string;
  gst_rate: number;
  images: string[];
  video: string;
  qty: number;
  sku: string;
  in_stock: number;
  published: number;
}

function uniqueVendorSlug(base: string, excludeId = 0): string {
  const d = D();
  const root = slugify(base).slice(0, 70).replace(/-+$/, '') || 'product';
  let slug = root;
  for (let n = 2; d.prepare('SELECT 1 FROM products WHERE slug = ? AND id != ?').get(slug, excludeId); n++) {
    slug = `${root}-${n}`;
  }
  return slug;
}

export function vendorProducts(sourceId: number): VendorProduct[] {
  const rows = D()
    .prepare(
      `SELECT p.id, p.slug, p.name, p.category, p.summary, p.price, p.mrp, p.condition, p.warranty, p.hsn, p.gst_rate,
              p.image, p.images, p.video, p.in_stock, p.published, COALESCE(st.qty, 0) AS qty, COALESCE(st.sku, '') AS sku
       FROM products p
       LEFT JOIN inv_stock st ON st.product_id = p.id AND st.source_id = ?
       WHERE p.vendor_source_id = ?
       ORDER BY p.id DESC`,
    )
    .all(sourceId, sourceId) as any[];
  return rows.map((r) => {
    let imgs = json<string[]>(r.images, []);
    if (!imgs.length && r.image) imgs = [r.image];
    return { ...r, images: imgs };
  });
}

export function vendorProduct(sourceId: number, productId: number): VendorProduct | undefined {
  const r = D()
    .prepare(
      `SELECT p.id, p.slug, p.name, p.category, p.summary, p.price, p.mrp, p.condition, p.warranty, p.hsn, p.gst_rate,
              p.image, p.images, p.video, p.in_stock, p.published, COALESCE(st.qty, 0) AS qty, COALESCE(st.sku, '') AS sku
       FROM products p
       LEFT JOIN inv_stock st ON st.product_id = p.id AND st.source_id = ?
       WHERE p.id = ? AND p.vendor_source_id = ?`,
    )
    .get(sourceId, productId, sourceId) as any;
  if (!r) return undefined;
  let imgs = json<string[]>(r.images, []);
  if (!imgs.length && r.image) imgs = [r.image];
  return { ...r, images: imgs };
}

/** Vendor directly creates or updates their own product, publishing it to the main website /products section. */
export function upsertVendorProduct(
  vendor: { id: number; name: string },
  f: Record<string, unknown>,
  images: string[],
  editProductId = 0,
): { productId: number; slug: string } {
  const s = (k: string, max = 200) => String(f[k] ?? '').trim().slice(0, max);
  const name = s('name', 160);
  if (name.length < 3) throw new Error('Enter the full product name.');
  const category = s('category', 60) || 'Laptops';
  const price = money(f.price);
  if (price == null || price <= 0) throw new Error('Enter the selling price (₹).');
  const mrp = money(f.mrp);
  if (mrp != null && mrp < price) throw new Error('MRP cannot be lower than the selling price.');
  const gst = Math.trunc(Number(f.gst_rate) || 0);
  if (![0, 5, 12, 18, 28].includes(gst)) throw new Error('Choose a GST rate.');
  const qty = Math.max(0, Math.min(100000, Math.trunc(Number(f.qty) || 0)));
  if (!images.length) throw new Error('Upload at least one product photo or video.');
  const cleanImages = images.filter((u) => typeof u === 'string' && u.trim());
  const coverImage = cleanImages.find((u) => !/\.(mp4|webm|mov|m4v)(\?|$)/i.test(u)) || cleanImages[0] || '';
  const video = s('video', 300);
  const condition = ['New', 'Preowned product and Tested', 'Open box', 'Used'].includes(s('condition')) ? s('condition') : s('condition') === 'Refurbished' ? 'Preowned product and Tested' : 'New';
  const summary = s('summary', 2000);
  const warranty = s('warranty', 120);
  const hsn = s('hsn', 10).replace(/\D/g, '');
  const sku = s('sku', 60);
  const inStock = qty > 0 ? 1 : 0;

  const d = D();
  let productId = editProductId;
  let slug = '';

  if (editProductId > 0) {
    const existing = vendorProduct(vendor.id, editProductId);
    if (!existing) throw new Error('Product not found in your vendor account.');
    slug = existing.slug;
    txImmediate(() => {
      d.prepare(
        `UPDATE products
         SET name = ?, category = ?, summary = ?, price = ?, mrp = ?, condition = ?,
             image = ?, images = ?, video = ?, warranty = ?, hsn = ?, gst_rate = ?, in_stock = ?, published = 1
         WHERE id = ? AND vendor_source_id = ?`,
      ).run(
        name, category, summary, price, mrp, condition,
        coverImage, JSON.stringify(cleanImages), video, warranty, hsn, gst, inStock,
        editProductId, vendor.id,
      );
    });
  } else {
    slug = uniqueVendorSlug(name);
    txImmediate(() => {
      const res = d
        .prepare(
          `INSERT INTO products (slug, name, category, summary, price, mrp, condition, image, images, video, warranty, hsn, gst_rate, in_stock, published, sort, vendor_source_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?)`,
        )
        .run(
          slug, name, category, summary, price, mrp, condition,
          coverImage, JSON.stringify(cleanImages), video, warranty, hsn, gst, inStock, vendor.id,
        );
      productId = Number(res.lastInsertRowid);
    });
  }

  setTracking(productId, true);
  setStock(vendor.id, [{ productId, qty, sku }], 'SET', `Vendor: ${vendor.name}`, editProductId ? 'Vendor updated product' : 'Vendor added product');
  d.prepare('UPDATE inv_stock SET price = ? WHERE source_id = ? AND product_id = ?').run(price, vendor.id, productId);
  return { productId, slug };
}
