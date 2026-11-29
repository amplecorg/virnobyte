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

export function authenticateVendor(
  cookies: AstroCookies,
  { identifier, password, slug }: { identifier: string; password: string; slug?: string },
  secure: boolean,
): { ok: true; vendor: VendorSession } | { ok: false; error: string } {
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
  }

  if (!row || !row.password_hash) {
    return { ok: false, error: 'Invalid credentials or Seller Hub password not set yet.' };
  }
  if (!verifyPassword(pw, row.password_hash)) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  cookies.set(VENDOR_COOKIE, signVendorId(row.id), {
    path: '/vendor',
    httpOnly: true,
    sameSite: 'lax',
    secure,
    maxAge: COOKIE_DAYS * 86400,
  });
  d.prepare("UPDATE inv_sources SET portal_last_seen = datetime('now') WHERE id = ?").run(row.id);
  return {
    ok: true,
    vendor: { id: row.id, name: row.name, email: row.email, update_method: row.update_method, slug: row.slug },
  };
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

export function signInVendorBySlug(cookies: AstroCookies, slug: string, secure: boolean): VendorSession | undefined {
  const v = vendorBySlug(slug);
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

export function signInVendor(cookies: AstroCookies, token: string, secure: boolean): VendorSession | undefined {
  const v = vendorByToken(token);
  if (!v) return undefined;
  cookies.set(VENDOR_COOKIE, token, { path: '/vendor', httpOnly: true, sameSite: 'lax', secure, maxAge: COOKIE_DAYS * 86400 });
  return v;
}

export function vendorFromCookies(cookies: AstroCookies): VendorSession | undefined {
  const raw = cookies.get(VENDOR_COOKIE)?.value;
  if (!raw) return undefined;
  const signedId = verifyVendorCookie(raw);
  let v: VendorSession | undefined;
  if (signedId) {
    v = db()
      ?.prepare(
        "SELECT id, name, email, update_method, slug FROM inv_sources WHERE id = ? AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'",
      )
      .get(signedId) as VendorSession | undefined;
  } else {
    v = vendorByToken(raw);
  }
  if (v) db()?.prepare("UPDATE inv_sources SET portal_last_seen = datetime('now') WHERE id = ?").run(v.id);
  return v;
}

export function signOutVendor(cookies: AstroCookies) {
  cookies.delete(VENDOR_COOKIE, { path: '/vendor' });
}
