import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { db } from '../db';
import { hashPassword, verifyPassword } from '../password';

/**
 * Vendor portal access.
 * Each vendor gets a permanent bookmarkable link: https://virnobyte.com/<slug> (e.g. /examplevendor01),
 * plus optional legacy token links (/vendor/access?t=...). Opening either sets an httpOnly cookie
 * and redirects to /vendor. Admin can pause/revoke access at any time.
 */
export const VENDOR_COOKIE = 'vb_vendor';
const COOKIE_DAYS = 180;

const hash = (t: string) => createHash('sha256').update(t).digest('hex');

function cookieSecret(): string {
  const proc = typeof globalThis.process !== 'undefined' ? globalThis.process : undefined;
  return (
    proc?.env?.SESSION_SECRET ||
    proc?.env?.ADMIN_PASSWORD ||
    proc?.env?.AUTH_SECRET ||
    'virnobyte-vendor-portal-key'
  );
}

function signVendorId(id: number): string {
  const sig = createHmac('sha256', cookieSecret()).update(`vendor:${id}`).digest('base64url');
  return `v1.${id}.${sig}`;
}

function verifyVendorCookie(val: string | undefined): number | null {
  if (!val || !val.startsWith('v1.')) return null;
  const parts = val.split('.');
  if (parts.length !== 3) return null;
  const id = Number(parts[1]);
  if (!Number.isInteger(id) || id <= 0) return null;
  const expected = signVendorId(id);
  const a = Buffer.from(val);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return id;
}

const RESERVED_SLUGS = new Set([
  'about', 'account', 'admin', 'api', 'blog', 'careers', 'cart', 'checkout',
  'company-profile', 'contact', 'custom-pc-builder', 'faq', 'gallery',
  'llms.txt', 'llms-full.txt', 'membership', 'order-success', 'order-verify',
  'our-certificates', 'portfolio', 'privacy-policy', 'products', 'robots.txt',
  'services', 'sitemap.xml', 'terms-and-conditions', 'uploads', 'vendor',
  '404', '500', 'fonts', 'og', 'video',
]);

