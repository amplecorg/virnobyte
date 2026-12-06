import { d as hashPassword, f as verifyPassword, r as db } from "./db_DPblbZ2g.mjs";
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
function setVendorPassword(sourceId, plainPassword) {
	const pw = String(plainPassword || "");
	if (pw.length < 6) throw new Error("Vendor password must be at least 6 characters.");
	db()?.prepare("UPDATE inv_sources SET password_hash = ? WHERE id = ? AND kind = 'vendor'").run(hashPassword(pw), sourceId);
}
/**
* Step 1 of Seller Hub sign-in: checks the ID / email (/ mobile on a vendor's own link) and password.
* Signs nobody in: the one-time code (step 2) does that through startVendorSession().
*/
function checkVendorPassword({ identifier, password, slug }) {
	const idClean = String(identifier || "").trim().toLowerCase();
	const pw = String(password || "");
	if (!idClean || !pw) return {
		ok: false,
		error: "Please enter both your login ID / email and password."
	};
	const d = db();
	if (!d) return {
		ok: false,
		error: "Database unavailable."
	};
	let row;
	if (slug) {
		const slugClean = normalizeVendorSlug(slug);
		row = d.prepare("SELECT id, name, email, phone, update_method, slug, password_hash FROM inv_sources WHERE slug = ? AND slug != '' AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'").get(slugClean);
		if (row) {
			const phoneDigits = String(row.phone || "").replace(/\D/g, "").slice(-10);
			const idDigits = idClean.replace(/\D/g, "").slice(-10);
			if (!(idClean === String(row.slug || "").toLowerCase() || row.email && idClean === row.email.toLowerCase() || phoneDigits && idDigits === phoneDigits)) row = void 0;
		}
	} else {
		row = d.prepare("SELECT id, name, email, phone, update_method, slug, password_hash FROM inv_sources WHERE (lower(slug) = ? OR (email != '' AND lower(email) = ?)) AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'").get(idClean, idClean);
		if (!row && /^\+?[\d\s-]{10,16}$/.test(idClean)) {
			const found = findVendorAccount(idClean);
			if (found) row = d.prepare("SELECT id, name, email, phone, update_method, slug, password_hash FROM inv_sources WHERE id = ?").get(found.id);
		}
	}
	if (!row) {
		const app = d.prepare("SELECT status, password_hash, review_note FROM inv_sources WHERE kind = 'vendor' AND (lower(slug) = ? OR (email != '' AND lower(email) = ?)) AND status IN ('pending','rejected')").get(idClean, idClean);
		if (app && app.password_hash && verifyPassword(pw, app.password_hash)) return {
			ok: false,
			error: app.status === "pending" ? "Your seller application is under review. We will email you as soon as it is approved (usually within 1–2 working days)." : `Your seller application was not approved.${app.review_note ? ` Reason: ${app.review_note}` : ""} Contact Virnobyte support for help.`
		};
	}
	if (!row || !row.password_hash || !verifyPassword(pw, row.password_hash)) return {
		ok: false,
		error: "Wrong Vendor ID / email / mobile or password. Never set a password? Use \"Forgot password?\"."
	};
	return {
		ok: true,
		vendor: {
			id: row.id,
			name: row.name,
			email: row.email || "",
			phone: row.phone || "",
			slug: row.slug
		}
	};
}
/** Step 2 of Seller Hub sign-in, after the one-time code checks out: sets the portal cookie. */
function startVendorSession(cookies, vendorId, secure) {
	const v = vendorContact(vendorId);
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
/** An approved, switched-on seller account (the only kind that may sign in). */
function vendorContact(vendorId) {
	const row = db()?.prepare("SELECT id, name, email, phone, slug FROM inv_sources WHERE id = ? AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'").get(vendorId);
	return row ? {
		...row,
		email: row.email || "",
		phone: row.phone || ""
	} : void 0;
}
/** Finds a seller by Vendor ID, email or 10-digit mobile (for "Forgot password"). */
function findVendorAccount(identifier) {
	const id = String(identifier || "").trim().toLowerCase();
	if (!id) return void 0;
	const digits = id.replace(/\D/g, "");
	const mobile = digits.length >= 10 ? digits.slice(-10) : "";
	const d = db();
	if (!d) return void 0;
	const rows = d.prepare(`SELECT id, slug, email, phone FROM inv_sources
       WHERE kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'`).all();
	const hit = rows.find((r) => String(r.slug || "").toLowerCase() === id) ?? rows.find((r) => r.email && r.email.toLowerCase() === id) ?? (mobile ? rows.find((r) => String(r.phone || "").replace(/\D/g, "").slice(-10) === mobile) : void 0);
	return hit ? vendorContact(hit.id) : void 0;
}
var resetSig = (id, exp, pwHash) => createHmac("sha256", cookieSecret()).update(`vendor-reset:${id}:${exp}:${pwHash}`).digest("base64url");
/**
* After the reset code checks out: a short-lived token for the "new password" form.
* It is tied to the current password, so it stops working once the password changes.
*/
function vendorResetToken(vendorId) {
	const row = db()?.prepare("SELECT password_hash FROM inv_sources WHERE id = ? AND kind = 'vendor'").get(vendorId);
	const exp = Math.floor(Date.now() / 1e3) + 900;
	return `${vendorId}.${exp}.${resetSig(vendorId, exp, row?.password_hash || "")}`;
}
function vendorFromResetToken(token) {
	const [idS, expS, sig] = String(token || "").split(".");
	const id = Number(idS);
	const exp = Number(expS);
	if (!Number.isInteger(id) || !Number.isInteger(exp) || !sig || exp < Date.now() / 1e3) return void 0;
	const row = db()?.prepare("SELECT password_hash FROM inv_sources WHERE id = ? AND kind = 'vendor'").get(id);
	if (!row) return void 0;
	const a = Buffer.from(sig);
	const b = Buffer.from(resetSig(id, exp, row.password_hash || ""));
	if (a.length !== b.length || !timingSafeEqual(a, b)) return void 0;
	return vendorContact(id);
}
/** Sets a new password with a token from vendorResetToken(). */
function resetVendorPassword(token, password, confirm) {
	const v = vendorFromResetToken(token);
	if (!v) return {
		ok: false,
		expired: true,
		error: "This reset session has expired. Please ask for a new code."
	};
	if (String(password).length < 8) return {
		ok: false,
		error: "Choose a password of at least 8 characters."
	};
	if (password !== confirm) return {
		ok: false,
		error: "The two passwords do not match."
	};
	db()?.prepare("UPDATE inv_sources SET password_hash = ? WHERE id = ? AND kind = 'vendor'").run(hashPassword(password), v.id);
	return {
		ok: true,
		vendor: v
	};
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
	const row = d.prepare("SELECT id, name, email, update_method, slug, password_hash FROM inv_sources WHERE slug = ? AND slug != '' AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'").get(clean);
	if (!row) return void 0;
	return {
		id: row.id,
		name: row.name,
		email: row.email,
		update_method: row.update_method,
		slug: row.slug,
		has_password: Boolean(row.password_hash)
	};
}
function vendorByToken(token) {
	if (!token || token.length < 30 || token.length > 100) return void 0;
	const d = db();
	if (!d) return void 0;
	return d.prepare("SELECT id, name, email, update_method, slug FROM inv_sources WHERE portal_token_hash = ? AND portal_token_hash != '' AND portal_token_hash != 'REVOKED' AND kind = 'vendor' AND active = 1").get(hash(token));
}
function vendorFromCookies(cookies) {
	const raw = cookies.get(VENDOR_COOKIE)?.value;
	if (!raw) return void 0;
	const signedId = verifyVendorCookie(raw);
	if (!signedId) return void 0;
	const v = db()?.prepare("SELECT id, name, email, update_method, slug FROM inv_sources WHERE id = ? AND kind = 'vendor' AND active = 1 AND portal_token_hash != 'REVOKED'").get(signedId);
	if (v) db()?.prepare("UPDATE inv_sources SET portal_last_seen = datetime('now') WHERE id = ?").run(v.id);
	return v;
}
function signOutVendor(cookies) {
	cookies.delete(VENDOR_COOKIE, { path: "/vendor" });
}
var GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
var PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
var IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
/** Validates and cleans a seller application. Throws an Error with a message fit to show the applicant. */
function cleanApplication(raw) {
	const s = (k, max = 200) => String(raw[k] ?? "").trim().slice(0, max);
	const a = {
		name: s("name", 120),
		legal_name: s("legal_name", 160),
		contact_name: s("contact_name", 120),
		email: s("email", 160).toLowerCase(),
		phone: s("phone", 20).replace(/[^\d+]/g, ""),
		password: String(raw.password ?? ""),
		address: s("address", 300),
		city: s("city", 80),
		state: s("state", 80),
		pincode: s("pincode", 6).replace(/\D/g, ""),
		gstin: s("gstin", 15).toUpperCase().replace(/\s/g, ""),
		pan: s("pan", 10).toUpperCase().replace(/\s/g, ""),
		bank_name: s("bank_name", 120),
		bank_account: s("bank_account", 24).replace(/\s/g, ""),
		bank_ifsc: s("bank_ifsc", 11).toUpperCase().replace(/\s/g, ""),
		upi_id: s("upi_id", 80)
	};
	if (a.name.length < 2) throw new Error("Enter your store / business name.");
	if (a.contact_name.length < 2) throw new Error("Enter the contact person’s name.");
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) throw new Error("Enter a valid email address.");
	if (a.phone.replace(/\D/g, "").length < 10) throw new Error("Enter a valid 10-digit mobile number.");
	if (a.password.length < 8) throw new Error("Choose a password of at least 8 characters.");
	if (String(raw.password2 ?? "") !== a.password) throw new Error("The two passwords do not match.");
	if (a.address.length < 5 || !a.city || !a.state) throw new Error("Enter your full pickup address, city and state.");
	if (!/^\d{6}$/.test(a.pincode)) throw new Error("Enter a valid 6-digit pincode.");
	if (a.gstin && !GSTIN_RE.test(a.gstin)) throw new Error("That GSTIN does not look right (15 characters, e.g. 27ABCDE1234F1Z5).");
	if (!a.gstin && !PAN_RE.test(a.pan)) throw new Error("Enter your GSTIN, or your PAN if you are not GST-registered.");
	if (a.pan && !PAN_RE.test(a.pan)) throw new Error("That PAN does not look right (e.g. ABCDE1234F).");
	if (a.gstin && !a.pan) a.pan = a.gstin.slice(2, 12);
	if (a.bank_ifsc && !IFSC_RE.test(a.bank_ifsc)) throw new Error("That IFSC code does not look right (e.g. HDFC0001234).");
	if (a.bank_account && !/^\d{6,20}$/.test(a.bank_account)) throw new Error("Bank account number should be digits only.");
	return a;
}
/** True when a seller account (any status) already uses this email. */
function sellerEmailTaken(email) {
	return !!db()?.prepare("SELECT id FROM inv_sources WHERE kind = 'vendor' AND email != '' AND lower(email) = ?").get(String(email).trim().toLowerCase());
}
/**
* Creates a pending (switched-off) vendor from an application. Admin approval turns it on.
* `passwordHash` is given when the application waited for its one-time code (the plain password is not kept).
*/
function registerSeller(a, passwordHash) {
	const d = db();
	if (!d) throw new Error("Registration is unavailable right now. Please try again later.");
	if (sellerEmailTaken(a.email)) throw new Error("A seller account with this email already exists. Sign in instead, or contact support.");
	const slug = generateVendorSlug(a.name);
	const res = d.prepare(`INSERT INTO inv_sources (kind, name, slug, contact_name, phone, email, city, priority, active, update_method, stale_hours,
         status, legal_name, gstin, pan, address, state, pincode, bank_name, bank_account, bank_ifsc, upi_id, applied_at, password_hash)
       VALUES ('vendor', ?, ?, ?, ?, ?, ?, 10, 0, 'portal', 48, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), ?)`).run(a.name, slug, a.contact_name, a.phone, a.email, a.city, a.legal_name, a.gstin, a.pan, a.address, a.state, a.pincode, a.bank_name, a.bank_account, a.bank_ifsc, a.upi_id, passwordHash || hashPassword(String(a.password ?? "")));
	return {
		id: Number(res.lastInsertRowid),
		slug
	};
}
function reviewSeller(sourceId, approve, note = "") {
	db()?.prepare(approve ? "UPDATE inv_sources SET status = 'approved', active = 1, review_note = ?, portal_token_hash = CASE WHEN portal_token_hash = 'REVOKED' THEN '' ELSE portal_token_hash END WHERE id = ? AND kind = 'vendor'" : "UPDATE inv_sources SET status = 'rejected', active = 0, review_note = ? WHERE id = ? AND kind = 'vendor'").run(String(note).trim().slice(0, 300), sourceId);
}
//#endregion
export { vendorContact as _, generateVendorSlug as a, reviewSeller as c, setVendorPassword as d, signOutVendor as f, vendorByToken as g, vendorBySlug as h, findVendorAccount as i, revokePortal as l, validateVendorSlug as m, cleanApplication as n, registerSeller as o, startVendorSession as p, enablePortal as r, resetVendorPassword as s, checkVendorPassword as t, sellerEmailTaken as u, vendorFromCookies as v, vendorResetToken as y };
