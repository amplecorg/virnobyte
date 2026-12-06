import { A as renderTemplate, D as renderSlot, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { t as $$Base } from "./Base_CqxZj9gk.mjs";
import { t as $$Icon } from "./Icon_CuVhvXc3.mjs";
//#region src/layouts/Auth.astro
createAstro("https://virnobyte.com");
var $$Auth = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Auth;
	const { title, heading, lede, tab = null, next = null, checkout = false } = Astro.props;
	const q = next ? `?next=${encodeURIComponent(next)}` : "";
	const PERKS = [
		{
			icon: "truck",
			title: "Track every order",
			text: "Live status from confirmation to delivery"
		},
		{
			icon: "receipt",
			title: "GST invoices",
			text: "Download them any time for your business"
		},
		{
			icon: "coin",
			title: "Virno Coins",
			text: "Earn with your card, redeem at checkout"
		},
		{
			icon: "shield",
			title: "Secure sign in",
			text: "One-time code by SMS or Gmail"
		}
	];
	return renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": title,
		"description": lede ?? heading,
		"noindex": true,
		"data-astro-cid-znuz4gjs": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<section class="auth" data-astro-cid-znuz4gjs> <div class="wrap auth-outer" data-astro-cid-znuz4gjs><div class="auth-shell" data-astro-cid-znuz4gjs> <aside class="auth-brand" aria-label="Why sign in" data-astro-cid-znuz4gjs> <span class="auth-kicker" data-astro-cid-znuz4gjs>Virnobyte Store</span> <h2 data-astro-cid-znuz4gjs>Orders, invoices &amp; rewards in one place.</h2> <ul class="auth-perks" data-astro-cid-znuz4gjs> ${PERKS.map((p) => renderTemplate`<li data-astro-cid-znuz4gjs> <span class="auth-perk-ic" data-astro-cid-znuz4gjs>${renderComponent($$result, "Icon", $$Icon, {
		"name": p.icon,
		"size": 20,
		"data-astro-cid-znuz4gjs": true
	})}</span> <span data-astro-cid-znuz4gjs><strong data-astro-cid-znuz4gjs>${p.title}</strong><small data-astro-cid-znuz4gjs>${p.text}</small></span> </li>`)} </ul> <p class="auth-brand-foot" data-astro-cid-znuz4gjs>${renderComponent($$result, "Icon", $$Icon, {
		"name": "check",
		"size": 16,
		"data-astro-cid-znuz4gjs": true
	})} Tested hardware · PAN-India delivery · Doorstep service</p> </aside> <div class="auth-panel" data-astro-cid-znuz4gjs> ${checkout && renderTemplate`<ol class="auth-steps" aria-label="Checkout progress" data-astro-cid-znuz4gjs> <li class="done" data-astro-cid-znuz4gjs><span data-astro-cid-znuz4gjs>${renderComponent($$result, "Icon", $$Icon, {
		"name": "check",
		"size": 14,
		"data-astro-cid-znuz4gjs": true
	})}</span>Cart</li> <li class="current" aria-current="step" data-astro-cid-znuz4gjs><span data-astro-cid-znuz4gjs>2</span>Sign in</li> <li data-astro-cid-znuz4gjs><span data-astro-cid-znuz4gjs>3</span>Address &amp; pay</li> </ol>`} ${tab && renderTemplate`<nav class="auth-tabs" aria-label="Account" data-astro-cid-znuz4gjs> <a${addAttribute(`/account/login${q}`, "href")}${addAttribute(tab === "signin" ? "page" : void 0, "aria-current")} data-astro-cid-znuz4gjs>Sign in</a> <a${addAttribute(`/account/register${q}`, "href")}${addAttribute(tab === "signup" ? "page" : void 0, "aria-current")} data-astro-cid-znuz4gjs>Create account</a> </nav>`} <header class="auth-head" data-astro-cid-znuz4gjs> <h1 data-astro-cid-znuz4gjs>${heading}</h1> ${lede && renderTemplate`<p data-astro-cid-znuz4gjs>${lede}</p>`} </header> ${renderSlot($$result, $$slots["default"])} <p class="auth-secure" data-astro-cid-znuz4gjs>${renderComponent($$result, "Icon", $$Icon, {
		"name": "lock",
		"size": 15,
		"data-astro-cid-znuz4gjs": true
	})} Secured with one-time codes. We never share your number or email.</p> </div> <ul class="auth-mini" aria-label="With your account" data-astro-cid-znuz4gjs> ${PERKS.slice(0, 3).map((p) => renderTemplate`<li data-astro-cid-znuz4gjs>${renderComponent($$result, "Icon", $$Icon, {
		"name": p.icon,
		"size": 18,
		"data-astro-cid-znuz4gjs": true
	})}<span data-astro-cid-znuz4gjs>${p.title}</span></li>`)} </ul> </div></div> </section> ` })}${renderScript($$result, "C:/Programming section/virnobyte/src/layouts/Auth.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Programming section/virnobyte/src/layouts/Auth.astro", void 0);
//#endregion
export { $$Auth as t };
