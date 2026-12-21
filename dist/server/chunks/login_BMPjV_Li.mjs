import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { b as verifyAuthOtp, f as rateLimit, h as sendAuthOtp, i as createSession, l as maskEmail, o as isAdminRole, s as isSuperAdmin, t as authenticate } from "./auth_DY2v847u.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { t as $$OtpEntry } from "./OtpEntry_BP6HC6fz.mjs";
import { t as $$Auth } from "./Auth_DKJXvLc8.mjs";
import { n as validateEmailSyntax } from "./validation_CHKrT4Px.mjs";
import { t as $$GoogleButton } from "./GoogleButton_boa_aI0y.mjs";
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
	let otpChannel = "sms";
	let sentTo = "";
	let devCode = void 0;
	let resendIn = 0;
	if (Astro.request.method === "POST") {
		const form = await Astro.request.formData();
		const action = String(form.get("action") ?? "start");
		const rawCh = String(form.get("otpChannel") ?? "sms");
		otpChannel = rawCh === "email" || rawCh === "both" ? rawCh : "sms";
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
					return Astro.redirect(safeNext ?? (isAdminRole(check.payload.role) ? "/admin" : "/account"), 303);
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
				infoMsg = "A new 6-digit code has been sent.";
				sentTo = res.sentTo || sentTo;
				devCode = res.devCode;
				resendIn = 60;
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
				else if (isSuperAdmin(user.role)) {
					const isSecure = Astro.url.protocol === "https:" || Astro.request.headers.get("x-forwarded-proto") === "https";
					createSession(Astro.cookies, user.id, isSecure);
					return Astro.redirect(safeNext ?? "/admin", 303);
				} else {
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
						resendIn = 60;
					}
				}
			}
		}
	}
	const isCheckout = !!safeNext && safeNext.startsWith("/checkout");
	const googleError = (Astro.url.searchParams.get("google_error") ?? "").slice(0, 200);
	return renderTemplate`${renderComponent($$result, "Auth", $$Auth, {
		"title": "Sign in | Virnobyte",
		"heading": otpStep ? "Verify it's you" : isCheckout ? "Sign in to place your order" : "Welcome back",
		"lede": otpStep ? void 0 : isCheckout ? "Sign in to check out, track delivery and get your GST invoice." : "Sign in to see your orders, invoices and Virno Coins.",
		"tab": otpStep ? null : "signin",
		"next": safeNext,
		"checkout": isCheckout
	}, { "default": ($$result) => renderTemplate`${reset === "1" && renderTemplate`${maybeRenderHead($$result)}<p class="alert alert--ok" role="status">Your password has been reset. Sign in with your new password.</p>`}${error && !otpStep && renderTemplate`<p class="alert alert--error" role="alert">${error}</p>`}${infoMsg && renderTemplate`<p class="alert alert--ok" role="status">${infoMsg}</p>`}${googleError && renderTemplate`<p class="alert alert--error" role="alert">${googleError}</p>`}${otpStep ? renderTemplate`${renderComponent($$result, "OtpEntry", $$OtpEntry, {
		"sentTo": sentTo,
		"name": "otp",
		"title": "Enter your sign-in code",
		"hidden": {
			action: "verify",
			email
		},
		"value": otp,
		"error": error,
		"devCode": devCode,
		"submitLabel": isCheckout ? "Verify & continue to checkout" : "Verify & sign in",
		"resend": {
			action: "resend",
			email
		},
		"channel": otpChannel,
		"resendIn": resendIn,
		"changeHref": Astro.url.pathname + Astro.url.search,
		"changeLabel": "Use a different account"
	})}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "GoogleButton", $$GoogleButton, { "next": safeNext })} <form method="post"> <input type="hidden" name="action" value="start"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Email address",
		"name": "email",
		"type": "email",
		"required": true,
		"autocomplete": "email",
		"inputmode": "email",
		"placeholder": "you@gmail.com",
		"value": email
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Password",
		"name": "password",
		"type": "password",
		"required": true,
		"autocomplete": "current-password",
		"aside": {
			href: "/account/forgot-password",
			label: "Forgot password?"
		}
	})} <fieldset class="otp-channel"> <legend class="otp-channel-label">Get your sign-in code by</legend> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")}> Gmail</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")}> Both</label> </div> </fieldset> <button class="btn btn--block" type="submit">${isCheckout ? "Continue to checkout" : "Continue"} ${renderComponent($$result, "Icon", $$Icon, {
		"name": "arrow",
		"size": 18
	})}</button> </form> <p class="auth-switch">
New to Virnobyte? <a${addAttribute(`/account/register${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`, "href")}>Create an account</a> </p> ` })}`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/account/login.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/account/login.astro";
var $$url = "/account/login.html";
//#endregion
//#region \0virtual:astro:page:src/pages/account/login@_@astro
var page = () => login_exports;
//#endregion
export { page };
