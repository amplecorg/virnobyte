import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { a as issueResetTokenFromOtp, f as siteOrigin, n as createPasswordReset, s as rateLimit } from "./auth_CT-1_pp_.mjs";
import { t as $$Auth } from "./Auth_rL8xzWRf.mjs";
import { t as $$Field } from "./Field_DozAohjX.mjs";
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
	let otpChannel = "both";
	let submitted = false;
	let devUrl = void 0;
	let devCode = void 0;
	if (Astro.request.method === "POST") {
		const form = await Astro.request.formData();
		const action = String(form.get("action") ?? "send");
		const rawCh = String(form.get("otpChannel") ?? "both");
		otpChannel = rawCh === "email" || rawCh === "sms" ? rawCh : "both";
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
		"heading": "Reset your password",
		"lede": "Enter the email address associated with your account and we will send you a link to reset your password."
	}, { "default": ($$result) => renderTemplate`${submitted ? renderTemplate`${maybeRenderHead($$result)}<div> <p class="alert alert--ok" role="status">
If an account with that email exists, we have sent a password reset link and a 6-digit OTP. Please check your inbox and spam folder.
</p> ${error && renderTemplate`<p class="alert alert--error" role="alert" style="margin-top: 0.75rem;">${error}</p>`} ${devCode && renderTemplate`<div class="alert" style="margin-top: 1rem; background: #e0f2fe; border-color: #7dd3fc; color: #0369a1;"> <strong>Testing on this computer only:</strong> your 6-digit reset OTP is <strong>${devCode}</strong>.
</div>`} ${devUrl && renderTemplate`<div class="alert" style="margin-top: 1rem; word-break: break-all; background: #e0f2fe; border-color: #7dd3fc; color: #0369a1;"> <strong>Testing on this computer only:</strong> email is not set up (Admin → Settings → Email), so here is the link that would have been emailed. The live site never shows this.
<div style="margin-top: 0.5rem;"> <a${addAttribute(devUrl, "href")} style="text-decoration: underline; font-weight: 600;">${devUrl}</a> </div> </div>`} <form method="post" novalidate style="margin-top: 1rem;"> <input type="hidden" name="action" value="verify-otp"> <input type="hidden" name="email"${addAttribute(email, "value")}> ${renderComponent($$result, "Field", $$Field, {
		"label": "6-Digit Reset OTP",
		"name": "otp",
		"type": "text",
		"required": true,
		"autocomplete": "one-time-code",
		"value": otp,
		"hint": "Enter the 6-digit OTP from your email/SMS, or click the reset link in the email."
	})} <button class="btn btn--block" type="submit">Verify OTP &amp; Reset Password</button> </form> <p class="small muted" style="margin-top: 1.5rem;"> <a href="/account/login" class="back-btn">Back to sign in</a> </p> </div>` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${error && renderTemplate`<p class="alert alert--error" role="alert">${error}</p>`} <form method="post" novalidate> <input type="hidden" name="action" value="send"> <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Email address (Gmail)",
		"name": "email",
		"type": "email",
		"required": true,
		"autocomplete": "email",
		"value": email,
		"hint": "We will send a secure reset link and 6-digit OTP."
	})} <div class="otp-channel"> <span class="otp-channel-label">Send reset OTP via</span> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")}> Gmail / Email</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")}> Both</label> </div> </div> <button class="btn btn--block" type="submit">Send reset link &amp; OTP</button> </form> <p class="small muted">
Remember your password? <a href="/account/login">Sign in</a>.
</p> ` })}`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/account/forgot-password.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/account/forgot-password.astro";
var $$url = "/account/forgot-password.html";
//#endregion
//#region \0virtual:astro:page:src/pages/account/forgot-password@_@astro
var page = () => forgot_password_exports;
//#endregion
export { page };
