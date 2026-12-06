import { A as renderTemplate, D as renderSlot, M as renderHead, N as addAttribute, V as createAstro } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
/* empty css                 */
/* empty css                */
/* empty css                    */
//#region src/layouts/Vendor.astro
createAstro("https://virnobyte.com");
var $$Vendor = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Vendor;
	const { title, vendorName, active, toShip = 0, isLoginPage = false } = Astro.props;
	const NAV = [
		{
			key: "home",
			href: "/vendor",
			label: "Home"
		},
		{
			key: "orders",
			href: "/vendor/orders",
			label: "Orders",
			badge: toShip
		},
		{
			key: "inventory",
			href: "/vendor/inventory",
			label: "Inventory"
		},
		{
			key: "listings",
			href: "/vendor/products",
			label: "Listings"
		},
		{
			key: "invoices",
			href: "/vendor/invoices",
			label: "Invoices & payouts"
		}
	];
	return renderTemplate`<html lang="en"> <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer"><title>${title} · Virnobyte Seller Hub</title><link rel="icon" href="/favicon.ico">${renderHead($$result)}</head> <body class="admin seller"> <header class="sh-top"> <button type="button" class="sh-back" data-sh-back${addAttribute(vendorName && active !== "home" ? "/vendor" : "/", "data-fallback")} aria-label="Go back">
← Back
</button> <a class="sh-brand" href="/vendor"> <img src="/virnobyte-logo-white.png" alt="" width="34" height="27"> <span>Virnobyte <b>Seller Hub</b></span> </a> ${vendorName && renderTemplate`<nav class="sh-nav" aria-label="Seller Hub"> ${NAV.map((n) => renderTemplate`<a${addAttribute(n.href, "href")}${addAttribute(active === n.key ? "page" : void 0, "aria-current")}> ${n.label} ${n.badge ? renderTemplate`<span class="sh-badge">${n.badge}</span>` : null} </a>`)} </nav>`} ${vendorName && renderTemplate`<div class="sh-me"> <span class="sh-me-name">${vendorName}</span> <form method="post" action="/vendor/logout"> <button class="sh-signout" type="submit">Sign out</button> </form> </div>`} </header> <main class="sh-main inv"> ${vendorName || isLoginPage ? renderTemplate`${renderSlot($$result, $$slots["default"])}` : renderTemplate`<section class="sh-card sh-signin"> <h1>Sign in to Seller Hub</h1> <p>Please sign in with your Vendor ID / email and password, or open your dedicated vendor portal URL.</p> <p style="margin-top:14px" class="btn-row"> <a class="btn" href="/vendor/login">Go to Vendor Login →</a> <a class="btn btn--ghost" href="/vendor/register">Become a seller</a> </p> </section>`} </main>${renderScript($$result, "C:/Programming section/virnobyte/src/layouts/Vendor.astro?astro&type=script&index=0&lang.ts")}</body> </html>`;
}, "C:/Programming section/virnobyte/src/layouts/Vendor.astro", void 0);
//#endregion
export { $$Vendor as t };
