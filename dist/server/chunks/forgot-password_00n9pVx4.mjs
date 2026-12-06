import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { p as sendAuthOtp, u as rateLimit, v as verifyAuthOtp } from "./auth_B06T4duf.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Vendor } from "./Vendor_Dk5V_ip5.mjs";
import { t as $$AuthShell } from "./AuthShell_tgZ_QS9J.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { t as $$OtpEntry } from "./OtpEntry_BP6HC6fz.mjs";
import { i as findVendorAccount, s as resetVendorPassword, v as vendorFromCookies, y as vendorResetToken } from "./vendor_B1PRzamD.mjs";
import { n as maskedContact, r as vendorOtpKey, t as SELLER_PERKS } from "./vendor-login_Dn6c7Sro.mjs";
//#region src/pages/vendor/forgot-password.astro
var forgot_password_exports = /* @__PURE__ */ __exportAll({
	default: () => $$ForgotPassword,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$ForgotPassword = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$ForgotPassword;
	if (vendorFromCookies(Astro.cookies)) return Astro.redirect("/vendor", 303);
	let step = "form";
	let error = "";
	let info = "";
	let identifier = "";
	let channel = "sms";
	let sentTo = "your registered email or mobile";
	let devCode;
	let resendIn = 0;
	let token = "";
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		const action = String(f.get("action") ?? "start");
		const rawCh = f.get("otpChannel");
		channel = rawCh === "email" || rawCh === "both" ? rawCh : "sms";
		identifier = String(f.get("identifier") ?? "").trim().slice(0, 160);
		if (!rateLimit(`vendor-reset:${Astro.clientAddress}`, 15, 9e5)) {
			error = "Too many attempts. Wait 15 minutes and try again.";
			step = action === "start" ? "form" : action === "set" ? "password" : "otp";
			token = String(f.get("token") ?? "");
		} else if (action === "set") {
			step = "password";
			token = String(f.get("token") ?? "");
			const r = resetVendorPassword(token, String(f.get("password") ?? ""), String(f.get("password2") ?? ""));
			if (r.ok) return Astro.redirect("/vendor/login?reset=1", 303);
			error = r.error;
			if (r.expired) step = "form";
		} else if (action === "verify") {
			step = "otp";
			const v = findVendorAccount(identifier);
			if (v) sentTo = maskedContact(v, channel);
			const check = v ? verifyAuthOtp("vendor_reset", vendorOtpKey(v.id), String(f.get("otp") ?? "")) : null;
			if (v && check?.ok && check.payload?.vendorId === v.id) {
				step = "password";
				token = vendorResetToken(v.id);
			} else error = check?.error || "Invalid or expired code.";
		} else if (action === "resend") {
			step = "otp";
			const v = findVendorAccount(identifier);
			if (v) {
				sentTo = maskedContact(v, channel);
				const r = await sendAuthOtp({
					purpose: "vendor_reset",
					key: vendorOtpKey(v.id),
					email: v.email,
					phone: v.phone,
					name: v.name,
					channel,
					resend: true
				});
				if (r.ok) {
					info = "A new 6-digit code has been sent.";
					sentTo = r.sentTo || sentTo;
					devCode = r.devCode;
					resendIn = 60;
				} else error = r.error || "Could not send a new code.";
			} else {
				info = "If the details match a seller account, a new code is on its way.";
				resendIn = 60;
			}
		} else if (!identifier) error = "Enter your Vendor ID, email or mobile number.";
		else {
			const v = findVendorAccount(identifier);
			if (v) {
				const r = await sendAuthOtp({
					purpose: "vendor_reset",
					key: vendorOtpKey(v.id),
					email: v.email,
					phone: v.phone,
					name: v.name,
					channel,
					payload: { vendorId: v.id }
				});
				if (r.ok) {
					step = "otp";
					sentTo = r.sentTo || maskedContact(v, channel);
					devCode = r.devCode;
					resendIn = 60;
				} else error = r.error || "Could not send the code. Please try again.";
			} else {
				step = "otp";
				resendIn = 60;
			}
		}
	}
	Astro.response.headers.set("X-Robots-Tag", "noindex, nofollow");
	Astro.response.headers.set("Cache-Control", "private, no-store");
	const HEAD = {
		form: ["Reset your password", "We will send a 6-digit code to the email or mobile on your seller account."],
		otp: ["Check your phone or inbox", void 0],
		password: ["Choose a new password", "Use at least 8 characters. You will sign in with it next time."]
	};
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": "Reset password",
		"isLoginPage": true,
		"publicAction": {
			href: "/vendor/login",
			label: "Sign in"
		}
	}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "AuthShell", $$AuthShell, {
		"kicker": "Seller Hub",
		"brandHeading": "Get back to your orders in a minute.",
		"perks": SELLER_PERKS,
		"brandFoot": "Approved sellers only · Secure sign in",
		"heading": HEAD[step][0],
		"lede": HEAD[step][1]
	}, { "default": ($$result) => renderTemplate`${info && renderTemplate`${maybeRenderHead($$result)}<p class="alert alert--ok" role="status">${info}</p>`}${step === "otp" ? renderTemplate`${renderComponent($$result, "OtpEntry", $$OtpEntry, {
		"title": "Enter the reset code",
		"sentTo": sentTo,
		"name": "otp",
		"submitLabel": "Verify code",
		"hidden": {
			action: "verify",
			identifier,
			otpChannel: channel
		},
		"resend": {
			action: "resend",
			identifier
		},
		"channel": channel,
		"resendIn": resendIn,
		"error": error,
		"devCode": devCode,
		"changeHref": "/vendor/forgot-password",
		"changeLabel": "Use different details"
	})}` : step === "password" ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${error && renderTemplate`<p class="alert alert--error" role="alert">${error}</p>`} <form method="post"> <input type="hidden" name="action" value="set"> <input type="hidden" name="token"${addAttribute(token, "value")}> ${renderComponent($$result, "Field", $$Field, {
		"label": "New password",
		"name": "password",
		"type": "password",
		"required": true,
		"minlength": 8,
		"autocomplete": "new-password",
		"hint": "At least 8 characters."
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Confirm new password",
		"name": "password2",
		"type": "password",
		"required": true,
		"minlength": 8,
		"autocomplete": "new-password"
	})} <button class="btn btn--block sh-primary" type="submit">Save password</button> </form> ` })}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${error && renderTemplate`<p class="alert alert--error" role="alert">${error}</p>`} <form method="post"> <input type="hidden" name="action" value="start"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Vendor ID, email or mobile",
		"name": "identifier",
		"required": true,
		"autocomplete": "username",
		"value": identifier,
		"placeholder": "e.g. mystore01 or you@gmail.com"
	})} <fieldset class="otp-channel"> <legend class="otp-channel-label">Send the code by</legend> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(channel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(channel === "email", "checked")}> Gmail</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(channel === "both", "checked")}> Both</label> </div> </fieldset> <button class="btn btn--block sh-primary" type="submit">Send reset code ${renderComponent($$result, "Icon", $$Icon, {
		"name": "arrow",
		"size": 18
	})}</button> </form> <p class="auth-switch">Remembered it? <a href="/vendor/login">Back to sign in</a></p> ` })}`}` })} ` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/forgot-password.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/forgot-password.astro";
var $$url = "/vendor/forgot-password.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/forgot-password@_@astro
var page = () => forgot_password_exports;
//#endregion
export { page };
