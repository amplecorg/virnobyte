import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { h as verifyAuthOtp, o as maskEmail, r as createSession, s as rateLimit, t as authenticate, u as sendAuthOtp } from "./auth_CT-1_pp_.mjs";
import { t as $$Auth } from "./Auth_rL8xzWRf.mjs";
import { t as $$Field } from "./Field_DozAohjX.mjs";
import { n as validateEmailSyntax } from "./validation_CHKrT4Px.mjs";
import { t as $$GoogleButton } from "./GoogleButton_9JfRAsyn.mjs";
//#region src/pages/account/login.astro
var login_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Login,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Login = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Login;
	const next = Astro.url.searchParams.get("next");
	const reset = Astro.url.searchParams.get("reset");
	const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
	let error = "";
	let infoMsg = "";
	let email = "";
	let otpStep = false;
	let otp = "";
	let otpChannel = "both";
	let sentTo = "";
	let devCode = void 0;
	if (Astro.request.method === "POST") {
		const form = await Astro.request.formData();
		const action = String(form.get("action") ?? "start");
		const rawCh = String(form.get("otpChannel") ?? "both");
		otpChannel = rawCh === "email" || rawCh === "sms" ? rawCh : "both";
		email = String(form.get("email") ?? "").trim().toLowerCase();
		if (action === "verify") {
			otpStep = true;
			sentTo = maskEmail(email);
			otp = String(form.get("otp") ?? "").trim();
			if (!rateLimit(`login-otp:${Astro.clientAddress}:${email.toLowerCase()}`, 10, 9e5)) error = "Too many OTP attempts. Wait 15 minutes and try again.";
			else {
				const check = verifyAuthOtp("login", email, otp);
				if (!check.ok || !check.payload?.userId) error = check.error || "Invalid or expired OTP.";
				else {
					const isSecure = Astro.url.protocol === "https:" || Astro.request.headers.get("x-forwarded-proto") === "https";
					createSession(Astro.cookies, check.payload.userId, isSecure);
					return Astro.redirect(safeNext ?? (check.payload.role === "admin" ? "/admin" : "/account"), 303);
				}
			}
		} else if (action === "resend") {
			otpStep = true;
			sentTo = maskEmail(email);
			const res = await sendAuthOtp({
				purpose: "login",
				email,
				channel: otpChannel,
				resend: true
			});
			if (!res.ok) error = res.error || "Could not resend OTP.";
			else {
				infoMsg = "A new 6-digit OTP has been sent.";
				sentTo = res.sentTo || sentTo;
				devCode = res.devCode;
			}
		} else {
			const password = String(form.get("password") ?? "");
			const emailCheck = validateEmailSyntax(email);
			if (!rateLimit(`login:${Astro.clientAddress}`, 10, 9e5)) error = "Too many sign-in attempts. Wait 15 minutes and try again.";
			else if (!emailCheck.ok) error = emailCheck.error;
			else {
				email = emailCheck.email;
				const user = authenticate(email, password);
				if (!user) error = "That email and password do not match an account.";
				else {
					const res = await sendAuthOtp({
						purpose: "login",
						email: user.email,
						name: user.name,
						phone: user.phone,
						channel: otpChannel,
						payload: {
							userId: user.id,
							role: user.role
						}
					});
					if (!res.ok) error = res.error || "Could not send login OTP. Please try again.";
					else {
						otpStep = true;
						sentTo = res.sentTo || maskEmail(user.email);
						devCode = res.devCode;
					}
				}
			}
		}
	}
	const isCheckout = safeNext && safeNext.startsWith("/checkout");
	const googleError = (Astro.url.searchParams.get("google_error") ?? "").slice(0, 200);
	return renderTemplate`${renderComponent($$result, "Auth", $$Auth, {
		"title": "Sign in | Virnobyte",
		"heading": isCheckout ? "Sign in to place your order" : "Sign in to your account",
		"lede": isCheckout ? "Please sign in to proceed to checkout and track your order." : "See your membership card, coin balance and service history."
	}, { "default": ($$result) => renderTemplate`${isCheckout && renderTemplate`${maybeRenderHead($$result)}<div style="background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; padding: 12px 14px; border-radius: 8px; margin-bottom: 16px; font-size: 0.9rem;">
🛒 <strong>Sign in required:</strong> Please sign in or create an account to complete your purchase.
</div>`}${reset === "1" && renderTemplate`<p class="alert alert--ok" role="status">
Your password has been reset successfully. Please sign in with your new password.
</p>`}${error && renderTemplate`<p class="alert alert--error" role="alert">${error}</p>`}${infoMsg && renderTemplate`<p class="alert alert--ok" role="status">${infoMsg}</p>`}${googleError && renderTemplate`<p class="alert alert--error" role="alert">${googleError}</p>`}${otpStep ? renderTemplate`<div> <p class="alert alert--ok" role="status">
We sent a 6-digit login OTP to <strong>${sentTo}</strong>. Enter it below to finish signing in.
</p> ${devCode && renderTemplate`<div class="alert" style="margin-top: 0.75rem; background: #e0f2fe; border-color: #7dd3fc; color: #0369a1;"> <strong>Testing on this computer only:</strong> your 6-digit OTP is <strong>${devCode}</strong>.
</div>`} <form method="post" novalidate style="margin-top: 1rem;"> <input type="hidden" name="action" value="verify"> <input type="hidden" name="email"${addAttribute(email, "value")}> ${renderComponent($$result, "Field", $$Field, {
		"label": "6-Digit Login OTP",
		"name": "otp",
		"type": "text",
		"required": true,
		"autocomplete": "one-time-code",
		"value": otp,
		"hint": "Valid for 10 minutes. Check your email inbox/spam or SMS."
	})} <button class="btn btn--block" type="submit">${isCheckout ? "Verify OTP & Continue to Checkout" : "Verify OTP & Sign in"}</button> </form> <form method="post" style="margin-top: 0.75rem;"> <input type="hidden" name="action" value="resend"> <input type="hidden" name="email"${addAttribute(email, "value")}> <div class="otp-channel" style="margin-bottom: 0.5rem;"> <span class="otp-channel-label">Resend OTP via</span> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")}> Gmail / Email</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")}> Both</label> </div> </div> <button class="btn btn--ghost btn--block" type="submit">Resend OTP</button> </form> <p class="small muted" style="margin-top: 1rem;"> <a${addAttribute(Astro.url.pathname + Astro.url.search, "href")}>Back to sign in</a> </p> </div>` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "GoogleButton", $$GoogleButton, { "next": safeNext })} <form method="post"> <input type="hidden" name="action" value="start"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Email (Gmail)",
		"name": "email",
		"type": "email",
		"required": true,
		"autocomplete": "email",
		"value": email
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Password",
		"name": "password",
		"type": "password",
		"required": true,
		"autocomplete": "current-password"
	})} <div class="otp-channel"> <span class="otp-channel-label">Send login OTP via</span> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")}> Gmail / Email</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")}> Both</label> </div> </div> <div style="display: flex; justify-content: flex-end; margin-top: -0.25rem; margin-bottom: 0.25rem;"> <a href="/account/forgot-password" class="small muted">Forgot password?</a> </div> <button class="btn btn--block" type="submit">${isCheckout ? "Send OTP & Continue" : "Send OTP & Sign in"}</button> </form> ` })}`}<p class="small muted">
New here? <a${addAttribute(`/account/register${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`, "href")}>Create an account</a>.
</p> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/account/login.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/account/login.astro";
var $$url = "/account/login.html";
//#endregion
//#region \0virtual:astro:page:src/pages/account/login@_@astro
var page = () => login_exports;
//#endregion
export { page };