export function normalizeVendorSlug(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function validateVendorSlug(slug: string, excludeSourceId = 0): string {
  const clean = normalizeVendorSlug(slug);
  if (!clean || clean.length < 3) {
    throw new Error('Permanent link slug must be at least 3 characters (letters, numbers, hyphens).');
  }
  if (RESERVED_SLUGS.has(clean)) {
    throw new Error(`"${clean}" is a reserved website route. Choose another vendor slug.`);
  }
  const existing = db()
    ?.prepare('SELECT id FROM inv_sources WHERE slug = ? AND id != ?')
    .get(clean, excludeSourceId) as { id: number } | undefined;
  if (existing) {
    throw new Error(`The link "/${clean}" is already used by another vendor.`);
  }
  return clean;
}

export function generateVendorSlug(name: string, excludeSourceId = 0): string {
  const base =
    String(name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 24) || 'vendor';
  let n = 1;
  while (n < 1000) {
    const candidate = `${base}${String(n).padStart(2, '0')}`;
    if (!RESERVED_SLUGS.has(candidate)) {
      const exists = db()
        ?.prepare('SELECT id FROM inv_sources WHERE slug = ? AND id != ?')
        .get(candidate, excludeSourceId);
      if (!exists) return candidate;
    }
    n++;
  }
  return `${base}${Date.now().toString(36)}`;
}

export interface VendorSession {
  id: number;
  name: string;
  email: string;
  update_method: string;
  slug: string;
  has_password?: boolean;
}

export function setVendorPassword(sourceId: number, plainPassword: string) {
  const pw = String(plainPassword || '');
  if (pw.length < 6) {
    throw new Error('Vendor password must be at least 6 characters.');
  }
  db()?.prepare("UPDATE inv_sources SET password_hash = ? WHERE id = ? AND kind = 'vendor'").run(hashPassword(pw), sourceId);
}

/** A seller account as needed to send it a one-time code. */
export interface VendorContact {
  id: number;
  name: string;
  email: string;
  phone: string;
  slug: string;
}

/**
 * Step 1 of Seller Hub sign-in: checks the ID / email (/ mobile on a vendor's own link) and password.
 * Signs nobody in: the one-time code (step 2) does that through startVendorSession().
 */
export function checkVendorPassword({
  identifier,
  password,
  slug,
}: {
  identifier: string;
  password: string;
  slug?: string;
}): { ok: true; vendor: VendorContact } | { ok: false; error: string } {
  const idClean = String(identifier || '').trim().toLowerCase();
  const pw = String(password || '');
  if (!idClean || !pw) return { ok: false, error: 'Please enter both your login ID / email and password.' };

  const d = db();
  if (!d) return { ok: false, error: 'Database unavailable.' };

  let row: (VendorSession & { password_hash: string; phone: string }) | undefined;
  if (slug) {
    const slugClean = normalizeVendorSlug(slug);
    row = d
      .prepare(
        "SELECT id, name, email, phone, update_method, slug, password_hash FROM inv_sources WHERE slug = ? AND slug != '' AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'",
      )
      .get(slugClean) as any;
    if (row) {
      const phoneDigits = String(row.phone || '').replace(/\D/g, '').slice(-10);
      const idDigits = idClean.replace(/\D/g, '').slice(-10);
      const matchesId =
        idClean === String(row.slug || '').toLowerCase() ||
        (row.email && idClean === row.email.toLowerCase()) ||
        (phoneDigits && idDigits === phoneDigits);
      if (!matchesId) row = undefined;
    }
  } else {
    row = d
      .prepare(
        "SELECT id, name, email, phone, update_method, slug, password_hash FROM inv_sources WHERE (lower(slug) = ? OR (email != '' AND lower(email) = ?)) AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'",
      )
      .get(idClean, idClean) as any;
    if (!row && /^\+?[\d\s-]{10,16}$/.test(idClean)) {
      // A 10-digit mobile number also works as the sign-in ID.
      const found = findVendorAccount(idClean);
      if (found) {
        row = d
          .prepare('SELECT id, name, email, phone, update_method, slug, password_hash FROM inv_sources WHERE id = ?')
          .get(found.id) as any;
      }
    }
  }

  if (!row) {
    // Tell applicants where their application stands instead of a generic "invalid".
    const app = d
      .prepare("SELECT status, password_hash, review_note FROM inv_sources WHERE kind = 'vendor' AND (lower(slug) = ? OR (email != '' AND lower(email) = ?)) AND status IN ('pending','rejected')")
      .get(idClean, idClean) as { status: string; password_hash: string; review_note: string } | undefined;
    if (app && app.password_hash && verifyPassword(pw, app.password_hash)) {
      return {
        ok: false,
        error:
          app.status === 'pending'
            ? 'Your seller application is under review. We will email you as soon as it is approved (usually within 1–2 working days).'
            : `Your seller application was not approved.${app.review_note ? ` Reason: ${app.review_note}` : ''} Contact Virnobyte support for help.`,
      };
    }
  }
  // One message for "no such seller", "no password yet" and "wrong password", so the form
  // cannot be used to find out which IDs, emails or mobile numbers belong to sellers.
  if (!row || !row.password_hash || !verifyPassword(pw, row.password_hash)) {
    return { ok: false, error: 'Wrong Vendor ID / email / mobile or password. Never set a password? Use "Forgot password?".' };
  }

  return { ok: true, vendor: { id: row.id, name: row.name, email: row.email || '', phone: row.phone || '', slug: row.slug } };
}

/** Step 2 of Seller Hub sign-in, after the one-time code checks out: sets the portal cookie. */
export function startVendorSession(cookies: AstroCookies, vendorId: number, secure: boolean): VendorContact | undefined {
  const v = vendorContact(vendorId);
  if (!v) return undefined;
  cookies.set(VENDOR_COOKIE, signVendorId(v.id), {
    path: '/vendor',
    httpOnly: true,
    sameSite: 'lax',
    secure,
    maxAge: COOKIE_DAYS * 86400,
  });
  db()?.prepare("UPDATE inv_sources SET portal_last_seen = datetime('now') WHERE id = ?").run(v.id);
  return v;
}

/** An approved, switched-on seller account (the only kind that may sign in). */
export function vendorContact(vendorId: number): VendorContact | undefined {
  const row = db()
    ?.prepare(
      "SELECT id, name, email, phone, slug FROM inv_sources WHERE id = ? AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'",
    )
    .get(vendorId) as VendorContact | undefined;
  return row ? { ...row, email: row.email || '', phone: row.phone || '' } : undefined;
}

/** Finds a seller by Vendor ID, email or 10-digit mobile (for "Forgot password"). */
export function findVendorAccount(identifier: string): VendorContact | undefined {
  const id = String(identifier || '').trim().toLowerCase();
  if (!id) return undefined;
  const digits = id.replace(/\D/g, '');
  const mobile = digits.length >= 10 ? digits.slice(-10) : '';
  const d = db();
  if (!d) return undefined;
  const rows = d
    .prepare(
      `SELECT id, slug, email, phone FROM inv_sources
       WHERE kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'`,
    )
    .all() as { id: number; slug: string; email: string; phone: string }[];
  const hit =
    rows.find((r) => String(r.slug || '').toLowerCase() === id) ??
    rows.find((r) => r.email && r.email.toLowerCase() === id) ??
    (mobile ? rows.find((r) => String(r.phone || '').replace(/\D/g, '').slice(-10) === mobile) : undefined);
  return hit ? vendorContact(hit.id) : undefined;
}

/* ---------------------- Password reset by one-time code ---------------------- */

const RESET_MINUTES = 15;

const resetSig = (id: number, exp: number, pwHash: string) =>
  createHmac('sha256', cookieSecret()).update(`vendor-reset:${id}:${exp}:${pwHash}`).digest('base64url');

/**
 * After the reset code checks out: a short-lived token for the "new password" form.
 * It is tied to the current password, so it stops working once the password changes.
 */
export function vendorResetToken(vendorId: number): string {
  const row = db()?.prepare("SELECT password_hash FROM inv_sources WHERE id = ? AND kind = 'vendor'").get(vendorId) as
    | { password_hash: string }
    | undefined;
  const exp = Math.floor(Date.now() / 1000) + RESET_MINUTES * 60;
  return `${vendorId}.${exp}.${resetSig(vendorId, exp, row?.password_hash || '')}`;
}

function vendorFromResetToken(token: string): VendorContact | undefined {
  const [idS, expS, sig] = String(token || '').split('.');
  const id = Number(idS);
  const exp = Number(expS);
  if (!Number.isInteger(id) || !Number.isInteger(exp) || !sig || exp < Date.now() / 1000) return undefined;
  const row = db()?.prepare("SELECT password_hash FROM inv_sources WHERE id = ? AND kind = 'vendor'").get(id) as
    | { password_hash: string }
    | undefined;
  if (!row) return undefined;
  const a = Buffer.from(sig);
  const b = Buffer.from(resetSig(id, exp, row.password_hash || ''));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return undefined;
  return vendorContact(id);
}

/** Sets a new password with a token from vendorResetToken(). */
export function resetVendorPassword(
  token: string,
  password: string,
  confirm: string,
): { ok: true; vendor: VendorContact } | { ok: false; error: string; expired?: boolean } {
  const v = vendorFromResetToken(token);
  if (!v) return { ok: false, expired: true, error: 'This reset session has expired. Please ask for a new code.' };
  if (String(password).length < 8) return { ok: false, error: 'Choose a password of at least 8 characters.' };
  if (password !== confirm) return { ok: false, error: 'The two passwords do not match.' };
  db()?.prepare("UPDATE inv_sources SET password_hash = ? WHERE id = ? AND kind = 'vendor'").run(hashPassword(password), v.id);
  return { ok: true, vendor: v };
}


export function issuePortalToken(sourceId: number): string {
  const token = randomBytes(32).toString('base64url');
  db()?.prepare("UPDATE inv_sources SET portal_token_hash = ? WHERE id = ? AND kind = 'vendor'").run(hash(token), sourceId);
  return token;
}

export function revokePortal(sourceId: number) {
  db()?.prepare("UPDATE inv_sources SET portal_token_hash = 'REVOKED' WHERE id = ?").run(sourceId);
}

export function enablePortal(sourceId: number) {
  db()?.prepare("UPDATE inv_sources SET portal_token_hash = '' WHERE id = ? AND portal_token_hash = 'REVOKED'").run(sourceId);
}

export function vendorBySlug(slug: string | undefined | null): VendorSession | undefined {
  const clean = normalizeVendorSlug(slug || '');
  if (!clean || RESERVED_SLUGS.has(clean)) return undefined;
  const d = db();
  if (!d) return undefined;
  const row = d
    .prepare(
      "SELECT id, name, email, update_method, slug, password_hash FROM inv_sources WHERE slug = ? AND slug != '' AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'",
    )
    .get(clean) as (VendorSession & { password_hash: string }) | undefined;
  if (!row) return undefined;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    update_method: row.update_method,
    slug: row.slug,
    has_password: Boolean(row.password_hash),
  };
}

