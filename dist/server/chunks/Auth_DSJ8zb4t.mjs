import { A as renderTemplate, D as renderSlot, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as $$Base } from "./Base_CG7Gbawt.mjs";
//#region src/layouts/Auth.astro
createAstro("https://virnobyte.com");
var $$Auth = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Auth;
	const { title, heading, lede } = Astro.props;
	return renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": title,
		"description": lede ?? heading,
		"noindex": true,
		"data-astro-cid-znuz4gjs": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<section class="section auth" data-astro-cid-znuz4gjs> <div class="wrap auth-shell" data-astro-cid-znuz4gjs> <aside class="auth-aside" aria-hidden="true" data-astro-cid-znuz4gjs> <span class="auth-brand-pill" data-astro-cid-znuz4gjs>VIRNOBYTE STORE</span> <h2 data-astro-cid-znuz4gjs>Fast, verified hardware &amp; doorstep service.</h2> <p class="auth-aside-sub" data-astro-cid-znuz4gjs>Sign in to track your orders, download GST invoices, manage Virno Coins, and book doorstep support.</p> <ul class="auth-perks" data-astro-cid-znuz4gjs> <li data-astro-cid-znuz4gjs><strong data-astro-cid-znuz4gjs>OTP-Secured Account</strong><span data-astro-cid-znuz4gjs>Verify via Gmail, SMS, or both</span></li> <li data-astro-cid-znuz4gjs><strong data-astro-cid-znuz4gjs>Virno Coins Rewards</strong><span data-astro-cid-znuz4gjs>Earn &amp; redeem coins on every order</span></li> <li data-astro-cid-znuz4gjs><strong data-astro-cid-znuz4gjs>Live Order Tracking</strong><span data-astro-cid-znuz4gjs>Instant GST invoices &amp; easy cancellation</span></li> </ul> </aside> <div class="card box" data-astro-cid-znuz4gjs> <div class="auth-head" data-astro-cid-znuz4gjs> <h1 data-astro-cid-znuz4gjs>${heading}</h1> ${lede && renderTemplate`<p class="muted" data-astro-cid-znuz4gjs>${lede}</p>`} </div> ${renderSlot($$result, $$slots["default"])} </div> </div> </section> ` })}`;
}, "C:/Programming section/virnobyte/src/layouts/Auth.astro", void 0);
//#endregion
export { $$Auth as t };
