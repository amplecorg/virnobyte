import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { b as verifyAuthOtp, f as rateLimit, h as sendAuthOtp, i as createSession, l as maskEmail, o as isAdminRole, s as isSuperAdmin, t as authenticate } from "./auth_DY2v847u.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { t as $$Auth } from "./Auth_DKJXvLc8.mjs";
//#region src/pages/admin/login.astro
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
	const safeNext = next && next.startsWith("/admin") ? next : "/admin";
	let error = "";
	let infoMsg = "";
	let email = "";
	let otpStep = false;
	let otp = "";
	let otpChannel = "sms";
	let sentTo = "";
	let devCode = void 0;
	if (isAdminRole(Astro.locals.user?.role)) return Astro.redirect(safeNext);
	if (Astro.request.method === "POST") {
		const form = await Astro.request.formData();
		const action = String(form.get("action") ?? "start");
		const rawCh = String(form.get("otpChannel") ?? "sms");
		otpChannel = rawCh === "email" || rawCh === "both" ? rawCh : "sms";
		email = String(form.get("email") ?? "").trim();
		if (action === "verify") {
			otpStep = true;
			sentTo = maskEmail(email);
			otp = String(form.get("otp") ?? "").trim();
			if (!rateLimit(`admin-otp:${Astro.clientAddress}:${email.toLowerCase()}`, 10, 9e5)) error = "Too many attempts. Wait 15 minutes and try again.";
			else {
				const check = verifyAuthOtp("login", email, otp);
				if (!check.ok || !check.payload?.userId || !isAdminRole(check.payload.role)) error = check.error || "Invalid or expired OTP.";
				else {
					const isSecure = Astro.url.protocol === "https:" || Astro.request.headers.get("x-forwarded-proto") === "https";
					createSession(Astro.cookies, check.payload.userId, isSecure);
					return Astro.redirect(safeNext, 303);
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
		} else if (!rateLimit(`admin-login:${Astro.clientAddress}`, 8, 9e5)) error = "Too many attempts. Wait 15 minutes and try again.";
		else {
			const user = authenticate(email, String(form.get("password") ?? ""));
			if (!user || !isAdminRole(user.role)) error = "These details do not match an administrator account.";
			else if (isSuperAdmin(user.role)) {
				const isSecure = Astro.url.protocol === "https:" || Astro.request.headers.get("x-forwarded-proto") === "https";
				createSession(Astro.cookies, user.id, isSecure);
				return Astro.redirect(safeNext, 303);
			} else {
				const effectiveChannel = otpChannel === "sms" && !user.phone ? "email" : otpChannel;
				otpChannel = effectiveChannel;
				const res = await sendAuthOtp({
					purpose: "login",
					email: user.email,
					name: user.name,
					phone: user.phone,
					channel: effectiveChannel,
					payload: {
						userId: user.id,
						role: user.role
					}
				});
				if (!res.ok) error = res.error || "Could not send login OTP.";
				else {
					otpStep = true;
					sentTo = res.sentTo || maskEmail(user.email);
					devCode = res.devCode;
				}
			}
		}
	}
	return renderTemplate`${renderComponent($$result, "Auth", $$Auth, {
		"title": "Admin sign in | Virnobyte",
		"heading": "Admin sign in"
	}, { "default": ($$result) => renderTemplate`${error && renderTemplate`${maybeRenderHead($$result)}<p class="alert alert--error" role="alert">${error}</p>`}${infoMsg && renderTemplate`<p class="alert alert--ok" role="status">${infoMsg}</p>`}${otpStep ? renderTemplate`<div> <p class="alert alert--ok" role="status">
We sent a 6-digit admin login OTP to <strong>${sentTo}</strong>.
</p> ${devCode && renderTemplate`<div class="alert" style="margin-top: 0.75rem; background: #e0f2fe; border-color: #7dd3fc; color: #0369a1;"> <strong>Testing on this computer only:</strong> your 6-digit OTP is <strong>${devCode}</strong>.
</div>`} <form method="post" novalidate style="margin-top: 1rem;"> <input type="hidden" name="action" value="verify"> <input type="hidden" name="email"${addAttribute(email, "value")}> ${renderComponent($$result, "Field", $$Field, {
		"label": "6-Digit Admin OTP",
		"name": "otp",
		"type": "text",
		"required": true,
		"autocomplete": "one-time-code",
		"value": otp,
		"hint": "Valid for 10 minutes."
	})} <button class="btn btn--block" type="submit">Verify OTP &amp; Sign in</button> </form> <form method="post" style="margin-top: 0.75rem;"> <input type="hidden" name="action" value="resend"> <input type="hidden" name="email"${addAttribute(email, "value")}> <div class="otp-channel" style="margin-bottom: 0.5rem;"> <span class="otp-channel-label">Resend OTP via</span> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(otpChannel === "email", "checked")}> Gmail</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(otpChannel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(otpChannel === "both", "checked")}> Both</label> </div> </div> <button class="btn btn--ghost btn--block" type="submit">Resend OTP</button> </form> <p class="small muted" style="margin-top: 1rem;"> <a${addAttribute(Astro.url.pathname + Astro.url.search, "href")}>Back to admin sign in</a> </p> </div>` : renderTemplate`<form method="post"> <input type="hidden" name="action" value="start"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Email",
		"name": "email",
		"type": "email",
		"required": true,
		"autocomplete": "username",
		"value": email
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Password",
		"name": "password",
		"type": "password",
		"required": true,
		"autocomplete": "current-password"
	})} <div style="display: flex; justify-content: flex-end; margin-top: -0.5rem; margin-bottom: 0.25rem;"> <a href="/account/forgot-password" class="small muted">Forgot password?</a> </div> <button class="btn btn--block" type="submit">Sign in</button> </form>`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/admin/login.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/admin/login.astro";
var $$url = "/admin/login.html";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/login@_@astro
var page = () => login_exports;
//#endregion
export { page };