export function vendorByToken(token: string | undefined | null): VendorSession | undefined {
  if (!token || token.length < 30 || token.length > 100) return undefined;
  const d = db();
  if (!d) return undefined;
  return d
    .prepare(
      "SELECT id, name, email, update_method, slug FROM inv_sources WHERE portal_token_hash = ? AND portal_token_hash != '' AND portal_token_hash != 'REVOKED' AND kind = 'vendor' AND active = 1",
    )
    .get(hash(token)) as VendorSession | undefined;
}

export function vendorFromCookies(cookies: AstroCookies): VendorSession | undefined {
  const raw = cookies.get(VENDOR_COOKIE)?.value;
  if (!raw) return undefined;
  // Only a signed session (set after the one-time code) counts. Older cookies that held the raw
  // portal-link token no longer sign anyone in: those sellers sign in again with a code.
  const signedId = verifyVendorCookie(raw);
  if (!signedId) return undefined;
  const v = db()
    ?.prepare(
      "SELECT id, name, email, update_method, slug FROM inv_sources WHERE id = ? AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'",
    )
    .get(signedId) as VendorSession | undefined;
  if (v) db()?.prepare("UPDATE inv_sources SET portal_last_seen = datetime('now') WHERE id = ?").run(v.id);
  return v;
}

