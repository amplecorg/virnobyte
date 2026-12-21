import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { i as get } from "./db_CUnyD8sy.mjs";
import { f as rateLimit } from "./auth_DY2v847u.mjs";
import { a as inr } from "./format_6aaLy6w7.mjs";
import { o as getCart } from "./cart_CZkYO-Zi.mjs";
import { c as orderItems } from "./orders_Brb2a5dJ.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Base } from "./Base_CXWx4ElV.mjs";
import { t as $$OtpEntry } from "./OtpEntry_BP6HC6fz.mjs";
import { n as isSecure } from "./http_B1Mo43QL.mjs";
import { a as verifyOrderOtp, r as sendOrderOtp, t as maskEmail } from "./otp_BNzicb-Q.mjs";
//#region src/pages/order-verify.astro
var order_verify_exports = /* @__PURE__ */ __exportAll({
	default: () => $$OrderVerify,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$OrderVerify = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$OrderVerify;
	const ref = Astro.url.searchParams.get("order_id") ?? "";
	const user = Astro.locals.user;
	if (!user) return Astro.redirect(`/account/login?next=${encodeURIComponent(Astro.url.pathname + Astro.url.search)}`, 302);
	const order = get("SELECT o.*, u.email AS account_email FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE o.order_id = ?", ref);
	if (!order || order.user_id !== user.id && user.role !== "admin" && user.role !== "superadmin") return Astro.redirect("/account", 302);
	const successUrl = `/order-success?order_id=${encodeURIComponent(ref)}`;
	if (order.order_status !== "AWAITING_OTP") return Astro.redirect(successUrl, 302);
	let error = "";
	let devCode = "";
	let sentTo = maskEmail(String(order.customer_email || order.account_email || ""));
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		if (!rateLimit(`otp:${Astro.clientAddress}`, 30, 9e5)) error = "Too many attempts. Please wait a few minutes.";
		else if (f.get("_action") === "resend") {
			const r = await sendOrderOtp(ref, true);
			if (r.ok) {
				sentTo = r.sentTo || sentTo;
				devCode = r.devCode ?? "";
			} else error = r.error ?? "Could not send the code.";
		} else {
			const r = verifyOrderOtp(ref, String(f.get("code") ?? ""));
			if (r.ok) {
				getCart(Astro.cookies, user, isSecure(Astro));
				return Astro.redirect(successUrl, 303);
			}
			error = r.error;
		}
	}
	const last = get("SELECT last_sent_at FROM order_otps WHERE order_id = ?", order.id);
	const since = last ? (Date.now() - +/* @__PURE__ */ new Date(last.last_sent_at.replace(" ", "T") + "Z")) / 1e3 : 999;
	const resendIn = Math.max(0, Math.ceil(60 - since));
	const items = orderItems(order.id);
	const address = [
		order.address_line1,
		order.address_line2,
		order.city,
		order.state,
		order.pincode
	].filter(Boolean).join(", ");
	return renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": "Confirm your order | Virnobyte",
		"description": "Enter the code we sent to confirm your Cash on Delivery order.",
		"canonical": "/order-verify",
		"noindex": true,
		"data-astro-cid-2fqk2t7j": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<section class="ov-page" data-astro-cid-2fqk2t7j> <div class="wrap ov" data-astro-cid-2fqk2t7j> <ol class="flow" aria-label="Checkout progress" data-astro-cid-2fqk2t7j> <li class="done" data-astro-cid-2fqk2t7j><span data-astro-cid-2fqk2t7j>${renderComponent($$result, "Icon", $$Icon, {
		"name": "check",
		"size": 12,
		"data-astro-cid-2fqk2t7j": true
	})}</span>Cart</li> <li class="done" data-astro-cid-2fqk2t7j><span data-astro-cid-2fqk2t7j>${renderComponent($$result, "Icon", $$Icon, {
		"name": "check",
		"size": 12,
		"data-astro-cid-2fqk2t7j": true
	})}</span>Address</li> <li class="now" aria-current="step" data-astro-cid-2fqk2t7j><span data-astro-cid-2fqk2t7j>3</span>Confirm</li> </ol> <div class="ov-grid" data-astro-cid-2fqk2t7j> <div class="panel" data-astro-cid-2fqk2t7j> ${renderComponent($$result, "OtpEntry", $$OtpEntry, {
		"title": "Confirm your order",
		"sentTo": sentTo,
		"name": "code",
		"submitLabel": "Confirm order",
		"hidden": { _action: "verify" },
		"resend": { _action: "resend" },
		"resendIn": resendIn,
		"error": error,
		"devCode": devCode,
		"minutes": 10,
		"data-astro-cid-2fqk2t7j": true
	})} <p class="note" data-astro-cid-2fqk2t7j>${renderComponent($$result, "Icon", $$Icon, {
		"name": "lock",
		"size": 15,
		"data-astro-cid-2fqk2t7j": true
	})} Your order is confirmed and packed only after you enter the code.</p> </div> <aside class="panel summary" aria-labelledby="ov-sum" data-astro-cid-2fqk2t7j> <h2 id="ov-sum" data-astro-cid-2fqk2t7j>Order ${order.order_id}</h2> <ul class="items" data-astro-cid-2fqk2t7j> ${(items.length ? items : [{
		product_name: order.product_name,
		quantity: order.quantity || 1,
		image: "",
		line_total: order.total_amount
	}]).map((l) => renderTemplate`<li data-astro-cid-2fqk2t7j> <span class="thumb" data-astro-cid-2fqk2t7j>${l.image ? renderTemplate`<img${addAttribute(l.image, "src")} alt="" width="48" height="48" loading="lazy" decoding="async" data-astro-cid-2fqk2t7j>` : renderTemplate`${renderComponent($$result, "Icon", $$Icon, {
		"name": "box",
		"size": 18,
		"data-astro-cid-2fqk2t7j": true
	})}`}</span> <span class="it" data-astro-cid-2fqk2t7j><span data-astro-cid-2fqk2t7j>${l.product_name}</span><small data-astro-cid-2fqk2t7j>Qty ${l.quantity}</small></span> <span class="amt" data-astro-cid-2fqk2t7j>${inr(l.line_total)}</span> </li>`)} </ul> <dl class="tot" data-astro-cid-2fqk2t7j> <div data-astro-cid-2fqk2t7j><dt data-astro-cid-2fqk2t7j>Payment</dt><dd data-astro-cid-2fqk2t7j>Cash on delivery</dd></div> <div class="grand" data-astro-cid-2fqk2t7j><dt data-astro-cid-2fqk2t7j>Pay on delivery</dt><dd data-astro-cid-2fqk2t7j>${inr(order.total_amount)}</dd></div> </dl> ${address && renderTemplate`<p class="ship" data-astro-cid-2fqk2t7j>${renderComponent($$result, "Icon", $$Icon, {
		"name": "truck",
		"size": 16,
		"data-astro-cid-2fqk2t7j": true
	})}<span data-astro-cid-2fqk2t7j><strong data-astro-cid-2fqk2t7j>Deliver to ${order.customer_name}</strong><br data-astro-cid-2fqk2t7j>${address}</span></p>`} </aside> </div> </div> </section> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/order-verify.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/order-verify.astro";
var $$url = "/order-verify.html";
//#endregion
//#region \0virtual:astro:page:src/pages/order-verify@_@astro
var page = () => order_verify_exports;
//#endregion
export { page };
