import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { db } from '../db';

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
  return d
    .prepare(
      "SELECT id, name, email, update_method, slug FROM inv_sources WHERE slug = ? AND slug != '' AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'",
    )
    .get(clean) as VendorSession | undefined;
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
