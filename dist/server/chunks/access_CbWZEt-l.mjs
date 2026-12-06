import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Vendor } from "./Vendor_Dk5V_ip5.mjs";
import { v as vendorFromCookies } from "./vendor_B1PRzamD.mjs";
import { i as vendorSignIn } from "./vendor-login_Dn6c7Sro.mjs";
import { t as $$VendorSignIn } from "./VendorSignIn_DBR5izhV.mjs";
//#region src/pages/vendor/access.astro
var access_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Access,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Access = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Access;
	if (vendorFromCookies(Astro.cookies)) return Astro.redirect("/vendor", 303);
	const state = await vendorSignIn(Astro, { viaLink: true });
	if (state instanceof Response) return state;
	Astro.response.headers.set("X-Robots-Tag", "noindex, nofollow");
	Astro.response.headers.set("Cache-Control", "private, no-store");
	Astro.response.headers.set("Referrer-Policy", "no-referrer");
	const usable = state.step === "otp" || !!state.link;
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": "Sign in",
		"isLoginPage": true,
		"publicAction": {
			href: "/vendor/register",
			label: "Become a seller"
		}
	}, { "default": ($$result) => renderTemplate`${usable ? renderTemplate`${renderComponent($$result, "VendorSignIn", $$VendorSignIn, {
		"state": state,
		"selfHref": "/vendor/access"
	})}` : renderTemplate`${maybeRenderHead($$result)}<section class="sh-card sh-empty" style="max-width:520px;margin:40px auto"> <span style="display:grid;place-items:center;width:48px;height:48px;border-radius:50%;margin:0 auto 10px;background:#fee2e2;color:#b91c1c" aria-hidden="true"> ${renderComponent($$result, "Icon", $$Icon, {
		"name": "alert",
		"size": 24
	})} </span> <b>This link does not work</b> <p style="margin:6px 0 16px">${state.error}</p> <a class="btn sh-primary" href="/vendor/login">Sign in to Seller Hub</a> </section>`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/access.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/access.astro";
var $$url = "/vendor/access.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/access@_@astro
var page = () => access_exports;
//#endregion
export { page };
