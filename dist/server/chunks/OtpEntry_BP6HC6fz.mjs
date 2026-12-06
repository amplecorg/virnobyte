import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
//#region src/components/OtpEntry.astro
createAstro("https://virnobyte.com");
var $$OtpEntry = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$OtpEntry;
	const { sentTo, name = "otp", hidden, submitLabel, title = "Enter verification code", danger = false, error, value = "", devCode, minutes = 10, resend, channel, resendIn = 0, changeHref, changeLabel = "Change" } = Astro.props;
	const id = `otp-${name}-${Math.random().toString(36).slice(2, 7)}`;
	return renderTemplate`${maybeRenderHead($$result)}<div class="otp" data-astro-cid-ibfbgrdr> <div class="otp-icon" aria-hidden="true" data-astro-cid-ibfbgrdr>${renderComponent($$result, "Icon", $$Icon, {
		"name": "shield",
		"size": 26,
		"data-astro-cid-ibfbgrdr": true
	})}</div> <div class="otp-head" data-astro-cid-ibfbgrdr> <h2 class="otp-title" data-astro-cid-ibfbgrdr>${title}</h2> <p class="otp-sub" data-astro-cid-ibfbgrdr>
We sent a 6-digit code to <strong data-astro-cid-ibfbgrdr>${sentTo}</strong> ${changeHref && renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` · <a${addAttribute(changeHref, "href")} data-astro-cid-ibfbgrdr>${changeLabel}</a>` })}`} </p> </div> ${devCode && renderTemplate`<p class="otp-dev" role="note" data-astro-cid-ibfbgrdr> <strong data-astro-cid-ibfbgrdr>Testing on this computer only:</strong> your code is <strong data-astro-cid-ibfbgrdr>${devCode}</strong>. The live site never shows this.
</p>`} <form method="post" class="otp-form" data-otp-form novalidate data-astro-cid-ibfbgrdr> ${Object.entries(hidden).map(([k, v]) => renderTemplate`<input type="hidden"${addAttribute(k, "name")}${addAttribute(v, "value")} data-astro-cid-ibfbgrdr>`)} <label${addAttribute(id, "for")} class="sr-only" data-astro-cid-ibfbgrdr>6-digit code</label> <div class="otp-boxes"${addAttribute(error ? "" : void 0, "data-invalid")} data-astro-cid-ibfbgrdr> <input${addAttribute(id, "id")} class="otp-input"${addAttribute(name, "name")} type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required${addAttribute(value, "value")} autofocus${addAttribute(error ? "true" : void 0, "aria-invalid")}${addAttribute(`${id}-hint`, "aria-describedby")} data-astro-cid-ibfbgrdr> <div class="otp-cells" aria-hidden="true" data-astro-cid-ibfbgrdr> ${[
		0,
		1,
		2,
		3,
		4,
		5
	].map(() => renderTemplate`<span class="otp-cell" data-astro-cid-ibfbgrdr></span>`)} </div> </div> ${error && renderTemplate`<p class="otp-error" role="alert" data-astro-cid-ibfbgrdr>${error}</p>`} <p class="otp-hint"${addAttribute(`${id}-hint`, "id")} data-astro-cid-ibfbgrdr>Valid for ${minutes} minutes. Check your SMS and email inbox (and spam).</p> <button${addAttribute([
		"btn",
		"btn--block",
		{ "btn--alert": danger }
	], "class:list")} type="submit" data-otp-submit data-astro-cid-ibfbgrdr>${submitLabel}</button> </form> ${resend && renderTemplate`<form method="post" class="otp-resend" data-otp-resend${addAttribute(resendIn, "data-wait")} data-astro-cid-ibfbgrdr> ${Object.entries(resend).map(([k, v]) => renderTemplate`<input type="hidden"${addAttribute(k, "name")}${addAttribute(v, "value")} data-astro-cid-ibfbgrdr>`)} <p class="otp-resend-q" data-astro-cid-ibfbgrdr>Didn't get the code?</p> ${channel && renderTemplate`<div class="otp-ch" role="radiogroup" aria-label="Send the new code by" data-astro-cid-ibfbgrdr> <label data-astro-cid-ibfbgrdr><input type="radio" name="otpChannel" value="sms"${addAttribute(channel === "sms", "checked")} data-astro-cid-ibfbgrdr><span data-astro-cid-ibfbgrdr>SMS</span></label> <label data-astro-cid-ibfbgrdr><input type="radio" name="otpChannel" value="email"${addAttribute(channel === "email", "checked")} data-astro-cid-ibfbgrdr><span data-astro-cid-ibfbgrdr>Gmail</span></label> <label data-astro-cid-ibfbgrdr><input type="radio" name="otpChannel" value="both"${addAttribute(channel === "both", "checked")} data-astro-cid-ibfbgrdr><span data-astro-cid-ibfbgrdr>Both</span></label> </div>`} <button type="submit" class="otp-resend-btn" data-resend-btn data-astro-cid-ibfbgrdr> ${renderComponent($$result, "Icon", $$Icon, {
		"name": "rotate",
		"size": 15,
		"data-astro-cid-ibfbgrdr": true
	})} Resend code
</button> <span class="otp-timer" data-timer aria-live="polite" data-astro-cid-ibfbgrdr></span> </form>`} </div>${renderScript($$result, "C:/Programming section/virnobyte/src/components/OtpEntry.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Programming section/virnobyte/src/components/OtpEntry.astro", void 0);
//#endregion
export { $$OtpEntry as t };
