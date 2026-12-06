import { A as renderTemplate, D as renderSlot, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
//#region src/components/AuthShell.astro
createAstro("https://virnobyte.com");
var $$AuthShell = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$AuthShell;
	const { kicker, brandHeading, perks, brandFoot, heading, lede, tabs, secureNote = "Secured with one-time codes. We never share your number or email." } = Astro.props;
	return renderTemplate`${maybeRenderHead($$result)}<section class="auth" data-astro-cid-5wemzxys> <div class="wrap auth-outer" data-astro-cid-5wemzxys><div class="auth-shell" data-astro-cid-5wemzxys> <aside class="auth-brand" aria-label="Why sign in" data-astro-cid-5wemzxys> <span class="auth-kicker" data-astro-cid-5wemzxys>${kicker}</span> <h2 data-astro-cid-5wemzxys>${brandHeading}</h2> <ul class="auth-perks" data-astro-cid-5wemzxys> ${perks.map((p) => renderTemplate`<li data-astro-cid-5wemzxys> <span class="auth-perk-ic" data-astro-cid-5wemzxys>${renderComponent($$result, "Icon", $$Icon, {
		"name": p.icon,
		"size": 20,
		"data-astro-cid-5wemzxys": true
	})}</span> <span data-astro-cid-5wemzxys><strong data-astro-cid-5wemzxys>${p.title}</strong><small data-astro-cid-5wemzxys>${p.text}</small></span> </li>`)} </ul> <p class="auth-brand-foot" data-astro-cid-5wemzxys>${renderComponent($$result, "Icon", $$Icon, {
		"name": "check",
		"size": 16,
		"data-astro-cid-5wemzxys": true
	})} ${brandFoot}</p> </aside> <div class="auth-panel" data-astro-cid-5wemzxys> ${renderSlot($$result, $$slots["top"])} ${tabs && renderTemplate`<nav class="auth-tabs" aria-label="Account" data-astro-cid-5wemzxys> ${tabs.map((t) => renderTemplate`<a${addAttribute(t.href, "href")}${addAttribute(t.current ? "page" : void 0, "aria-current")} data-astro-cid-5wemzxys>${t.label}</a>`)} </nav>`} <header class="auth-head" data-astro-cid-5wemzxys> <h1 data-astro-cid-5wemzxys>${heading}</h1> ${lede && renderTemplate`<p data-astro-cid-5wemzxys>${lede}</p>`} </header> ${renderSlot($$result, $$slots["default"])} <p class="auth-secure" data-astro-cid-5wemzxys>${renderComponent($$result, "Icon", $$Icon, {
		"name": "lock",
		"size": 15,
		"data-astro-cid-5wemzxys": true
	})} ${secureNote}</p> </div> <ul class="auth-mini" aria-label="With your account" data-astro-cid-5wemzxys> ${perks.slice(0, 3).map((p) => renderTemplate`<li data-astro-cid-5wemzxys>${renderComponent($$result, "Icon", $$Icon, {
		"name": p.icon,
		"size": 18,
		"data-astro-cid-5wemzxys": true
	})}<span data-astro-cid-5wemzxys>${p.title}</span></li>`)} </ul> </div></div> </section>${renderScript($$result, "C:/Programming section/virnobyte/src/components/AuthShell.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Programming section/virnobyte/src/components/AuthShell.astro", void 0);
//#endregion
export { $$AuthShell as t };
