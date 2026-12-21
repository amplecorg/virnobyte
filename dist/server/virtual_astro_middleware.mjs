import { t as sequence, ut as defineMiddleware } from "./chunks/sequence_BTIhAKFo.mjs";
import { n as all, r as db } from "./chunks/db_CUnyD8sy.mjs";
import { o as isAdminRole, v as userFromCookies } from "./chunks/auth_DY2v847u.mjs";
import { t as generatePageMarkdown } from "./chunks/agent-markdown_DQwiP62k.mjs";
import { S as syncProducts, l as expireHolds, m as reconcileOrderStock } from "./chunks/stock_uxuoNmnF.mjs";
import { t as registerInventoryNotifications } from "./chunks/notify_Ch6aowTj.mjs";
import { t as reconcileOrder } from "./chunks/checkout_oG6x7pGE.mjs";
import { a as refundOrderCoins } from "./chunks/coins_BPLi_n_U.mjs";
//#region src/lib/commerce/housekeeping.ts
var ABANDON_HOURS = 24;
/**
* Orders that were never finished: a COD order whose OTP was never entered, or an online order
* that was never paid. After 24 hours they are cancelled, their coins go back to the customer and
* any held stock is released. Online orders are first re-checked with the gateway, so a real
* payment that simply reached us late is never cancelled.
*/
async function closeAbandonedOrders() {
	const d = db();
	if (!d) return 0;
	const stale = all(`SELECT id, order_id, order_status FROM orders
     WHERE order_status IN ('AWAITING_OTP','PENDING_PAYMENT') AND payment_status != 'PAID'
       AND created_at <= datetime('now', '-${ABANDON_HOURS} hours')
     LIMIT 50`);
	let closed = 0;
	for (const o of stale) {
		if (o.order_status === "PENDING_PAYMENT") {
			const fresh = await reconcileOrder(o.order_id).catch(() => void 0);
			if (!fresh || fresh.payment_status === "PAID") continue;
		}
		const why = o.order_status === "AWAITING_OTP" ? "OTP not entered within 24 hours" : "not paid within 24 hours";
		const res = d.prepare(`UPDATE orders SET order_status = 'CANCELLED', notes = trim(notes || ' [Auto-cancelled: ' || ? || ']'), updated_at = CURRENT_TIMESTAMP
         WHERE id = ? AND order_status = ? AND payment_status != 'PAID'`).run(why, o.id, o.order_status);
		if (!Number(res.changes)) continue;
		refundOrderCoins(o.order_id, o.order_status === "AWAITING_OTP" ? "order not confirmed" : "order not paid");
		reconcileOrderStock(o.id);
		closed++;
	}
	return closed;
}
//#endregion
//#region src/lib/inventory/jobs.ts
/**
* Background upkeep, started once per app process on the first request:
*  - every minute: release holds whose online payment never arrived
*  - every 5 minutes: full re-sync, so vendors whose stock went out of date stop counting
* Every step is idempotent, so several processes sharing the database is fine.
*/
var G = globalThis;
function startInventoryJobs() {
	registerInventoryNotifications();
	if (G.__vbInventoryJobs) return;
	G.__vbInventoryJobs = true;
	let tick = 0;
	let busy = false;
	const run = async () => {
		if (busy) return;
		busy = true;
		try {
			expireHolds();
			if (tick % 5 === 0) {
				syncProducts();
				await closeAbandonedOrders();
			}
		} catch (e) {
			console.warn("[Inventory] background job failed:", e);
		} finally {
			tick++;
			busy = false;
		}
	};
	const first = setTimeout(run, 3e3);
	const every = setInterval(run, 6e4);
	first.unref?.();
	every.unref?.();
}
//#endregion
//#region src/middleware.ts
var LEGACY = {
	"/memberships": "/membership",
	"/shop": "/products",
	"/my-account": "/account",
	"/terms-conditions": "/terms-and-conditions",
	"/terms-and-condition": "/terms-and-conditions",
	"/refund_returns": "/terms-and-conditions",
	"/policies": "/terms-and-conditions",
	"/cpu-desktop-and-laptop": "/services/computer-repair",
	"/annual-maintenance-contract": "/services/amc-services",
	"/latest-news": "/blog",
	"/contact-us": "/contact",
	"/our-certificates": "/about#certificates",
	"/our-leadership-vision": "/about",
	"/about-us": "/about",
	"/it-annual-maintenance-contract-amc-terms-and-conditions": "/terms-and-conditions",
	"/product/canon-printer": "/products",
	"/product/basic-plan": "/membership",
	"/product/professional-it-support": "/membership",
	"/product/enterprise-it-care": "/membership",
	"/product/premium-it-partner": "/membership"
};
var GONE_LEGACY = /* @__PURE__ */ new Set([
	"/our-services",
	"/quality-it-hardware-services-2",
	"/cpu-desktop-and-laptop-repair-policy",
	"/board-committee"
]);
var PRIVATE = /^\/(admin|account|api|vendor)(\/|$)/;
var SHOPPER = /^\/(cart|checkout|order-success|order-verify)(\/|$)/;
var onRequest$1 = defineMiddleware(async (ctx, next) => {
	try {
		startInventoryJobs();
	} catch (err) {
		console.error("[Inventory] could not start background jobs:", err?.message);
	}
	const url = ctx.url;
	const pathname = new URL(ctx.request.url).pathname;
	const rawHost = (ctx.request.headers.get("x-forwarded-host") || ctx.request.headers.get("host") || url.host).toLowerCase().split(",")[0].trim().replace(/:\d+$/, "");
	const rawProto = (ctx.request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "")).toLowerCase().split(",")[0].trim();
	const needsDomainRedirect = (rawHost === "virnobyte.com" || rawHost === "www.virnobyte.com") && (rawHost === "www.virnobyte.com" || rawProto === "http");
	if ((ctx.request.method === "GET" || ctx.request.method === "HEAD") && !pathname.startsWith("/_") && !pathname.startsWith("/uploads/")) {
		let clean = pathname.replace(/\/{2,}/g, "/");
		if (clean.length > 1 && clean.endsWith("/")) clean = clean.replace(/\/+$/, "");
		if (!PRIVATE.test(clean)) clean = clean.toLowerCase();
		if (GONE_LEGACY.has(clean)) return new Response("410 Gone", {
			status: 410,
			headers: {
				"Content-Type": "text/plain; charset=utf-8",
				"X-Robots-Tag": "noindex, nofollow",
				"Cache-Control": "public, max-age=86400"
			}
		});
		const target = LEGACY[clean] ?? clean;
		if (needsDomainRedirect) return ctx.redirect(`https://virnobyte.com${target}${url.search}`, 301);
		if (target !== pathname) return ctx.redirect(target + url.search, 301);
	} else if (needsDomainRedirect && (ctx.request.method === "GET" || ctx.request.method === "HEAD")) return ctx.redirect(`https://virnobyte.com${pathname}${url.search}`, 301);
	const accept = ctx.request.headers.get("accept") || "";
	if ((accept.includes("text/markdown") || accept.includes("text/x-markdown") || url.searchParams.get("format") === "markdown") && ctx.request.method === "GET" && !PRIVATE.test(pathname) && !SHOPPER.test(pathname)) {
		const md = generatePageMarkdown(pathname, url.origin);
		if (md) return new Response(md, {
			status: 200,
			headers: {
				"Content-Type": "text/markdown; charset=utf-8",
				"Vary": "Accept",
				"X-Content-Type-Options": "nosniff",
				"Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400"
			}
		});
	}
	let user = null;
	try {
		user = userFromCookies(ctx.cookies);
	} catch (err) {
		console.error("[Middleware Auth Error]:", err?.message);
	}
	ctx.locals.user = user;
	if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
		if (!user || !isAdminRole(user.role)) return ctx.redirect(`/admin/login?next=${encodeURIComponent(pathname)}`);
	}
	if (pathname.startsWith("/api/admin") && (!user || !isAdminRole(user.role))) return new Response("Forbidden", { status: 403 });
	if (pathname === "/account" || pathname.startsWith("/account/") && !/^\/account\/(login|register|forgot-password|reset-password|google|google\/callback)$/.test(pathname)) {
		if (!user) return ctx.redirect(`/account/login?next=${encodeURIComponent(pathname + url.search)}`);
	}
	if (pathname === "/checkout" || pathname.startsWith("/checkout/")) {
		if (!user) return ctx.redirect(`/account/login?next=${encodeURIComponent(pathname + url.search)}`);
	}
	const res = await next();
	const h = res.headers;
	h.set("X-Content-Type-Options", "nosniff");
	h.set("Referrer-Policy", "strict-origin-when-cross-origin");
	h.set("X-Frame-Options", "SAMEORIGIN");
	h.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
	if (res.status === 200 && (pathname.startsWith("/fonts/") || pathname.startsWith("/_astro/"))) h.set("Cache-Control", "public, max-age=31536000, immutable");
	else if (PRIVATE.test(pathname) || SHOPPER.test(pathname)) {
		h.set("Cache-Control", "private, no-store");
		h.set("X-Robots-Tag", "noindex, nofollow");
	} else if (!h.has("Cache-Control") && (h.get("content-type") ?? "").includes("text/html")) h.set("Cache-Control", user ? "private, no-cache" : "public, max-age=0, s-maxage=60, stale-while-revalidate=600");
	return res;
});
//#endregion
//#region \0virtual:astro:middleware
var onRequest = sequence(onRequest$1);
//#endregion
export { onRequest };
