import { r as db } from "./db_DlO9G9Gi.mjs";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
//#region src/lib/inventory/vendor.ts
/**
* Vendor portal access.
* Each vendor gets a permanent bookmarkable link: https://virnobyte.com/<slug> (e.g. /examplevendor01),
* plus optional legacy token links (/vendor/access?t=...). Opening either sets an httpOnly cookie
* and redirects to /vendor. Admin can pause/revoke access at any time.
*/
var VENDOR_COOKIE = "vb_vendor";
var COOKIE_DAYS = 180;
var hash = (t) => createHash("sha256").update(t).digest("hex");
function cookieSecret() {
	const proc = typeof globalThis.process !== "undefined" ? globalThis.process : void 0;
	return proc?.env?.SESSION_SECRET || proc?.env?.ADMIN_PASSWORD || proc?.env?.AUTH_SECRET || "virnobyte-vendor-portal-key";
}
function signVendorId(id) {
	return `v1.${id}.${createHmac("sha256", cookieSecret()).update(`vendor:${id}`).digest("base64url")}`;
}
function verifyVendorCookie(val) {
	if (!val || !val.startsWith("v1.")) return null;
	const parts = val.split(".");
	if (parts.length !== 3) return null;
	const id = Number(parts[1]);
	if (!Number.isInteger(id) || id <= 0) return null;
	const expected = signVendorId(id);
	const a = Buffer.from(val);
	const b = Buffer.from(expected);
	if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
	return id;
}
var RESERVED_SLUGS = /* @__PURE__ */ new Set([
	"about",
	"account",
	"admin",
	"api",
	"blog",
	"careers",
	"cart",
	"checkout",
	"company-profile",
	"contact",
	"custom-pc-builder",
	"faq",
	"gallery",
	"llms.txt",
	"llms-full.txt",
	"membership",
	"order-success",
	"order-verify",
	"our-certificates",
	"portfolio",
	"privacy-policy",
	"products",
	"robots.txt",
	"services",
	"sitemap.xml",
	"terms-and-conditions",
	"uploads",
	"vendor",
	"404",
	"500",
	"fonts",
	"og",
	"video"
]);
function normalizeVendorSlug(raw) {
	return String(raw || "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "").replace(/^-+|-+$/g, "").slice(0, 48);
}
function validateVendorSlug(slug, excludeSourceId = 0) {
	const clean = normalizeVendorSlug(slug);
	if (!clean || clean.length < 3) throw new Error("Permanent link slug must be at least 3 characters (letters, numbers, hyphens).");
	if (RESERVED_SLUGS.has(clean)) throw new Error(`"${clean}" is a reserved website route. Choose another vendor slug.`);
	if (db()?.prepare("SELECT id FROM inv_sources WHERE slug = ? AND id != ?").get(clean, excludeSourceId)) throw new Error(`The link "/${clean}" is already used by another vendor.`);
	return clean;
}
function generateVendorSlug(name, excludeSourceId = 0) {
	const base = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 24) || "vendor";
	let n = 1;
	while (n < 1e3) {
		const candidate = `${base}${String(n).padStart(2, "0")}`;
		if (!RESERVED_SLUGS.has(candidate)) {
			if (!db()?.prepare("SELECT id FROM inv_sources WHERE slug = ? AND id != ?").get(candidate, excludeSourceId)) return candidate;
		}
		n++;
	}
	return `${base}${Date.now().toString(36)}`;
}
function revokePortal(sourceId) {
	db()?.prepare("UPDATE inv_sources SET portal_token_hash = 'REVOKED' WHERE id = ?").run(sourceId);
}
function enablePortal(sourceId) {
	db()?.prepare("UPDATE inv_sources SET portal_token_hash = '' WHERE id = ? AND portal_token_hash = 'REVOKED'").run(sourceId);
}
function vendorBySlug(slug) {
	const clean = normalizeVendorSlug(slug || "");
	if (!clean || RESERVED_SLUGS.has(clean)) return void 0;
	const d = db();
	if (!d) return void 0;
	return d.prepare("SELECT id, name, email, update_method, slug FROM inv_sources WHERE slug = ? AND slug != '' AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'").get(clean);
}
function vendorByToken(token) {
	if (!token || token.length < 30 || token.length > 100) return void 0;
	const d = db();
	if (!d) return void 0;
	return d.prepare("SELECT id, name, email, update_method, slug FROM inv_sources WHERE portal_token_hash = ? AND portal_token_hash != '' AND portal_token_hash != 'REVOKED' AND kind = 'vendor' AND active = 1").get(hash(token));
}
function signInVendorBySlug(cookies, slug, secure) {
	const v = vendorBySlug(slug);
	if (!v) return void 0;
	cookies.set(VENDOR_COOKIE, signVendorId(v.id), {
		path: "/vendor",
		httpOnly: true,
		sameSite: "lax",
		secure,
		maxAge: COOKIE_DAYS * 86400
	});
	db()?.prepare("UPDATE inv_sources SET portal_last_seen = datetime('now') WHERE id = ?").run(v.id);
	return v;
}
function signInVendor(cookies, token, secure) {
	const v = vendorByToken(token);
	if (!v) return void 0;
	cookies.set(VENDOR_COOKIE, token, {
		path: "/vendor",
		httpOnly: true,
		sameSite: "lax",
		secure,
		maxAge: COOKIE_DAYS * 86400
	});
	return v;
}
function vendorFromCookies(cookies) {
	const raw = cookies.get(VENDOR_COOKIE)?.value;
	if (!raw) return void 0;
	const signedId = verifyVendorCookie(raw);
	let v;
	if (signedId) v = db()?.prepare("SELECT id, name, email, update_method, slug FROM inv_sources WHERE id = ? AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'").get(signedId);
	else v = vendorByToken(raw);
	if (v) db()?.prepare("UPDATE inv_sources SET portal_last_seen = datetime('now') WHERE id = ?").run(v.id);
	return v;
}
function signOutVendor(cookies) {
	cookies.delete(VENDOR_COOKIE, { path: "/vendor" });
}
//#endregion
export { signInVendorBySlug as a, vendorFromCookies as c, signInVendor as i, generateVendorSlug as n, signOutVendor as o, revokePortal as r, validateVendorSlug as s, enablePortal as t };
