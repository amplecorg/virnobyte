import { A as renderTemplate, D as renderSlot, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Base } from "./Base_DSWfe0Hy.mjs";
import { t as $$AuthShell } from "./AuthShell_tgZ_QS9J.mjs";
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
	const tabs = tab ? [{
		label: "Sign in",
		href: `/account/login${q}`,
		current: tab === "signin"
	}, {
		label: "Create account",
		href: `/account/register${q}`,
		current: tab === "signup"
	}] : void 0;
	return renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": title,
		"description": lede ?? heading,
		"noindex": true
	}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "AuthShell", $$AuthShell, {
		"kicker": "Virnobyte Store",
		"brandHeading": "Orders, invoices & rewards in one place.",
		"perks": PERKS,
		"brandFoot": "Tested hardware · PAN-India delivery · Doorstep service",
		"heading": heading,
		"lede": lede,
		"tabs": tabs
	}, {
		"default": ($$result) => renderTemplate`${renderSlot($$result, $$slots["default"])} `,
		"top": ($$result) => renderTemplate`${checkout && renderTemplate`${maybeRenderHead($$result)}<ol class="auth-steps" aria-label="Checkout progress"> <li class="done"><span>${renderComponent($$result, "Icon", $$Icon, {
			"name": "check",
			"size": 14
		})}</span>Cart</li> <li class="current" aria-current="step"><span>2</span>Sign in</li> <li><span>3</span>Address &amp; pay</li> </ol>`}`
	})} ` })}`;
}, "C:/Programming section/virnobyte/src/layouts/Auth.astro", void 0);
//#endregion
export { $$Auth as t };
