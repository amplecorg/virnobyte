import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { i as get } from "./db_CUnyD8sy.mjs";
import { t as contactInfo } from "./settings_CwuYaOTF.mjs";
import { f as rateLimit, o as isAdminRole } from "./auth_DY2v847u.mjs";
import { a as inr, r as formatDate, s as num } from "./format_6aaLy6w7.mjs";
import { r as coinRules } from "./coins_BPLi_n_U.mjs";
import { c as orderItems, o as isOrderCancellable } from "./orders_Brb2a5dJ.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Base } from "./Base_CXWx4ElV.mjs";
import { t as $$OtpEntry } from "./OtpEntry_BP6HC6fz.mjs";
import { i as orderStatusTone, o as paymentLabel, r as orderStatusLabel } from "./order-status_DVASIrMS.mjs";
import { i as verifyCancelOtp, n as sendCancelOtp, t as maskEmail } from "./otp_BNzicb-Q.mjs";
//#region src/pages/order-cancel.astro
var order_cancel_exports = /* @__PURE__ */ __exportAll({
	default: () => $$OrderCancel,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$OrderCancel = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$OrderCancel;
	const ref = Astro.url.searchParams.get("order_id") ?? "";
	const user = Astro.locals.user;
	if (!user) return Astro.redirect(`/account/login?next=${encodeURIComponent(Astro.url.pathname + Astro.url.search)}`, 302);
	const load = () => get("SELECT o.*, u.email AS account_email FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE o.order_id = ?", ref);
	const order = load();
	if (!order || order.user_id !== user.id && !isAdminRole(user.role)) return Astro.redirect("/account", 302);
	const REASONS = [
		"Ordered by mistake",
		"Found a better price elsewhere",
		"Delivery is taking too long",
		"Need to change the address or items",
		"Changed my mind"
	];
	let error = "";
	let devCode = "";
	let otpStep = false;
	let resendIn = 0;
	let otpChannel = "sms";
	let reason = "";
	let pickedReason = "";
	let note = "";
	let sentTo = maskEmail(String(order.customer_email || order.account_email || ""));
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		const action = String(f.get("_action") ?? "send");
		const rawCh = String(f.get("otpChannel") ?? "sms");
		otpChannel = rawCh === "email" || rawCh === "both" ? rawCh : "sms";
		if (action === "send") {
			pickedReason = String(f.get("reasonPick") ?? "").trim();
			if (!REASONS.includes(pickedReason)) pickedReason = "";
			note = String(f.get("note") ?? "").replace(/\s+/g, " ").trim().slice(0, 160);
			reason = [pickedReason, note].filter(Boolean).join(" — ").slice(0, 200);
		} else reason = String(f.get("reason") ?? "").trim().slice(0, 200);
		if (!rateLimit(`cancel-otp:${Astro.clientAddress}:${ref}`, 20, 9e5)) {
			error = "Too many attempts. Please wait a few minutes.";
			otpStep = action !== "send";
		} else if (action === "send") {
			const r = await sendCancelOtp(ref, false, otpChannel);
			if (r.ok) {
				otpStep = true;
				resendIn = 60;
				sentTo = r.sentTo || sentTo;
				devCode = r.devCode ?? "";
			} else error = r.error ?? "Could not send the cancellation code.";
		} else if (action === "resend") {
			otpStep = true;
			const r = await sendCancelOtp(ref, true, otpChannel);
			if (r.ok) {
				resendIn = 60;
				sentTo = r.sentTo || sentTo;
				devCode = r.devCode ?? "";
			} else error = r.error ?? "Could not send a new code.";
		} else if (action === "verify") {
			otpStep = true;
			const r = verifyCancelOtp(ref, String(f.get("code") ?? ""), reason);
			if (r.ok) return Astro.redirect(`/order-cancel?order_id=${encodeURIComponent(ref)}&done=1`, 303);
			error = r.error;
		}
	}
	const isCancelled = order.order_status === "CANCELLED";
	const justCancelled = isCancelled && Astro.url.searchParams.has("done");
	const cancellable = isOrderCancellable(order.order_status);
	const items = orderItems(order.id);
	const rules = coinRules();
	const c = contactInfo();
	const paidOnline = order.payment_status === "PAID" && order.payment_method !== "cod";
	const helpUrl = c.whatsappUrl(`Hi, I need help with order ${order.order_id}.`);
	const refundHelpUrl = c.whatsappUrl(`Hi, I cancelled order ${order.order_id} (paid online, ${inr(order.total_amount)}). Please help me with the refund.`);
	const backHref = isAdminRole(user.role) ? "/admin" : "/account#orders";
	return renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": `Cancel order ${order.order_id} | Virnobyte`,
		"description": "Cancel your Virnobyte order.",
		"canonical": "/order-cancel",
		"noindex": true,
		"data-astro-cid-j6wvphp2": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<section class="oc-page" data-astro-cid-j6wvphp2> <div class="wrap oc" data-astro-cid-j6wvphp2> <a class="back-btn"${addAttribute(backHref, "href")} data-astro-cid-j6wvphp2>My orders</a> <div class="oc-grid" data-astro-cid-j6wvphp2> <div class="oc-main" data-astro-cid-j6wvphp2> ${isCancelled ? renderTemplate`<div class="panel done" data-astro-cid-j6wvphp2> <span class="done-ic" aria-hidden="true" data-astro-cid-j6wvphp2>${renderComponent($$result, "Icon", $$Icon, {
		"name": justCancelled ? "check" : "close",
		"size": 30,
		"data-astro-cid-j6wvphp2": true
	})}</span> <h1 data-astro-cid-j6wvphp2>${justCancelled ? "Your order is cancelled" : "This order was cancelled"}</h1> <p class="muted" data-astro-cid-j6wvphp2>Order ${order.order_id} · ${inr(order.total_amount)}</p> <ul class="next" data-astro-cid-j6wvphp2> ${order.coins_used > 0 && renderTemplate`<li data-astro-cid-j6wvphp2> ${renderComponent($$result, "Icon", $$Icon, {
		"name": "coin",
		"size": 18,
		"data-astro-cid-j6wvphp2": true
	})} <span data-astro-cid-j6wvphp2><strong data-astro-cid-j6wvphp2>${num(order.coins_used)} ${rules.name} are back in your balance.</strong> Use them on your next order.</span> </li>`} ${paidOnline ? renderTemplate`<li data-astro-cid-j6wvphp2> ${renderComponent($$result, "Icon", $$Icon, {
		"name": "receipt",
		"size": 18,
		"data-astro-cid-j6wvphp2": true
	})} <span data-astro-cid-j6wvphp2> <strong data-astro-cid-j6wvphp2>You paid ${inr(order.total_amount)} online.</strong> For the refund, <a${addAttribute(refundHelpUrl, "href")} target="_blank" rel="noopener" data-astro-cid-j6wvphp2>message us on WhatsApp</a> or call <a${addAttribute(c.tel, "href")} data-astro-cid-j6wvphp2>${c.phone}</a> with your order number.
</span> </li>` : renderTemplate`<li data-astro-cid-j6wvphp2> ${renderComponent($$result, "Icon", $$Icon, {
		"name": "check",
		"size": 18,
		"data-astro-cid-j6wvphp2": true
	})} <span data-astro-cid-j6wvphp2><strong data-astro-cid-j6wvphp2>Nothing to pay.</strong> ${order.payment_method === "cod" ? "This was a cash on delivery order." : "No payment was taken for this order."}</span> </li>`} </ul> <div class="done-actions" data-astro-cid-j6wvphp2> <a class="btn" href="/products" data-astro-cid-j6wvphp2>Continue shopping</a> <a class="btn btn--ghost"${addAttribute(backHref, "href")} data-astro-cid-j6wvphp2>Back to my orders</a> </div> </div>` : !cancellable ? renderTemplate`<div class="panel done" data-astro-cid-j6wvphp2> <span class="done-ic done-ic--info" aria-hidden="true" data-astro-cid-j6wvphp2>${renderComponent($$result, "Icon", $$Icon, {
		"name": "truck",
		"size": 28,
		"data-astro-cid-j6wvphp2": true
	})}</span> <h1 data-astro-cid-j6wvphp2>This order can't be cancelled online</h1> <p class="muted" data-astro-cid-j6wvphp2>
It is already <strong data-astro-cid-j6wvphp2>${orderStatusLabel(order.order_status).toLowerCase()}</strong>. Talk to us and we'll sort it out, or you can refuse the delivery.
</p> <div class="done-actions" data-astro-cid-j6wvphp2> <a class="btn"${addAttribute(helpUrl, "href")} target="_blank" rel="noopener" data-astro-cid-j6wvphp2>${renderComponent($$result, "Icon", $$Icon, {
		"name": "whatsapp",
		"size": 18,
		"data-astro-cid-j6wvphp2": true
	})} Chat on WhatsApp</a> <a class="btn btn--ghost"${addAttribute(c.tel, "href")} data-astro-cid-j6wvphp2>${renderComponent($$result, "Icon", $$Icon, {
		"name": "phone",
		"size": 18,
		"data-astro-cid-j6wvphp2": true
	})} Call ${c.phone}</a> </div> </div>` : otpStep ? renderTemplate`<div class="panel" data-astro-cid-j6wvphp2> <ol class="steps" aria-label="Cancellation steps" data-astro-cid-j6wvphp2> <li class="done" data-astro-cid-j6wvphp2><span data-astro-cid-j6wvphp2>${renderComponent($$result, "Icon", $$Icon, {
		"name": "check",
		"size": 12,
		"data-astro-cid-j6wvphp2": true
	})}</span>Reason</li> <li class="now" aria-current="step" data-astro-cid-j6wvphp2><span data-astro-cid-j6wvphp2>2</span>Confirm</li> </ol> ${renderComponent($$result, "OtpEntry", $$OtpEntry, {
		"title": "Confirm cancellation",
		"sentTo": sentTo,
		"name": "code",
		"danger": true,
		"submitLabel": "Cancel this order",
		"hidden": {
			_action: "verify",
			reason
		},
		"resend": {
			_action: "resend",
			reason
		},
		"channel": otpChannel,
		"resendIn": resendIn,
		"error": error,
		"devCode": devCode,
		"minutes": 10,
		"data-astro-cid-j6wvphp2": true
	})} <a class="keep"${addAttribute(backHref, "href")} data-astro-cid-j6wvphp2>No, keep my order</a> </div>` : renderTemplate`<form method="post" class="panel cancel-form" data-astro-cid-j6wvphp2> <input type="hidden" name="_action" value="send" data-astro-cid-j6wvphp2> <ol class="steps" aria-label="Cancellation steps" data-astro-cid-j6wvphp2> <li class="now" aria-current="step" data-astro-cid-j6wvphp2><span data-astro-cid-j6wvphp2>1</span>Reason</li> <li data-astro-cid-j6wvphp2><span data-astro-cid-j6wvphp2>2</span>Confirm</li> </ol> <div class="head" data-astro-cid-j6wvphp2> <h1 data-astro-cid-j6wvphp2>Cancel order</h1> <p class="muted" data-astro-cid-j6wvphp2>Tell us why (optional). It helps us do better.</p> </div> ${error && renderTemplate`<p class="alert alert--error" role="alert" data-astro-cid-j6wvphp2>${error}</p>`} <fieldset class="reasons" data-astro-cid-j6wvphp2> <legend class="sr-only" data-astro-cid-j6wvphp2>Reason for cancelling</legend> ${REASONS.map((r) => renderTemplate`<label class="reason" data-astro-cid-j6wvphp2> <input type="radio" name="reasonPick"${addAttribute(r, "value")}${addAttribute(pickedReason === r, "checked")} data-astro-cid-j6wvphp2> <span class="radio" aria-hidden="true" data-astro-cid-j6wvphp2></span> <span data-astro-cid-j6wvphp2>${r}</span> </label>`)} </fieldset> <div class="field" data-astro-cid-j6wvphp2> <label for="oc-note" data-astro-cid-j6wvphp2>Anything else? <span class="muted" data-astro-cid-j6wvphp2>(optional)</span></label> <textarea id="oc-note" name="note" rows="2" maxlength="160" placeholder="e.g. I'll order a different model" data-astro-cid-j6wvphp2>${note}</textarea> </div> <div class="what" data-astro-cid-j6wvphp2> ${renderComponent($$result, "Icon", $$Icon, {
		"name": "shield",
		"size": 18,
		"data-astro-cid-j6wvphp2": true
	})} <p data-astro-cid-j6wvphp2>
To keep your order safe, we'll send a 6-digit code to confirm it's you.
${order.coins_used > 0 && renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` The ${num(order.coins_used)} ${rules.name} you used go back to your balance.` })}`} </p> </div> <fieldset class="otp-channel" data-astro-cid-j6wvphp2> <legend class="otp-channel-label" data-astro-cid-j6wvphp2>Send the code by</legend> <div class="otp-channel-grid" data-astro-cid-j6wvphp2> <label class="otp-choice" data-astro-cid-j6wvphp2><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")} data-astro-cid-j6wvphp2> SMS</label> <label class="otp-choice" data-astro-cid-j6wvphp2><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")} data-astro-cid-j6wvphp2> Gmail</label> <label class="otp-choice" data-astro-cid-j6wvphp2><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")} data-astro-cid-j6wvphp2> Both</label> </div> </fieldset> <div class="form-actions" data-astro-cid-j6wvphp2> <button class="btn btn--alert btn--block" type="submit" data-once data-astro-cid-j6wvphp2>Continue</button> <a class="btn btn--ghost btn--block"${addAttribute(backHref, "href")} data-astro-cid-j6wvphp2>Keep my order</a> </div> </form>`} </div> <aside class="panel summary" aria-labelledby="sum-h" data-astro-cid-j6wvphp2> <div class="sum-top" data-astro-cid-j6wvphp2> <h2 id="sum-h" data-astro-cid-j6wvphp2>Order summary</h2> <span${addAttribute(`pill tone-${orderStatusTone(order.order_status)}`, "class")} data-astro-cid-j6wvphp2>${orderStatusLabel(order.order_status)}</span> </div> <p class="sum-meta" data-astro-cid-j6wvphp2>Order ${order.order_id}<br data-astro-cid-j6wvphp2>Placed on ${formatDate(order.created_at)}</p> <ul class="sum-items" data-astro-cid-j6wvphp2> ${items.length ? items.map((l) => renderTemplate`<li data-astro-cid-j6wvphp2> <span class="thumb" data-astro-cid-j6wvphp2>${l.image ? renderTemplate`<img${addAttribute(l.image, "src")} alt="" width="52" height="52" loading="lazy" decoding="async" data-astro-cid-j6wvphp2>` : renderTemplate`${renderComponent($$result, "Icon", $$Icon, {
		"name": "box",
		"size": 20,
		"data-astro-cid-j6wvphp2": true
	})}`}</span> <span class="it" data-astro-cid-j6wvphp2> <span data-astro-cid-j6wvphp2>${l.product_name}</span> <small data-astro-cid-j6wvphp2>Qty ${l.quantity}</small> </span> <span class="amt" data-astro-cid-j6wvphp2>${inr(l.line_total)}</span> </li>`) : renderTemplate`<li data-astro-cid-j6wvphp2> <span class="thumb" data-astro-cid-j6wvphp2>${renderComponent($$result, "Icon", $$Icon, {
		"name": "box",
		"size": 20,
		"data-astro-cid-j6wvphp2": true
	})}</span> <span class="it" data-astro-cid-j6wvphp2><span data-astro-cid-j6wvphp2>${order.product_name}</span></span> <span class="amt" data-astro-cid-j6wvphp2>${inr(order.total_amount)}</span> </li>`} </ul> <dl class="sum-total" data-astro-cid-j6wvphp2> ${order.coins_used > 0 && renderTemplate`<div data-astro-cid-j6wvphp2><dt data-astro-cid-j6wvphp2>${rules.name} used</dt><dd data-astro-cid-j6wvphp2>${num(order.coins_used)}</dd></div>`} <div data-astro-cid-j6wvphp2><dt data-astro-cid-j6wvphp2>Payment</dt><dd data-astro-cid-j6wvphp2>${paymentLabel(order)}</dd></div> <div class="grand" data-astro-cid-j6wvphp2><dt data-astro-cid-j6wvphp2>Order total</dt><dd data-astro-cid-j6wvphp2>${inr(order.total_amount)}</dd></div> </dl> <a class="sum-help"${addAttribute(helpUrl, "href")} target="_blank" rel="noopener" data-astro-cid-j6wvphp2>${renderComponent($$result, "Icon", $$Icon, {
		"name": "message",
		"size": 16,
		"data-astro-cid-j6wvphp2": true
	})} Need help with this order?</a> </aside> </div> </div> </section> ` })}${renderScript($$result, "C:/Programming section/virnobyte/src/pages/order-cancel.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Programming section/virnobyte/src/pages/order-cancel.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/order-cancel.astro";
var $$url = "/order-cancel.html";
//#endregion
//#region \0virtual:astro:page:src/pages/order-cancel@_@astro
var page = () => order_cancel_exports;
//#endregion
export { page };
