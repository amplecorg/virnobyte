/**
 * Dropship inventory tables. Kept apart from `products`: inventory only ever writes
 * `products.in_stock` (for tracked products), so the shop, cart and checkout keep working unchanged.
 *
 * - inv_sources      Where stock lives: Virnobyte's own stock (one row, kind 'own') and each vendor.
 * - inv_stock        Units on hand per source × product (what the source says it can ship).
 * - inv_products     Which products inventory controls, plus their low-stock level and cached availability.
 * - inv_allocations  Which source ships which order line, and its fulfilment status.
 * - inv_movements    Log of every quantity change (never money).
 */
export const INVENTORY_SCHEMA = `
CREATE TABLE IF NOT EXISTS inv_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL DEFAULT 'vendor' CHECK (kind IN ('own','vendor')),
  slug TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  contact_name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  priority INTEGER NOT NULL DEFAULT 10,
  active INTEGER NOT NULL DEFAULT 1,
  update_method TEXT NOT NULL DEFAULT 'portal',
  stale_hours INTEGER NOT NULL DEFAULT 24,
  stock_updated_at TEXT,
  portal_token_hash TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL DEFAULT '',
  portal_last_seen TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inv_stock (
  source_id INTEGER NOT NULL REFERENCES inv_sources(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  qty INTEGER NOT NULL DEFAULT 0 CHECK (qty >= 0),
  sku TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (source_id, product_id)
);
CREATE INDEX IF NOT EXISTS idx_inv_stock_product ON inv_stock(product_id);

CREATE TABLE IF NOT EXISTS inv_products (
  product_id INTEGER PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  tracked INTEGER NOT NULL DEFAULT 1,
  low_level INTEGER NOT NULL DEFAULT 2,
  low_alerted INTEGER NOT NULL DEFAULT 0,
  available INTEGER NOT NULL DEFAULT 0,
  synced_at TEXT
);

CREATE TABLE IF NOT EXISTS inv_allocations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  order_item_id INTEGER REFERENCES order_items(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL,
  source_id INTEGER REFERENCES inv_sources(id) ON DELETE SET NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  status TEXT NOT NULL,
  expires_at TEXT,
  courier TEXT NOT NULL DEFAULT '',
  tracking_no TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  assigned_at TEXT,
  shipped_at TEXT,
  delivered_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_inv_alloc_status ON inv_allocations(status);
CREATE INDEX IF NOT EXISTS idx_inv_alloc_source ON inv_allocations(source_id, status);
CREATE INDEX IF NOT EXISTS idx_inv_alloc_order ON inv_allocations(order_id);
CREATE INDEX IF NOT EXISTS idx_inv_alloc_product ON inv_allocations(product_id, status);

CREATE TABLE IF NOT EXISTS inv_movements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id INTEGER,
  product_id INTEGER NOT NULL,
  delta INTEGER NOT NULL,
  qty_after INTEGER NOT NULL,
  kind TEXT NOT NULL,
  ref TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  actor TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_inv_mov_product ON inv_movements(product_id, id);
CREATE INDEX IF NOT EXISTS idx_inv_mov_source ON inv_movements(source_id, id);

INSERT INTO inv_sources (kind, name, priority, update_method, stale_hours)
SELECT 'own', 'Virnobyte (own stock)', 0, 'manual', 0
WHERE NOT EXISTS (SELECT 1 FROM inv_sources WHERE kind = 'own');
`;

/**
 * Marketplace extension (additive; run after INVENTORY_SCHEMA and the inv_sources column migrations).
 *
 * - inv_listing_requests        New products a vendor asks to sell; an admin approves them into `products`.
 * - inv_vendor_invoices         One supply invoice per vendor × order, issued when that vendor's lines are delivered.
 * - inv_vendor_invoice_counters Running invoice number per vendor and financial year.
 */
export const MARKETPLACE_SCHEMA = `
CREATE TABLE IF NOT EXISTS inv_listing_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id INTEGER NOT NULL REFERENCES inv_sources(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  brand TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  specs TEXT NOT NULL DEFAULT '',
  mrp INTEGER,
  price INTEGER,
  supply_price INTEGER,
  hsn TEXT NOT NULL DEFAULT '',
  gst_rate INTEGER NOT NULL DEFAULT 0,
  condition TEXT NOT NULL DEFAULT 'New',
  warranty TEXT NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '[]',
  qty INTEGER NOT NULL DEFAULT 0,
  sku TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  review_note TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  reviewed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_inv_listreq_source ON inv_listing_requests(source_id, id);
CREATE INDEX IF NOT EXISTS idx_inv_listreq_status ON inv_listing_requests(status);

CREATE TABLE IF NOT EXISTS inv_vendor_invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_no TEXT NOT NULL UNIQUE,
  invoice_date TEXT NOT NULL DEFAULT (date('now', 'localtime')),
  source_id INTEGER NOT NULL REFERENCES inv_sources(id),
  order_id INTEGER NOT NULL REFERENCES orders(id),
  order_ref TEXT NOT NULL,
  lines TEXT NOT NULL DEFAULT '[]',
  intra_state INTEGER NOT NULL DEFAULT 1,
  taxable REAL NOT NULL DEFAULT 0,
  cgst REAL NOT NULL DEFAULT 0,
  sgst REAL NOT NULL DEFAULT 0,
  igst REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL DEFAULT 0,
  price_missing INTEGER NOT NULL DEFAULT 0,
  seller TEXT NOT NULL DEFAULT '{}',
  buyer TEXT NOT NULL DEFAULT '{}',
  ship_to TEXT NOT NULL DEFAULT '{}',
  courier TEXT NOT NULL DEFAULT '',
  tracking_no TEXT NOT NULL DEFAULT '',
  shipped_at TEXT,
  delivered_at TEXT,
  payout_status TEXT NOT NULL DEFAULT 'UNPAID' CHECK (payout_status IN ('UNPAID','PAID')),
  paid_at TEXT,
  payout_ref TEXT NOT NULL DEFAULT '',
  payout_method TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (source_id, order_id)
);
CREATE INDEX IF NOT EXISTS idx_inv_vinv_source ON inv_vendor_invoices(source_id, id);

CREATE TABLE IF NOT EXISTS inv_vendor_invoice_counters (
  source_id INTEGER NOT NULL,
  fy TEXT NOT NULL,
  last INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (source_id, fy)
);
`;
