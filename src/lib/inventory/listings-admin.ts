import { db, txImmediate } from '../db';
import { slugify } from '../format';
import { setStock, setTracking } from './stock';
import { listingRequest } from './seller';

/**
 * Admin review of vendor-submitted products. Approving creates a normal `products` row (so the shop,
 * cart, checkout and invoices need no changes), starts inventory tracking for it, and adds it to the
 * vendor's stock at their supply price. Retail price and MRP are set by the admin here.
 */

function uniqueSlug(base: string): string {
  const d = db();
  const root = slugify(base).slice(0, 70).replace(/-+$/, '') || 'product';
  let slug = root;
  for (let n = 2; d.prepare('SELECT 1 FROM products WHERE slug = ?').get(slug); n++) slug = `${root}-${n}`;
  return slug;
}

export interface ApproveInput {
  name: string;
  slug: string;
  category: string;
  summary: string;
  price: number;
  mrp: number | null;
  hsn: string;
  gst_rate: number;
  warranty: string;
}

export function approveListing(id: number, input: ApproveInput, actor: string): { productId: number; slug: string } {
  const d = db();
  if (!d) throw new Error('Database unavailable.');
  const r = listingRequest(id);
  if (!r) throw new Error('That listing no longer exists.');
  if (r.status !== 'PENDING') throw new Error('This listing has already been reviewed.');
  const name = input.name.trim() || r.name;
  if (!(input.price > 0)) throw new Error('Set the selling price customers will pay.');
  if (input.mrp != null && input.mrp < input.price) throw new Error('MRP cannot be lower than the selling price.');
  const slug = input.slug.trim() ? uniqueSlug(input.slug) : uniqueSlug(name);
  const src = d.prepare("SELECT id, name, active FROM inv_sources WHERE id = ? AND kind = 'vendor'").get(r.source_id) as { id: number; name: string } | undefined;
  if (!src) throw new Error('The vendor for this listing no longer exists.');

  let productId = 0;
  txImmediate(() => {
    const res = d
      .prepare(
        `INSERT INTO products (slug, name, category, summary, price, mrp, condition, image, images, warranty, hsn, gst_rate, in_stock, published, sort)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, 0)`,
      )
      .run(
        slug, name, input.category.trim() || r.category, input.summary.trim(), Math.round(input.price), input.mrp == null ? null : Math.round(input.mrp),
        r.condition || 'New', r.images[0] || '', JSON.stringify(r.images), input.warranty.trim(), input.hsn.replace(/\D/g, ''), Number(input.gst_rate) || 0,
      );
    productId = Number(res.lastInsertRowid);
    d.prepare("UPDATE inv_listing_requests SET status = 'APPROVED', product_id = ?, reviewed_at = datetime('now'), reviewed_by = ?, review_note = '' WHERE id = ?").run(productId, actor, id);
  });
  // Outside the transaction: these helpers open their own.
  setTracking(productId, true);
  setStock(src.id, [{ productId, qty: r.qty, sku: r.sku }], 'SET', actor, 'Approved vendor listing');
  d.prepare('UPDATE inv_stock SET price = ? WHERE source_id = ? AND product_id = ?').run(r.supply_price, src.id, productId);
  return { productId, slug };
}

export function rejectListing(id: number, note: string, actor: string) {
  if (!note.trim()) throw new Error('Add a reason so the vendor knows what to fix.');
  const res = db()
    ?.prepare("UPDATE inv_listing_requests SET status = 'REJECTED', review_note = ?, reviewed_at = datetime('now'), reviewed_by = ? WHERE id = ? AND status = 'PENDING'")
    .run(note.trim().slice(0, 400), actor, id);
  if (!res?.changes) throw new Error('This listing has already been reviewed.');
}
