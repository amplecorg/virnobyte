import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent, z as unescapeHTML } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { n as getSettings, t as contactInfo } from "./settings_CBqP9hDw.mjs";
import { m as page$1 } from "./data_BAzaBBMo.mjs";
import { o as markdown, r as formatDate } from "./format_6aaLy6w7.mjs";
import { r as breadcrumbs, s as localBusiness, t as $$Base } from "./Base_Bck5i2A4.mjs";
import { t as $$PageHero } from "./PageHero_cIlO3zIv.mjs";
import { t as $$CtaBand } from "./CtaBand_B8Z5joRS.mjs";
import { t as $$Vendor } from "./Vendor_CFCCooU-.mjs";
import { h as vendorBySlug, v as vendorFromCookies } from "./vendor_C9adRejy.mjs";
import { i as vendorSignIn } from "./vendor-login_CGkCh78f.mjs";
import { t as $$VendorSignIn } from "./VendorSignIn_BCZ3KnAV.mjs";
//#region src/pages/[page].astro
var _page__exports = /* @__PURE__ */ __exportAll({
	default: () => $$Page,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Page = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Page;
	const ALLOWED = [
		"privacy-policy",
		"terms-and-conditions",
		"company-profile"
	];
	const slug = Astro.params.page;
	const isStaticPage = ALLOWED.includes(slug);
	let matchedVendor = !isStaticPage ? vendorBySlug(slug) : void 0;
	let vendorState;
	if (matchedVendor) {
		Astro.response.headers.set("X-Robots-Tag", "noindex, nofollow");
		Astro.response.headers.set("Cache-Control", "private, no-store");
		const signed = vendorFromCookies(Astro.cookies);
		if (signed && signed.id === matchedVendor.id) return Astro.redirect("/vendor", 303);
		const res = await vendorSignIn(Astro, { slug: matchedVendor.slug });
		if (res instanceof Response) return res;
		vendorState = res;
		if (!vendorState.identifier) vendorState.identifier = matchedVendor.slug;
	}
	if (!isStaticPage && !matchedVendor) return Astro.rewrite("/404");
	const p = isStaticPage ? page$1(slug) : void 0;
	if (isStaticPage && !p) return Astro.rewrite("/404");
	const s = getSettings();
	const c = contactInfo(s);
	const crumbs = p ? [{
		name: "Home",
		href: "/"
	}, {
		name: p.title,
		href: `/${slug}`
	}] : [];
	const isProfile = slug === "company-profile";
	const TITLES = {
		"privacy-policy": `Privacy Policy | ${c.name}`,
		"terms-and-conditions": `Terms & Conditions | ${c.name}`,
		"company-profile": `${c.name} Company Profile | PAN-India Enterprise IT & Hardware Partner`
	};
	return renderTemplate`${matchedVendor ? renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": `${matchedVendor.name} · Sign in`,
		"isLoginPage": true,
		"publicAction": {
			href: "/vendor/register",
			label: "Become a seller"
		},
		"data-astro-cid-6raifcry": true
	}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "VendorSignIn", $$VendorSignIn, {
		"state": vendorState,
		"vendorName": matchedVendor.name,
		"hasPassword": matchedVendor.has_password !== false,
		"selfHref": `/${matchedVendor.slug}`,
		"data-astro-cid-6raifcry": true
	})} ` })}` : p ? renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": TITLES[slug],
		"description": p.description,
		"canonical": `/${slug}`,
		"jsonLd": [breadcrumbs(Astro.site, crumbs), ...isProfile ? [localBusiness(Astro.site, s)] : []],
		"data-astro-cid-6raifcry": true
	}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "PageHero", $$PageHero, {
		"crumbs": crumbs,
		"title": p.title,
		"lede": isProfile ? p.description : `Last updated ${formatDate(p.updated_at)}`,
		"data-astro-cid-6raifcry": true
	})} ${maybeRenderHead($$result)}<section class="section" data-astro-cid-6raifcry> <div class="wrap layout" data-astro-cid-6raifcry> <div class="prose" data-astro-cid-6raifcry>${unescapeHTML(markdown(p.body))}</div> ${isProfile && renderTemplate`<aside class="card facts" aria-label="Company facts" data-astro-cid-6raifcry> <dl data-astro-cid-6raifcry> <div data-astro-cid-6raifcry><dt data-astro-cid-6raifcry>Company</dt><dd data-astro-cid-6raifcry>${c.legalName}</dd></div> <div data-astro-cid-6raifcry><dt data-astro-cid-6raifcry>Established</dt><dd data-astro-cid-6raifcry>${s.business.foundedYear}</dd></div> <div data-astro-cid-6raifcry><dt data-astro-cid-6raifcry>Address</dt><dd data-astro-cid-6raifcry>${c.fullAddress}</dd></div> <div data-astro-cid-6raifcry><dt data-astro-cid-6raifcry>Phone</dt><dd data-astro-cid-6raifcry><a${addAttribute(c.tel, "href")} data-astro-cid-6raifcry>${c.phone}</a></dd></div> <div data-astro-cid-6raifcry><dt data-astro-cid-6raifcry>Email</dt><dd data-astro-cid-6raifcry><a${addAttribute(c.mailto, "href")} data-astro-cid-6raifcry>${c.email}</a></dd></div> <div data-astro-cid-6raifcry><dt data-astro-cid-6raifcry>Service areas</dt><dd data-astro-cid-6raifcry>${s.business.serviceAreas.join(", ")}</dd></div> </dl> </aside>`} </div> </section> ${isProfile && renderTemplate`${renderComponent($$result, "CtaBand", $$CtaBand, { "data-astro-cid-6raifcry": true })}`}` })}` : null}`;
}, "C:/Programming section/virnobyte/src/pages/[page].astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/[page].astro";
var $$url = "/[page].html";
//#endregion
//#region \0virtual:astro:page:src/pages/[page]@_@astro
var page = () => _page__exports;
//#endregion
export { page };
