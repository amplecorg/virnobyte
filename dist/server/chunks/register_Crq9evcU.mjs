import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { d as hashPassword, i as get } from "./db_CXACokwW.mjs";
import { c as registerCustomerWithHash, h as verifyAuthOtp, o as maskEmail, r as createSession, s as rateLimit, u as sendAuthOtp } from "./auth_DPGY4T2H.mjs";
import { h as planById } from "./data_ZIlkzxC-.mjs";
import { t as $$Icon } from "./Icon_CuVhvXc3.mjs";
import { t as $$Auth } from "./Auth_CCjYjvJE.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { t as $$OtpEntry } from "./OtpEntry_Br_ZgV8V.mjs";
import { r as validateIndianPhone, t as validateEmailStrict } from "./validation_CHKrT4Px.mjs";
import { t as $$GoogleButton } from "./GoogleButton_D0WZG_XF.mjs";
//#region src/pages/account/register.astro
var register_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Register,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Register = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Register;
	const next = Astro.url.searchParams.get("next");
	const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
	const isCheckout = safeNext && safeNext.startsWith("/checkout");
	const planId = Number(Astro.url.searchParams.get("plan")) || null;
	const plan = planId ? planById(planId) : void 0;
	const errors = {};
	const values = {
		name: "",
		email: "",
		phone: ""
	};
	let otpStep = false;
	let otp = "";
	let otpChannel = "sms";
	let sentTo = "";
	let devCode = void 0;
	let infoMsg = "";
	let resendIn = 0;
	if (Astro.request.method === "POST") {
		const form = await Astro.request.formData();
		const action = String(form.get("action") ?? "start");
		const rawCh = String(form.get("otpChannel") ?? "sms");
		otpChannel = rawCh === "email" || rawCh === "both" ? rawCh : "sms";
		values.email = String(form.get("email") ?? "").trim().toLowerCase();
		if (action === "verify") {
			otpStep = true;
			sentTo = maskEmail(values.email);
			otp = String(form.get("otp") ?? "").trim();
			if (!rateLimit(`reg-otp:${Astro.clientAddress}:${values.email.toLowerCase()}`, 10, 9e5)) errors.form = "Too many OTP attempts. Please wait 15 minutes.";
			else {
				const check = verifyAuthOtp("register", values.email, otp);
				if (!check.ok || !check.payload?.passwordHash) errors.otp = check.error || "Invalid or expired OTP.";
				else if (get("SELECT 1 FROM users WHERE email = ?", check.payload.email)) {
					errors.form = "An account with this email already exists. Please sign in.";
					otpStep = false;
				} else {
					const id = registerCustomerWithHash({
						name: check.payload.name,
						email: check.payload.email,
						phone: check.payload.phone,
						passwordHash: check.payload.passwordHash
					});
					const isSecure = Astro.url.protocol === "https:" || Astro.request.headers.get("x-forwarded-proto") === "https";
					createSession(Astro.cookies, id, isSecure);
					if (plan && plan.active) return Astro.redirect(`/membership/checkout/${plan.id}`, 303);
					return Astro.redirect(safeNext ?? "/account", 303);
				}
			}
		} else if (action === "resend") {
			otpStep = true;
			sentTo = maskEmail(values.email);
			const res = await sendAuthOtp({
				purpose: "register",
				email: values.email,
				channel: otpChannel,
				resend: true
			});
			if (!res.ok) errors.form = res.error || "Could not resend OTP.";
			else {
				infoMsg = "A new 6-digit code has been sent.";
				sentTo = res.sentTo || sentTo;
				devCode = res.devCode;
				resendIn = 60;
			}
		} else {
			values.name = String(form.get("name") ?? "").trim();
			values.phone = String(form.get("phone") ?? "").trim();
			const password = String(form.get("password") ?? "");
			if (!values.name || values.name.length < 2) errors.name = "Enter your full name (at least 2 characters).";
			const emailCheck = await validateEmailStrict(values.email, true);
			if (!emailCheck.ok) errors.email = emailCheck.error;
			else {
				values.email = emailCheck.email;
				if (get("SELECT 1 FROM users WHERE email = ?", values.email)) errors.email = "An account with this email already exists. Sign in instead.";
			}
			const phoneCheck = validateIndianPhone(values.phone);
			if (!phoneCheck.ok) errors.phone = phoneCheck.error;
			else {
				values.phone = phoneCheck.phone;
				if (get("SELECT 1 FROM users WHERE phone = ?", values.phone)) errors.phone = "An account with this mobile number already exists. Sign in instead.";
			}
			if (password.length < 8) errors.password = "Use at least 8 characters.";
			if (!rateLimit(`reg:${Astro.clientAddress}`, 5, 36e5)) errors.form = "Too many accounts created from this connection. Please call us.";
			if (!Object.keys(errors).length) {
				const res = await sendAuthOtp({
					purpose: "register",
					email: values.email,
					name: values.name,
					phone: values.phone,
					channel: otpChannel,
					payload: {
						name: values.name,
						email: values.email,
						phone: values.phone,
						passwordHash: hashPassword(password)
					}
				});
				if (!res.ok) errors.form = res.error || "Could not send verification OTP. Please try again.";
				else {
					otpStep = true;
					sentTo = res.sentTo || maskEmail(values.email);
					devCode = res.devCode;
					resendIn = 60;
				}
			}
		}
	}
	return renderTemplate`${renderComponent($$result, "Auth", $$Auth, {
		"title": isCheckout ? "Create an account to order | Virnobyte" : "Create an account | Virnobyte",
		"heading": otpStep ? "Verify your account" : plan ? `Get the ${plan.name} card` : isCheckout ? "Create your account to order" : "Create your account",
		"lede": otpStep ? void 0 : plan ? "Create an account, then pay online and your card is active straight away." : isCheckout ? "It takes a minute. Then pay and track your delivery here." : "Track orders, download GST invoices and collect Virno Coins.",
		"tab": otpStep ? null : "signup",
		"next": safeNext,
		"checkout": !!isCheckout
	}, { "default": ($$result) => renderTemplate`${errors.form && renderTemplate`${maybeRenderHead($$result)}<p class="alert alert--error" role="alert">${errors.form}</p>`}${infoMsg && renderTemplate`<p class="alert alert--ok" role="status">${infoMsg}</p>`}${otpStep ? renderTemplate`${renderComponent($$result, "OtpEntry", $$OtpEntry, {
		"sentTo": sentTo,
		"name": "otp",
		"title": "Enter your verification code",
		"hidden": {
			action: "verify",
			email: values.email
		},
		"value": otp,
		"error": errors.otp,
		"devCode": devCode,
		"submitLabel": "Verify & create account",
		"resend": {
			action: "resend",
			email: values.email
		},
		"channel": otpChannel,
		"resendIn": resendIn,
		"changeHref": Astro.url.pathname + Astro.url.search,
		"changeLabel": "Edit details"
	})}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${plan && renderTemplate`<p class="auth-note">${renderComponent($$result, "Icon", $$Icon, {
		"name": "coin",
		"size": 18
	})} <span>You are joining <strong>${plan.name}</strong>. After this step you pay online and the card is active straight away.</span></p>`} ${renderComponent($$result, "GoogleButton", $$GoogleButton, { "next": plan ? `/membership/checkout/${plan.id}` : safeNext })} <form method="post" novalidate> <input type="hidden" name="action" value="start"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Full name",
		"name": "name",
		"required": true,
		"autocomplete": "name",
		"placeholder": "As on your ID, for delivery",
		"value": values.name,
		"error": errors.name
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Mobile number",
		"name": "phone",
		"type": "tel",
		"required": true,
		"autocomplete": "tel-national",
		"inputmode": "numeric",
		"prefix": "+91",
		"placeholder": "10-digit mobile number",
		"value": values.phone,
		"error": errors.phone
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Email address",
		"name": "email",
		"type": "email",
		"required": true,
		"autocomplete": "email",
		"inputmode": "email",
		"placeholder": "you@gmail.com",
		"value": values.email,
		"error": errors.email,
		"hint": "Order updates and GST invoices are sent here."
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Create password",
		"name": "password",
		"type": "password",
		"required": true,
		"autocomplete": "new-password",
		"minlength": 8,
		"error": errors.password,
		"hint": "At least 8 characters."
	})} <fieldset class="otp-channel"> <legend class="otp-channel-label">Get your verification code by</legend> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")}> Gmail</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")}> Both</label> </div> </fieldset> <button class="btn btn--block" type="submit">${plan ? "Continue to payment" : isCheckout ? "Create account & continue" : "Create account"} ${renderComponent($$result, "Icon", $$Icon, {
		"name": "arrow",
		"size": 18
	})}</button> <p class="auth-legal">
By creating an account you agree to our <a href="/terms-and-conditions">Terms</a> and <a href="/privacy-policy">Privacy Policy</a>.
</p> </form> <p class="auth-switch">
Already have an account? <a${addAttribute(`/account/login${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`, "href")}>Sign in</a> </p> ` })}`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/account/register.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/account/register.astro";
var $$url = "/account/register.html";
//#endregion
//#region \0virtual:astro:page:src/pages/account/register@_@astro
var page = () => register_exports;
//#endregion
export { page };
