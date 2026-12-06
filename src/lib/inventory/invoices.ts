import { db, json, txImmediate } from '../db';
import { getSettings } from '../settings';
import { financialYear } from '../commerce/invoice';

/**
 * Vendor supply invoices (dropship marketplace).
 *
 * The customer buys from Virnobyte (customer GST invoice: lib/commerce/invoice.ts). Each vendor
 * supplies Virnobyte, so once a vendor's lines in an order are delivered, a supply invoice
 * vendor → Virnobyte is recorded here at the vendor's own price (inv_stock.price), never the retail price.
 *
 * One invoice per vendor × order (UNIQUE). Everything is snapshotted, so later edits to the vendor,
 * product or price never change an issued invoice. Must not import stock.ts (stock.ts calls this).
 */

const r2 = (n: number) => Math.round(n * 100) / 100;
const norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z]/g, '');

export interface VendorInvoiceLine {
  allocId: number;
  productId: number;
  name: string;
  sku: string;
  hsn: string;
  qty: number;
  unitPrice: number; // GST-inclusive supply price per unit
  gstRate: number;
  gross: number;
  taxable: number;
  tax: number;
}

export interface VendorInvoice {
  id: number;
  invoice_no: string;
  invoice_date: string;
  source_id: number;
  order_id: number;
  order_ref: string;
  lines: VendorInvoiceLine[];
  intra_state: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  price_missing: number;
  seller: Record<string, string>;
  buyer: Record<string, string>;
  ship_to: Record<string, string>;
  courier: string;
  tracking_no: string;
  shipped_at: string | null;
  delivered_at: string | null;
  payout_status: 'UNPAID' | 'PAID';
  paid_at: string | null;
  payout_ref: string;
  payout_method: PayoutMethod;
  created_at: string;
}

/** How a payout was settled. '' = paid before this was recorded. */
export type PayoutMethod = '' | 'bank' | 'cash';
export const PAYOUT_METHODS: Record<Exclude<PayoutMethod, ''>, string> = { bank: 'Bank transfer / UPI', cash: 'Cash' };
export const payoutMethod = (v: unknown): PayoutMethod => (v === 'cash' || v === 'bank' ? v : '');

/** "Paid in cash", "Paid by bank / UPI" or "Paid"; "Pending" while unpaid. */
export function payoutLabel(inv: Pick<VendorInvoice, 'payout_status' | 'payout_method'>): string {
  if (inv.payout_status !== 'PAID') return 'Pending';
  return inv.payout_method === 'cash' ? 'Paid in cash' : inv.payout_method === 'bank' ? 'Paid by bank / UPI' : 'Paid';
}

function hydrate(row: any): VendorInvoice {
  return {
    ...row,
    lines: json<VendorInvoiceLine[]>(row.lines, []),
    seller: json(row.seller, {}),
    buyer: json(row.buyer, {}),
    ship_to: json(row.ship_to, {}),
  };
}

/**
 * Issues the supply invoice for this vendor's part of the order, once nothing of theirs is still
 * waiting to ship or in transit. Safe to call repeatedly: returns the existing number if issued.
 * Returns '' when not (yet) due, or for Virnobyte's own stock.
 */
