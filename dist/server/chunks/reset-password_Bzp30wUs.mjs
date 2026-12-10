import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { _ as validateResetToken, f as resetPasswordWithToken, u as rateLimit } from "./auth_BdXWJmWo.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { t as $$Auth } from "./Auth_BrzIOAci.mjs";
//#region src/pages/account/reset-password.astro
var reset_password_exports = /* @__PURE__ */ __exportAll({
	default: () => $$ResetPassword,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$ResetPassword = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$ResetPassword;
	const token = String(Astro.url.searchParams.get("token") ?? "").trim();
	let tokenError = "";
	let formError = "";
	if (!token) tokenError = "Password reset token is missing. Please check the link from your email.";
	else {
		const check = validateResetToken(token);
		if (!check.valid) tokenError = check.error || "This password reset link is invalid or has expired.";
	}
	if (!tokenError && Astro.request.method === "POST") {
		if (!rateLimit(`reset-pw:${Astro.clientAddress}`, 10, 9e5)) formError = "Too many attempts. Please wait 15 minutes before trying again.";
		else {
			const form = await Astro.request.formData();
			const password = String(form.get("password") ?? "");
			const confirmPassword = String(form.get("confirmPassword") ?? "");
			if (password.length < 8) formError = "Password must be at least 8 characters long.";
			else if (password !== confirmPassword) formError = "Passwords do not match. Please verify and re-enter.";
			else {
				const res = resetPasswordWithToken(token, password);
				if (!res.success) formError = res.error || "Failed to update password. Please request a new link.";
				else return Astro.redirect("/account/login?reset=1", 303);
			}
		}
	}
	return renderTemplate`${renderComponent($$result, "Auth", $$Auth, {
		"title": "Reset Password | Virnobyte",
		"heading": "Set a new password",
		"lede": "Choose a secure password of at least 8 characters for your account."
	}, { "default": ($$result) => renderTemplate`${tokenError ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<p class="alert alert--error" role="alert">${tokenError}</p> <a href="/account/forgot-password" class="btn btn--block">Request a new reset code</a> <p class="auth-switch"><a href="/account/login">Back to sign in</a></p> ` })}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${formError && renderTemplate`<p class="alert alert--error" role="alert">${formError}</p>`} <form method="post" novalidate> ${renderComponent($$result, "Field", $$Field, {
		"label": "New password",
		"name": "password",
		"type": "password",
		"required": true,
		"autocomplete": "new-password",
		"minlength": 8,
		"hint": "At least 8 characters."
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Confirm new password",
		"name": "confirmPassword",
		"type": "password",
		"required": true,
		"autocomplete": "new-password",
		"minlength": 8
	})} <button class="btn btn--block" type="submit">Update password</button> </form> <p class="auth-switch"><a href="/account/login">Cancel and go back to sign in</a></p> ` })}`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/account/reset-password.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/account/reset-password.astro";
var $$url = "/account/reset-password.html";
//#endregion
//#region \0virtual:astro:page:src/pages/account/reset-password@_@astro
var page = () => reset_password_exports;
//#endregion
export { page };
