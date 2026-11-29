import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, V as createAstro, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { a as rateLimit } from "./auth_DAoGr-Sa.mjs";
import { t as $$Vendor } from "./Vendor_WXCY-2PE.mjs";
import { t as $$VendorLoginForm } from "./VendorLoginForm_CAq8jx9v.mjs";
import { n as isSecure } from "./http_B1Mo43QL.mjs";
import { t as authenticateVendor, u as vendorFromCookies } from "./vendor_Bj0fXpNk.mjs";
//#region src/pages/vendor/login.astro
var login_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Login,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Login = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Login;
	if (vendorFromCookies(Astro.cookies)) return Astro.redirect("/vendor", 303);
	let error = "";
	let identifier = "";
	if (Astro.request.method === "POST") {
		if (!rateLimit(`vendor-login:${Astro.clientAddress}`, 12, 6e5)) error = "Too many sign-in attempts. Please wait a few minutes and try again.";
		else {
			const f = await Astro.request.formData();
			identifier = String(f.get("identifier") ?? "").trim();
			const password = String(f.get("password") ?? "");
			const res = authenticateVendor(Astro.cookies, {
				identifier,
				password
			}, isSecure(Astro));
			if (res.ok) return Astro.redirect("/vendor", 303);
			error = res.error;
		}
	}
	Astro.response.headers.set("X-Robots-Tag", "noindex, nofollow");
	Astro.response.headers.set("Cache-Control", "private, no-store");
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": "Sign in",
		"isLoginPage": true
	}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "VendorLoginForm", $$VendorLoginForm, {
		"defaultIdentifier": identifier,
		"error": error
	})} ` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/login.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/login.astro";
var $$url = "/vendor/login.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/login@_@astro
var page = () => login_exports;
//#endregion
export { page };
