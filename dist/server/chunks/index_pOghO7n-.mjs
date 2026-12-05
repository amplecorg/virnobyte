import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { T as services } from "./data_agWJeutG.mjs";
import { a as itemList, r as breadcrumbs, t as $$Base } from "./Base_BvBHm4Ie.mjs";
import { t as $$PageHero } from "./PageHero_cIlO3zIv.mjs";
import { t as $$CtaBand } from "./CtaBand_DkfZ97Dk.mjs";
import { t as $$ServiceGrid } from "./ServiceGrid_HrkDcWJH.mjs";
//#region src/pages/services/index.astro
var services_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Index = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const all = services();
	const groups = [...new Set(all.map((s) => s.group_name))];
	const crumbs = [{
		name: "Home",
		href: "/"
	}, {
		name: "Services",
		href: "/services"
	}];
	const INTRO = {
		"Repair & support": "Local diagnosis-first repairs for computers, laptops, printers and storage — walk in at our Pune workshop or book a doorstep visit.",
		"Security & networks": "Enterprise CCTV surveillance and structured networking planned around your premises across India.",
		"Business IT": "PAN-India Enterprise IT AMC, B2B hardware procurement, cloud infrastructure, and 3D futuristic web development for growing teams and corporations."
	};
	return renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": "Enterprise IT AMC, Hardware Solutions & Repair Services | Virnobyte",
		"description": "PAN-India Enterprise IT AMC, B2B hardware procurement, networking, CCTV, 3D web development, and local computer & laptop repair services from Virnobyte.",
		"canonical": "/services",
		"jsonLd": [breadcrumbs(Astro.site, crumbs), itemList(Astro.site, "Virnobyte IT Services Directory", all.map((s) => ({
			name: s.name,
			url: `/services/${s.slug}`,
			description: s.short
		})))]
	}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "PageHero", $$PageHero, {
		"crumbs": crumbs,
		"eyebrow": "PAN-India Enterprise IT & Local Repair",
		"title": "Enterprise IT AMC, Infrastructure & Repair Services",
		"lede": `${all.length} specialized IT services: PAN-India B2B IT AMC and hardware supply for enterprises, plus local computer & laptop repair.`
	})} ${groups.map((g) => renderTemplate`${maybeRenderHead($$result)}<section class="section"${addAttribute(`g-${g}`, "aria-labelledby")}> <div class="wrap"> <div class="section-head" data-reveal> <h2${addAttribute(`g-${g}`, "id")}>${g}</h2> ${INTRO[g] && renderTemplate`<p class="lede">${INTRO[g]}</p>`} </div> ${renderComponent($$result, "ServiceGrid", $$ServiceGrid, { "items": all.filter((s) => s.group_name === g) })} </div> </section>`)}${renderComponent($$result, "CtaBand", $$CtaBand, {})} ` })}`;
}, "C:/Programming section/virnobyte/src/pages/services/index.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/services/index.astro";
var $$url = "/services.html";
//#endregion
//#region \0virtual:astro:page:src/pages/services/index@_@astro
var page = () => services_exports;
//#endregion
export { page };
