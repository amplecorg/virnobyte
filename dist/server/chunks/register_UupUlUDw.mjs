import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { d as hashPassword, i as get } from "./db_Dc1NU4Pr.mjs";
import { c as registerCustomerWithHash, h as verifyAuthOtp, o as maskEmail, r as createSession, s as rateLimit, u as sendAuthOtp } from "./auth_CT-1_pp_.mjs";
import { h as planById } from "./data_agWJeutG.mjs";
import { t as $$Auth } from "./Auth_rL8xzWRf.mjs";
import { t as $$Field } from "./Field_DozAohjX.mjs";
import { r as validateIndianPhone, t as validateEmailStrict } from "./validation_CHKrT4Px.mjs";
import { t as $$GoogleButton } from "./GoogleButton_9JfRAsyn.mjs";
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
	let otpChannel = "both";
	let sentTo = "";
	let devCode = void 0;
	let infoMsg = "";
	if (Astro.request.method === "POST") {
		const form = await Astro.request.formData();
		const action = String(form.get("action") ?? "start");
		const rawCh = String(form.get("otpChannel") ?? "both");
		otpChannel = rawCh === "email" || rawCh === "sms" ? rawCh : "both";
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
				infoMsg = "A new 6-digit OTP has been sent.";
				sentTo = res.sentTo || sentTo;
				devCode = res.devCode;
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
				}
			}
		}
	}
	return renderTemplate`${renderComponent($$result, "Auth", $$Auth, {
		"title": isCheckout ? "Create an account to order | Virnobyte" : "Create an account | Virnobyte",
		"heading": plan ? `Get the ${plan.name} card` : isCheckout ? "Create your account to order" : "Create your account",
		"lede": plan ? "Create an account, then pay online and your card is active straight away." : isCheckout ? "Create an account to complete your checkout and track doorstep delivery." : "Track your membership card, coins and service visits."
	}, { "default": ($$result) => renderTemplate`${isCheckout && renderTemplate`${maybeRenderHead($$result)}<div style="background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; padding: 12px 14px; border-radius: 8px; margin-bottom: 16px; font-size: 0.9rem;">
🛒 <strong>Fast Checkout:</strong> Create your account to place this order and track your delivery.
</div>`}${errors.form && renderTemplate`<p class="alert alert--error" role="alert">${errors.form}</p>`}${infoMsg && renderTemplate`<p class="alert alert--ok" role="status">${infoMsg}</p>`}${otpStep ? renderTemplate`<div> <p class="alert alert--ok" role="status">
We sent a 6-digit verification OTP to <strong>${sentTo}</strong>. Enter it below to complete your account registration.
</p> ${devCode && renderTemplate`<div class="alert" style="margin-top: 0.75rem; background: #e0f2fe; border-color: #7dd3fc; color: #0369a1;"> <strong>Testing on this computer only:</strong> your 6-digit OTP is <strong>${devCode}</strong>.
</div>`} <form method="post" novalidate style="margin-top: 1rem;"> <input type="hidden" name="action" value="verify"> <input type="hidden" name="email"${addAttribute(values.email, "value")}> ${renderComponent($$result, "Field", $$Field, {
		"label": "6-Digit Verification OTP",
		"name": "otp",
		"type": "text",
		"required": true,
		"autocomplete": "one-time-code",
		"value": otp,
		"error": errors.otp,
		"hint": "Valid for 10 minutes. Check your email inbox/spam or SMS."
	})} <button class="btn btn--block" type="submit">Verify OTP &amp; Create Account</button> </form> <form method="post" style="margin-top: 0.75rem;"> <input type="hidden" name="action" value="resend"> <input type="hidden" name="email"${addAttribute(values.email, "value")}> <div class="otp-channel" style="margin-bottom: 0.5rem;"> <span class="otp-channel-label">Resend OTP via</span> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")}> Gmail / Email</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")}> Both</label> </div> </div> <button class="btn btn--ghost btn--block" type="submit">Resend OTP</button> </form> <p class="small muted" style="margin-top: 1rem;"> <a${addAttribute(Astro.url.pathname + Astro.url.search, "href")}>Change registration details</a> </p> </div>` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "GoogleButton", $$GoogleButton, { "next": plan ? `/membership/checkout/${plan.id}` : safeNext })} <form method="post" novalidate> <input type="hidden" name="action" value="start"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Full name",
		"name": "name",
		"required": true,
		"autocomplete": "name",
		"value": values.name,
		"error": errors.name,
		"hint": "Your full name for delivery."
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Email (Gmail)",
		"name": "email",
		"type": "email",
		"required": true,
		"autocomplete": "email",
		"value": values.email,
		"error": errors.email
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Mobile number",
		"name": "phone",
		"type": "tel",
		"required": true,
		"autocomplete": "tel",
		"inputmode": "tel",
		"value": values.phone,
		"error": errors.phone,
		"hint": "10-digit Indian mobile number."
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Password",
		"name": "password",
		"type": "password",
		"required": true,
		"autocomplete": "new-password",
		"minlength": 8,
		"error": errors.password,
		"hint": "At least 8 characters."
	})} <div class="otp-channel"> <span class="otp-channel-label">Send verification OTP via</span> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")}> Gmail / Email</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")}> Both</label> </div> </div> <button class="btn btn--block" type="submit">${plan ? `Send OTP & continue` : isCheckout ? "Send OTP & Proceed to Checkout" : "Send OTP & Create account"}</button> </form> ` })}`}<p class="small muted">Already have an account? <a${addAttribute(`/account/login${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`, "href")}>Sign in</a>.</p> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/account/register.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/account/register.astro";
var $$url = "/account/register.html";
//#endregion
//#region \0virtual:astro:page:src/pages/account/register@_@astro
var page = () => register_exports;
//#endregion
export { page };
