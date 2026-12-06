import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { a as issueResetTokenFromOtp, f as siteOrigin, n as createPasswordReset, s as rateLimit } from "./auth_DPGY4T2H.mjs";
import { t as $$Auth } from "./Auth_CCjYjvJE.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { t as $$OtpEntry } from "./OtpEntry_Br_ZgV8V.mjs";
import { n as validateEmailSyntax } from "./validation_CHKrT4Px.mjs";
//#region src/pages/account/forgot-password.astro
var forgot_password_exports = /* @__PURE__ */ __exportAll({
	default: () => $$ForgotPassword,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$ForgotPassword = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$ForgotPassword;
	if (Astro.locals.user) return Astro.redirect("/account");
	let error = "";
	let email = "";
	let otp = "";
	let otpChannel = "sms";
	let submitted = false;
	let devUrl = void 0;
	let devCode = void 0;
	if (Astro.request.method === "POST") {
		const form = await Astro.request.formData();
		const action = String(form.get("action") ?? "send");
		const rawCh = String(form.get("otpChannel") ?? "sms");
		otpChannel = rawCh === "email" || rawCh === "both" ? rawCh : "sms";
		if (form.get("website")) submitted = true;
		else if (action === "verify-otp") {
			email = String(form.get("email") ?? "").trim();
			otp = String(form.get("otp") ?? "").trim();
			if (!rateLimit(`forgot-otp:${Astro.clientAddress}:${email.toLowerCase()}`, 10, 9e5)) {
				error = "Too many attempts. Please wait 15 minutes before trying again.";
				submitted = true;
			} else {
				const check = issueResetTokenFromOtp(email, otp);
				if (check.ok && check.token) return Astro.redirect(`/account/reset-password?token=${encodeURIComponent(check.token)}`, 303);
				error = check.error || "Invalid or expired OTP.";
				submitted = true;
			}
		} else {
			email = String(form.get("email") ?? "").trim().toLowerCase();
			const emailCheck = validateEmailSyntax(email);
			if (!rateLimit(`forgot-pw:${Astro.clientAddress}`, 5, 9e5)) error = "Too many requests. Please wait 15 minutes before trying again.";
			else if (!emailCheck.ok) error = emailCheck.error;
			else {
				email = emailCheck.email;
				const res = await createPasswordReset(email, siteOrigin(Astro), otpChannel);
				if (!res.success && res.error) error = res.error;
				else {
					submitted = true;
					devUrl = res.devUrl;
					devCode = res.devCode;
				}
			}
		}
	}
	return renderTemplate`${renderComponent($$result, "Auth", $$Auth, {
		"title": "Forgot Password | Virnobyte",
		"heading": submitted ? "Check your messages" : "Reset your password",
		"lede": submitted ? "If an account exists for that email, we have sent a reset link and a 6-digit code." : "Enter your account email. We will send a reset link and a 6-digit code."
	}, { "default": ($$result) => renderTemplate`${submitted ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${devUrl && renderTemplate`${maybeRenderHead($$result)}<div class="alert" style="word-break: break-all; background: #e0f2fe; border-color: #7dd3fc; color: #0369a1;"> <strong>Testing on this computer only:</strong> email is not set up (Admin → Settings → Email), so here is the link that would have been emailed. The live site never shows this.
<div style="margin-top: 0.5rem;"> <a${addAttribute(devUrl, "href")} style="text-decoration: underline; font-weight: 600;">${devUrl}</a> </div> </div>`} ${renderComponent($$result, "OtpEntry", $$OtpEntry, {
		"sentTo": "your registered email or mobile",
		"name": "otp",
		"title": "Enter your reset code",
		"hidden": {
			action: "verify-otp",
			email
		},
		"value": otp,
		"error": error,
		"devCode": devCode,
		"submitLabel": "Verify & set a new password",
		"changeHref": "/account/forgot-password",
		"changeLabel": "Use a different email"
	})} <p class="auth-switch">Or open the reset link in the email. <a href="/account/login">Back to sign in</a></p> ` })}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${error && renderTemplate`<p class="alert alert--error" role="alert">${error}</p>`} <form method="post" novalidate> <input type="hidden" name="action" value="send"> <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Email address",
		"name": "email",
		"type": "email",
		"required": true,
		"autocomplete": "email",
		"inputmode": "email",
		"placeholder": "you@gmail.com",
		"value": email
	})} <fieldset class="otp-channel"> <legend class="otp-channel-label">Get your reset code by</legend> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")}> Gmail</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")}> Both</label> </div> </fieldset> <button class="btn btn--block" type="submit">Send reset code</button> </form> <p class="auth-switch">Remembered it? <a href="/account/login">Sign in</a></p> ` })}`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/account/forgot-password.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/account/forgot-password.astro";
var $$url = "/account/forgot-password.html";
//#endregion
//#region \0virtual:astro:page:src/pages/account/forgot-password@_@astro
var page = () => forgot_password_exports;
//#endregion
export { page };