export function issueVendorInvoice(sourceId: number, orderId: number): string {
  const d = db();
  if (!d || !sourceId) return '';
  const src = d.prepare("SELECT * FROM inv_sources WHERE id = ? AND kind = 'vendor'").get(sourceId) as any;
  if (!src) return '';
  const existing = d.prepare('SELECT invoice_no FROM inv_vendor_invoices WHERE source_id = ? AND order_id = ?').get(sourceId, orderId) as { invoice_no: string } | undefined;
  if (existing) return existing.invoice_no;
  const open = d
    .prepare("SELECT 1 FROM inv_allocations WHERE source_id = ? AND order_id = ? AND status IN ('ASSIGNED','ACCEPTED','SHIPPED') LIMIT 1")
    .get(sourceId, orderId);
  if (open) return '';

  const rows = d
    .prepare(
      `SELECT a.id, a.product_id, a.qty, a.courier, a.tracking_no, a.shipped_at, a.delivered_at,
              p.name, p.hsn, p.gst_rate, st.sku, st.price
       FROM inv_allocations a
       LEFT JOIN products p ON p.id = a.product_id
       LEFT JOIN inv_stock st ON st.source_id = a.source_id AND st.product_id = a.product_id
       WHERE a.source_id = ? AND a.order_id = ? AND a.status = 'DELIVERED' ORDER BY a.id`,
    )
    .all(sourceId, orderId) as any[];
  if (!rows.length) return '';
  const order = d.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any;
  if (!order) return '';

  const co = getSettings().company as any;
  const biz = getSettings().business as any;
  const defRate = Number(co.defaultGstPercent) || 18;
  const intra = !src.state || norm(src.state) === norm(co.gstState || 'Maharashtra');
  let priceMissing = 0;

  const lines: VendorInvoiceLine[] = rows.map((r) => {
    const unit = r.price == null ? 0 : Number(r.price);
    if (r.price == null) priceMissing = 1;
    const gstRate = Number(r.gst_rate) || defRate;
    const gross = r2(unit * r.qty);
    const taxable = r2((gross * 100) / (100 + gstRate));
    return {
      allocId: r.id,
      productId: r.product_id,
      name: r.name || `Product #${r.product_id}`,
      sku: r.sku || '',
      hsn: r.hsn || co.defaultHsn || '8471',
      qty: r.qty,
      unitPrice: unit,
      gstRate,
      gross,
      taxable,
      tax: r2(gross - taxable),
    };
  });
  const taxable = r2(lines.reduce((a, l) => a + l.taxable, 0));
  const tax = r2(lines.reduce((a, l) => a + l.tax, 0));
  const cgst = intra ? r2(tax / 2) : 0;
  const sgst = intra ? r2(tax - cgst) : 0;
  const igst = intra ? 0 : tax;
  const total = r2(lines.reduce((a, l) => a + l.gross, 0));
  const last = rows[rows.length - 1];

  const seller = {
    name: src.legal_name || src.name,
    tradeName: src.name,
    gstin: src.gstin || '',
    pan: src.pan || '',
    address: [src.address, src.city, src.state, src.pincode].filter(Boolean).join(', '),
    state: src.state || '',
    phone: src.phone || '',
    email: src.email || '',
  };
  const buyer = {
    name: co.legalName || biz.name || 'Virnobyte',
    gstin: co.gstin || '',
    address: co.registeredOffice || '',
    state: co.gstState || 'Maharashtra',
  };
  const shipTo = {
    name: order.customer_name,
    phone: order.customer_phone,
    address: [order.address_line1, order.address_line2].filter(Boolean).join(', '),
    city: order.city,
    state: order.state,
    pincode: order.pincode,
  };

  let issued = '';
  txImmediate(() => {
    const again = d.prepare('SELECT invoice_no FROM inv_vendor_invoices WHERE source_id = ? AND order_id = ?').get(sourceId, orderId) as { invoice_no: string } | undefined;
    if (again) {
      issued = again.invoice_no;
      return;
    }
    const fy = financialYear(new Date());
    d.prepare('INSERT INTO inv_vendor_invoice_counters (source_id, fy, last) VALUES (?, ?, 0) ON CONFLICT(source_id, fy) DO NOTHING').run(sourceId, fy);
    d.prepare('UPDATE inv_vendor_invoice_counters SET last = last + 1 WHERE source_id = ? AND fy = ?').run(sourceId, fy);
    const { last: n } = d.prepare('SELECT last FROM inv_vendor_invoice_counters WHERE source_id = ? AND fy = ?').get(sourceId, fy) as { last: number };
    const prefix = (String(src.slug || `V${sourceId}`).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14)) || `V${sourceId}`;
    issued = `${prefix}/${fy}/${n}`;
    d.prepare(
      `INSERT INTO inv_vendor_invoices
        (invoice_no, source_id, order_id, order_ref, lines, intra_state, taxable, cgst, sgst, igst, total, price_missing,
         seller, buyer, ship_to, courier, tracking_no, shipped_at, delivered_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    ).run(
      issued, sourceId, orderId, order.order_id, JSON.stringify(lines), intra ? 1 : 0, taxable, cgst, sgst, igst, total, priceMissing,
      JSON.stringify(seller), JSON.stringify(buyer), JSON.stringify(shipTo),
      last.courier || '', last.tracking_no || '', last.shipped_at, last.delivered_at,
    );
  });
  return issued;
}

export function vendorInvoices(sourceId: number | null, opts: { status?: string; q?: string; limit?: number } = {}): (VendorInvoice & { vendor_name: string })[] {
  const d = db();
  if (!d) return [];
  const where: string[] = [];
  const params: any[] = [];
  if (sourceId) {
    where.push('i.source_id = ?');
    params.push(sourceId);
  }
  if (opts.status === 'UNPAID' || opts.status === 'PAID') {
    where.push('i.payout_status = ?');
    params.push(opts.status);
  }
  if (opts.q) {
    where.push('(i.invoice_no LIKE ? OR i.order_ref LIKE ?)');
    params.push(`%${opts.q}%`, `%${opts.q}%`);
  }
  return (d
    .prepare(
      `SELECT i.*, s.name AS vendor_name FROM inv_vendor_invoices i JOIN inv_sources s ON s.id = i.source_id
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY i.id DESC LIMIT ?`,
    )
    .all(...params, opts.limit ?? 300) as any[]).map((r) => ({ ...hydrate(r), vendor_name: r.vendor_name }));
}

/** One invoice; pass sourceId to scope it to a vendor (Seller Hub). */
export function vendorInvoice(id: number, sourceId?: number): VendorInvoice | undefined {
  const d = db();
  if (!d) return undefined;
  const row = sourceId
    ? d.prepare('SELECT * FROM inv_vendor_invoices WHERE id = ? AND source_id = ?').get(id, sourceId)
    : d.prepare('SELECT * FROM inv_vendor_invoices WHERE id = ?').get(id);
  return row ? hydrate(row) : undefined;
}

/** Invoice ids by order id for one vendor, for linking from the Delivered tab. */
export function invoiceIdsByOrder(sourceId: number): Map<number, number> {
  const d = db();
  if (!d) return new Map();
  const rows = d.prepare('SELECT id, order_id FROM inv_vendor_invoices WHERE source_id = ?').all(sourceId) as { id: number; order_id: number }[];
  return new Map(rows.map((r) => [r.order_id, r.id]));
}

/**
 * Records a seller payout (or undoes one). `method` says how it was settled: 'cash' when the
 * admin paid the seller in cash, 'bank' for a bank transfer / UPI. Returns true if a row changed.
 */
export function setPayout(id: number, paid: boolean, ref = '', method: PayoutMethod = '') {
  const r = db()
    ?.prepare(
      paid
        ? "UPDATE inv_vendor_invoices SET payout_status = 'PAID', paid_at = datetime('now'), payout_ref = ?, payout_method = ? WHERE id = ?"
        : "UPDATE inv_vendor_invoices SET payout_status = 'UNPAID', paid_at = NULL, payout_ref = ?, payout_method = ? WHERE id = ?",
    )
    .run(String(ref).trim().slice(0, 120), paid ? method : '', id);
  return !!r && Number(r.changes) > 0;
}

/** Totals for a vendor's earnings summary. */
export function payoutSummary(sourceId: number) {
  const d = db();
  const z = { unpaid: 0, paid: 0, count: 0 };
  if (!d) return z;
  const r = d
    .prepare(
      `SELECT COALESCE(SUM(CASE WHEN payout_status = 'UNPAID' THEN total END), 0) AS unpaid,
              COALESCE(SUM(CASE WHEN payout_status = 'PAID' THEN total END), 0) AS paid, COUNT(*) AS count
       FROM inv_vendor_invoices WHERE source_id = ?`,
    )
    .get(sourceId) as typeof z;
  return r ?? z;
}

export const inr = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
