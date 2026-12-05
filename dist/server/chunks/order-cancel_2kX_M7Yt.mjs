import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { i as get } from "./db_Dc1NU4Pr.mjs";
import { s as rateLimit } from "./auth_CT-1_pp_.mjs";
import { a as inr, r as formatDate } from "./format_6aaLy6w7.mjs";
import { o as isOrderCancellable } from "./orders_ClfvUJg4.mjs";
import { t as $$Base } from "./Base_CG7Gbawt.mjs";
import { i as verifyCancelOtp, n as sendCancelOtp, t as maskEmail } from "./otp_KG5LqjsB.mjs";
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
	let order = get("SELECT o.*, u.email AS account_email FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE o.order_id = ?", ref);
	if (!order || order.user_id !== user.id && user.role !== "admin") return Astro.redirect("/account", 302);
	let error = "";
	let info = "";
	let devCode = "";
	let otpStep = false;
	let otpChannel = "both";
	let reason = "";
	let sentTo = maskEmail(String(order.customer_email || order.account_email || ""));
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		const action = String(f.get("_action") ?? "send");
		const rawCh = String(f.get("otpChannel") ?? "both");
		otpChannel = rawCh === "email" || rawCh === "sms" ? rawCh : "both";
		reason = String(f.get("reason") ?? "").trim().slice(0, 200);
		if (!rateLimit(`cancel-otp:${Astro.clientAddress}:${ref}`, 20, 9e5)) {
			error = "Too many attempts. Please wait a few minutes.";
			otpStep = action !== "send";
		} else if (action === "send") {
			const r = await sendCancelOtp(ref, false, otpChannel);
			if (r.ok) {
				otpStep = true;
				sentTo = r.sentTo || sentTo;
				devCode = r.devCode ?? "";
				info = `We sent a 6-digit cancellation OTP to ${sentTo}.`;
			} else error = r.error ?? "Could not send cancellation OTP.";
		} else if (action === "resend") {
			otpStep = true;
			const r = await sendCancelOtp(ref, true, otpChannel);
			if (r.ok) {
				sentTo = r.sentTo || sentTo;
				devCode = r.devCode ?? "";
				info = `A new 6-digit OTP was sent to ${sentTo}.`;
			} else error = r.error ?? "Could not resend OTP.";
		} else if (action === "verify") {
			otpStep = true;
			const r = verifyCancelOtp(ref, String(f.get("code") ?? ""), reason);
			if (r.ok) {
				order = get("SELECT o.*, u.email AS account_email FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE o.order_id = ?", ref);
				otpStep = false;
				info = "Your order has been cancelled. Any held stock has been released and any redeemed coins have been refunded.";
			} else error = r.error;
		}
	}
	const cancellable = isOrderCancellable(order.order_status);
	return renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": `Cancel order ${order.order_id} | Virnobyte`,
		"description": "Verify OTP to cancel your Virnobyte order.",
		"canonical": "/order-cancel",
		"noindex": true,
		"data-astro-cid-j6wvphp2": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<section class="section" data-astro-cid-j6wvphp2> <div class="wrap oc-wrap" data-astro-cid-j6wvphp2> <div class="ov-card" data-astro-cid-j6wvphp2> <div class="ov-head" data-astro-cid-j6wvphp2> <span class="ov-badge" data-astro-cid-j6wvphp2>Order ${order.order_id}</span> <h1 data-astro-cid-j6wvphp2>${order.order_status === "CANCELLED" ? "Order cancelled" : "Cancel your order"}</h1> </div> <div class="ov-summary" data-astro-cid-j6wvphp2> <div class="ov-row" data-astro-cid-j6wvphp2> <span class="muted" data-astro-cid-j6wvphp2>Items</span> <strong data-astro-cid-j6wvphp2>${order.product_name}</strong> </div> <div class="ov-row" data-astro-cid-j6wvphp2> <span class="muted" data-astro-cid-j6wvphp2>Order date</span> <span data-astro-cid-j6wvphp2>${formatDate(order.created_at)}</span> </div> <div class="ov-row" data-astro-cid-j6wvphp2> <span class="muted" data-astro-cid-j6wvphp2>Total amount</span> <strong data-astro-cid-j6wvphp2>${inr(order.total_amount)}</strong> </div> <div class="ov-row" data-astro-cid-j6wvphp2> <span class="muted" data-astro-cid-j6wvphp2>Status</span> <span${addAttribute(`ov-status ov-status--${String(order.order_status || "").toLowerCase()}`, "class")} data-astro-cid-j6wvphp2> ${order.order_status === "CANCELLED" ? "Cancelled" : order.order_status} </span> </div> </div> ${error && renderTemplate`<p class="alert alert--error" role="alert" data-astro-cid-j6wvphp2>${error}</p>`} ${info && renderTemplate`<p class="alert alert--ok" role="status" data-astro-cid-j6wvphp2>${info}</p>`} ${devCode && renderTemplate`<div class="alert ov-dev" data-astro-cid-j6wvphp2> <strong data-astro-cid-j6wvphp2>Testing on this computer only:</strong> your 6-digit cancellation OTP is <b data-astro-cid-j6wvphp2>${devCode}</b>.
</div>`} ${order.order_status === "CANCELLED" ? renderTemplate`<div class="ov-actions" data-astro-cid-j6wvphp2> <a class="btn btn--block" href="/account" data-astro-cid-j6wvphp2>Back to my orders</a> </div>` : !cancellable ? renderTemplate`<div class="ov-actions" data-astro-cid-j6wvphp2> <p class="muted" data-astro-cid-j6wvphp2>This order is already <strong data-astro-cid-j6wvphp2>${order.order_status}</strong> and cannot be cancelled online. Please contact our support team for help.</p> <a class="btn btn--ghost btn--block" href="/account" data-astro-cid-j6wvphp2>Back to my orders</a> </div>` : otpStep ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <p class="ov-desc" data-astro-cid-j6wvphp2>
Enter the 6-digit OTP sent to <b data-astro-cid-j6wvphp2>${sentTo}</b> to confirm cancellation. Valid for ${10} minutes.
</p> <form method="post" class="ov-form" data-astro-cid-j6wvphp2> <input type="hidden" name="_action" value="verify" data-astro-cid-j6wvphp2> <input type="hidden" name="reason"${addAttribute(reason, "value")} data-astro-cid-j6wvphp2> <label for="cancel-otp" class="ov-label" data-astro-cid-j6wvphp2>6-Digit Cancellation OTP</label> <input id="cancel-otp" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="000000" autofocus data-astro-cid-j6wvphp2> <button class="btn btn--danger btn--block" type="submit" data-astro-cid-j6wvphp2>Verify OTP &amp; Cancel Order</button> </form> <form method="post" class="ov-resend" data-astro-cid-j6wvphp2> <input type="hidden" name="_action" value="resend" data-astro-cid-j6wvphp2> <input type="hidden" name="reason"${addAttribute(reason, "value")} data-astro-cid-j6wvphp2> <input type="hidden" name="otpChannel"${addAttribute(otpChannel, "value")} data-astro-cid-j6wvphp2> <span class="small muted" data-astro-cid-j6wvphp2>Didn't receive the OTP?</span> <button class="ov-link-btn" type="submit" data-astro-cid-j6wvphp2>Send a new code</button> </form> <a class="btn btn--ghost btn--block" href="/account" data-astro-cid-j6wvphp2>Keep order &amp; go back</a> ` })}` : renderTemplate`<form method="post" class="ov-form" data-astro-cid-j6wvphp2> <input type="hidden" name="_action" value="send" data-astro-cid-j6wvphp2> <p class="ov-desc" data-astro-cid-j6wvphp2>
For your security, we will send a 6-digit OTP before cancelling this order. Choose where to receive the OTP:
</p> <div class="ov-channel-grid" data-astro-cid-j6wvphp2> <label class="ov-choice" data-astro-cid-j6wvphp2><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")} data-astro-cid-j6wvphp2> Gmail / Email</label> <label class="ov-choice" data-astro-cid-j6wvphp2><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")} data-astro-cid-j6wvphp2> SMS</label> <label class="ov-choice" data-astro-cid-j6wvphp2><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")} data-astro-cid-j6wvphp2> Both</label> </div> <label for="cancel-reason" class="ov-label" data-astro-cid-j6wvphp2>Reason for cancellation (optional)</label> <select id="cancel-reason" name="reason" class="ov-select" data-astro-cid-j6wvphp2> <option value="" data-astro-cid-j6wvphp2>Select a reason (optional)</option> <option value="Ordered by mistake" data-astro-cid-j6wvphp2>Ordered by mistake</option> <option value="Found a better price or changed mind" data-astro-cid-j6wvphp2>Found a better price or changed mind</option> <option value="Delivery taking too long" data-astro-cid-j6wvphp2>Delivery taking too long</option> <option value="Need to change delivery address or items" data-astro-cid-j6wvphp2>Need to change delivery address or items</option> </select> <button class="btn btn--danger btn--block" type="submit" data-astro-cid-j6wvphp2>Send Cancellation OTP</button> <a class="btn btn--ghost btn--block" href="/account" data-astro-cid-j6wvphp2>Keep order &amp; go back</a> </form>`} </div> </div> </section> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/order-cancel.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/order-cancel.astro";
var $$url = "/order-cancel.html";
//#endregion
//#region \0virtual:astro:page:src/pages/order-cancel@_@astro
var page = () => order_cancel_exports;
//#endregion
export { page };
