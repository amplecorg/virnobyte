import { A as renderTemplate, D as renderSlot, M as renderHead, N as addAttribute, T as Fragment, V as createAstro, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { t as contactInfo } from "./settings_bsK4YsaZ.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
/* empty css                */
/* empty css                    */
//#region src/layouts/Vendor.astro
createAstro("https://virnobyte.com");
var $$Vendor = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Vendor;
	const { title, vendorName, active, toShip = 0, isLoginPage = false, publicAction } = Astro.props;
	const NAV = [
		{
			key: "home",
			href: "/vendor",
			label: "Home",
			short: "Home",
			icon: "home"
		},
		{
			key: "orders",
			href: "/vendor/orders",
			label: "Orders",
			short: "Orders",
			icon: "box",
			badge: toShip
		},
		{
			key: "inventory",
			href: "/vendor/inventory",
			label: "Inventory",
			short: "Stock",
			icon: "layers"
		},
		{
			key: "listings",
			href: "/vendor/products",
			label: "Listings",
			short: "Listings",
			icon: "tag"
		},
		{
			key: "invoices",
			href: "/vendor/invoices",
			label: "Invoices & payouts",
			short: "Payouts",
			icon: "wallet"
		}
	];
	const initials = (vendorName ?? "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "S";
	const c = contactInfo();
	const helpUrl = c.whatsappUrl(`Hi ${c.name}, I am a seller${vendorName ? ` (${vendorName})` : ""} and need help with Seller Hub.`);
	const signedIn = !!vendorName;
	return renderTemplate`<html lang="en"> <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#0f1b2d"><title>${title} · Virnobyte Seller Hub</title><link rel="icon" href="/favicon.ico">${renderHead($$result)}</head> <body${addAttribute(["seller", signedIn ? "admin" : "sh-public"], "class:list")}> ${signedIn ? renderTemplate`<div class="sh-app"> <aside class="sh-side" aria-label="Seller Hub"> <a class="sh-brand" href="/vendor"> <img src="/virnobyte-logo-white.png" alt="" width="34" height="27"> <span>Virnobyte <b>Seller Hub</b></span> </a> <div class="sh-store"> <span class="sh-avatar" aria-hidden="true">${initials}</span> <span class="sh-store-txt"> <strong>${vendorName}</strong> <small>Seller account</small> </span> </div> <nav class="sh-sidenav" aria-label="Seller Hub menu"> ${NAV.map((n) => renderTemplate`<a${addAttribute(n.href, "href")}${addAttribute(active === n.key ? "page" : void 0, "aria-current")}> ${renderComponent($$result, "Icon", $$Icon, {
		"name": n.icon,
		"size": 19
	})} <span>${n.label}</span> ${"badge" in n && n.badge ? renderTemplate`<span class="sh-badge">${n.badge}</span>` : null} </a>`)} </nav> <div class="sh-side-foot"> <a class="sh-side-link"${addAttribute(helpUrl, "href")} target="_blank" rel="noopener"> ${renderComponent($$result, "Icon", $$Icon, {
		"name": "whatsapp",
		"size": 18
	})} Seller support
</a> <form method="post" action="/vendor/logout"> <button class="sh-side-link" type="submit">${renderComponent($$result, "Icon", $$Icon, {
		"name": "logout",
		"size": 18
	})} Sign out</button> </form> </div> </aside> <div class="sh-body"> <header class="sh-top"> ${active !== "home" && renderTemplate`<button type="button" class="sh-iconbtn" data-sh-back data-fallback="/vendor" aria-label="Go back"> ${renderComponent($$result, "Icon", $$Icon, {
		"name": "chevron",
		"size": 20,
		"class": "sh-back-ic"
	})} </button>`} <a class="sh-brand" href="/vendor"> <img src="/virnobyte-logo-white.png" alt="" width="30" height="24"> <span>Seller <b>Hub</b></span> </a> <details class="sh-me"> <summary aria-label="Account menu"> <span class="sh-avatar sh-avatar--sm" aria-hidden="true">${initials}</span> </summary> <div class="sh-me-menu"> <p><strong>${vendorName}</strong><small>Seller account</small></p> <a${addAttribute(helpUrl, "href")} target="_blank" rel="noopener">${renderComponent($$result, "Icon", $$Icon, {
		"name": "whatsapp",
		"size": 17
	})} Seller support</a> <form method="post" action="/vendor/logout"> <button type="submit">${renderComponent($$result, "Icon", $$Icon, {
		"name": "logout",
		"size": 17
	})} Sign out</button> </form> </div> </details> </header> <main class="sh-main inv"> ${renderSlot($$result, $$slots["default"])} </main> </div> <nav class="sh-tabbar" aria-label="Seller Hub"> ${NAV.map((n) => renderTemplate`<a${addAttribute(n.href, "href")}${addAttribute(active === n.key ? "page" : void 0, "aria-current")}> <span class="sh-tab-ic"> ${renderComponent($$result, "Icon", $$Icon, {
		"name": n.icon,
		"size": 21
	})} ${"badge" in n && n.badge ? renderTemplate`<span class="sh-badge">${n.badge > 99 ? "99+" : n.badge}</span>` : null} </span> <span>${n.short}</span> </a>`)} </nav> </div>` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <header class="sh-pubtop"> <a class="sh-brand" href="/vendor/login"> <img src="/virnobyte-logo-white.png" alt="" width="32" height="26"> <span>Virnobyte <b>Seller Hub</b></span> </a> ${publicAction && renderTemplate`<a class="sh-publink"${addAttribute(publicAction.href, "href")}>${publicAction.label}</a>`} </header> ${isLoginPage ? renderTemplate`<main class="sh-pubmain"> ${renderSlot($$result, $$slots["default"])} </main>` : renderTemplate`<main class="sh-pubmain"> <section class="sh-card sh-signin"> <span class="sh-signin-ic" aria-hidden="true">${renderComponent($$result, "Icon", $$Icon, {
		"name": "lock",
		"size": 26
	})}</span> <h1>Please sign in to Seller Hub</h1> <p>Your session has ended, or this page needs a seller account.</p> <p class="btn-row"> <a class="btn sh-primary" href="/vendor/login">Sign in</a> <a class="btn btn--ghost" href="/vendor/register">Become a seller</a> </p> </section> </main>`} ` })}`}${renderScript($$result, "C:/Programming section/virnobyte/src/layouts/Vendor.astro?astro&type=script&index=0&lang.ts")}</body> </html>`;
}, "C:/Programming section/virnobyte/src/layouts/Vendor.astro", void 0);
//#endregion
export { $$Vendor as t };