export function signOutVendor(cookies: AstroCookies) {
  cookies.delete(VENDOR_COOKIE, { path: '/vendor' });
}

/* --------------------------- Self-registration --------------------------- */

export interface SellerApplication {
  name: string;
  legal_name: string;
  contact_name: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  gstin: string;
  pan: string;
  bank_name: string;
  bank_account: string;
  bank_ifsc: string;
  upi_id: string;
}

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** Validates and cleans a seller application. Throws an Error with a message fit to show the applicant. */
export function cleanApplication(raw: Record<string, unknown>): SellerApplication {
  const s = (k: string, max = 200) => String(raw[k] ?? '').trim().slice(0, max);
  const a: SellerApplication = {
    name: s('name', 120),
    legal_name: s('legal_name', 160),
    contact_name: s('contact_name', 120),
    email: s('email', 160).toLowerCase(),
    phone: s('phone', 20).replace(/[^\d+]/g, ''),
    password: String(raw.password ?? ''),
    address: s('address', 300),
    city: s('city', 80),
    state: s('state', 80),
    pincode: s('pincode', 6).replace(/\D/g, ''),
    gstin: s('gstin', 15).toUpperCase().replace(/\s/g, ''),
    pan: s('pan', 10).toUpperCase().replace(/\s/g, ''),
    bank_name: s('bank_name', 120),
    bank_account: s('bank_account', 24).replace(/\s/g, ''),
    bank_ifsc: s('bank_ifsc', 11).toUpperCase().replace(/\s/g, ''),
    upi_id: s('upi_id', 80),
  };
  if (a.name.length < 2) throw new Error('Enter your store / business name.');
  if (a.contact_name.length < 2) throw new Error('Enter the contact person’s name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) throw new Error('Enter a valid email address.');
  if (a.phone.replace(/\D/g, '').length < 10) throw new Error('Enter a valid 10-digit mobile number.');
  if (a.password.length < 8) throw new Error('Choose a password of at least 8 characters.');
  if (String(raw.password2 ?? '') !== a.password) throw new Error('The two passwords do not match.');
  if (a.address.length < 5 || !a.city || !a.state) throw new Error('Enter your full pickup address, city and state.');
  if (!/^\d{6}$/.test(a.pincode)) throw new Error('Enter a valid 6-digit pincode.');
  if (a.gstin && !GSTIN_RE.test(a.gstin)) throw new Error('That GSTIN does not look right (15 characters, e.g. 27ABCDE1234F1Z5).');
  if (!a.gstin && !PAN_RE.test(a.pan)) throw new Error('Enter your GSTIN, or your PAN if you are not GST-registered.');
  if (a.pan && !PAN_RE.test(a.pan)) throw new Error('That PAN does not look right (e.g. ABCDE1234F).');
  if (a.gstin && !a.pan) a.pan = a.gstin.slice(2, 12);
  if (a.bank_ifsc && !IFSC_RE.test(a.bank_ifsc)) throw new Error('That IFSC code does not look right (e.g. HDFC0001234).');
  if (a.bank_account && !/^\d{6,20}$/.test(a.bank_account)) throw new Error('Bank account number should be digits only.');
  return a;
}

/** True when a seller account (any status) already uses this email. */
export function sellerEmailTaken(email: string): boolean {
  return !!db()
    ?.prepare("SELECT id FROM inv_sources WHERE kind = 'vendor' AND email != '' AND lower(email) = ?")
    .get(String(email).trim().toLowerCase());
}

/**
 * Creates a pending (switched-off) vendor from an application. Admin approval turns it on.
 * `passwordHash` is given when the application waited for its one-time code (the plain password is not kept).
 */
export function registerSeller(
  a: Omit<SellerApplication, 'password'> & { password?: string },
  passwordHash?: string,
): { id: number; slug: string } {
  const d = db();
  if (!d) throw new Error('Registration is unavailable right now. Please try again later.');
  if (sellerEmailTaken(a.email)) throw new Error('A seller account with this email already exists. Sign in instead, or contact support.');
  const slug = generateVendorSlug(a.name);
  const res = d
    .prepare(
      `INSERT INTO inv_sources (kind, name, slug, contact_name, phone, email, city, priority, active, update_method, stale_hours,
         status, legal_name, gstin, pan, address, state, pincode, bank_name, bank_account, bank_ifsc, upi_id, applied_at, password_hash)
       VALUES ('vendor', ?, ?, ?, ?, ?, ?, 10, 0, 'portal', 48, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), ?)`,
    )
    .run(
      a.name, slug, a.contact_name, a.phone, a.email, a.city,
      a.legal_name, a.gstin, a.pan, a.address, a.state, a.pincode, a.bank_name, a.bank_account, a.bank_ifsc, a.upi_id,
      passwordHash || hashPassword(String(a.password ?? '')),
    );
  return { id: Number(res.lastInsertRowid), slug };
}

export function reviewSeller(sourceId: number, approve: boolean, note = '') {
  db()
    ?.prepare(
      approve
        ? "UPDATE inv_sources SET status = 'approved', active = 1, review_note = ?, portal_token_hash = CASE WHEN portal_token_hash = 'REVOKED' THEN '' ELSE portal_token_hash END WHERE id = ? AND kind = 'vendor'"
        : "UPDATE inv_sources SET status = 'rejected', active = 0, review_note = ? WHERE id = ? AND kind = 'vendor'",
    )
    .run(String(note).trim().slice(0, 300), sourceId);
}
