import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, V as createAstro, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as $$Vendor } from "./Vendor_CFCCooU-.mjs";
import { v as vendorFromCookies } from "./vendor_C9adRejy.mjs";
import { i as vendorSignIn } from "./vendor-login_CGkCh78f.mjs";
import { t as $$VendorSignIn } from "./VendorSignIn_BCZ3KnAV.mjs";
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
	const state = await vendorSignIn(Astro);
	if (state instanceof Response) return state;
	Astro.response.headers.set("X-Robots-Tag", "noindex, nofollow");
	Astro.response.headers.set("Cache-Control", "private, no-store");
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": "Sign in",
		"isLoginPage": true,
		"publicAction": {
			href: "/vendor/register",
			label: "Become a seller"
		}
	}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "VendorSignIn", $$VendorSignIn, {
		"state": state,
		"selfHref": "/vendor/login",
		"resetDone": Astro.url.searchParams.get("reset") === "1"
	})} ` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/login.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/login.astro";
var $$url = "/vendor/login.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/login@_@astro
var page = () => login_exports;
//#endregion
export { page };
