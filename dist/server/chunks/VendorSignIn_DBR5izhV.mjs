import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$AuthShell } from "./AuthShell_tgZ_QS9J.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { t as $$OtpEntry } from "./OtpEntry_BP6HC6fz.mjs";
import { t as SELLER_PERKS } from "./vendor-login_Dn6c7Sro.mjs";
//#region src/components/vendor/VendorSignIn.astro
createAstro("https://virnobyte.com");
var $$VendorSignIn = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$VendorSignIn;
	const { state, vendorName, hasPassword = true, selfHref, resetDone = false } = Astro.props;
	const otp = state.step === "otp";
	const link = state.link;
	const heading = otp || link ? "Verify it's you" : vendorName ? `Sign in · ${vendorName}` : "Sign in to Seller Hub";
	const lede = otp ? void 0 : link ? `Signing in as ${link.name}. We will send a 6-digit code to the mobile / email on this seller account.` : "Manage orders, stock, listings and payouts.";
	return renderTemplate`${renderComponent($$result, "AuthShell", $$AuthShell, {
		"kicker": "Seller Hub",
		"brandHeading": "Sell to customers across India with Virnobyte.",
		"perks": SELLER_PERKS,
		"brandFoot": "Approved sellers only · Secure sign in",
		"heading": heading,
		"lede": lede
	}, { "default": ($$result) => renderTemplate`${resetDone && !otp && renderTemplate`${maybeRenderHead($$result)}<p class="alert alert--ok" role="status">Your password has been changed. Sign in with the new password.</p>`}${state.info && renderTemplate`<p class="alert alert--ok" role="status">${state.info}</p>`}${otp ? renderTemplate`${renderComponent($$result, "OtpEntry", $$OtpEntry, {
		"title": "Enter your sign-in code",
		"sentTo": state.sentTo,
		"name": "otp",
		"submitLabel": "Verify & sign in",
		"hidden": {
			action: "verify",
			vid: String(state.vendorId),
			otpChannel: state.channel
		},
		"resend": {
			action: "resend",
			vid: String(state.vendorId)
		},
		"channel": state.channel,
		"resendIn": state.resendIn,
		"error": state.error,
		"devCode": state.devCode,
		"changeHref": link ? "/vendor/login" : selfHref,
		"changeLabel": link ? "Sign in with password instead" : "Use a different account"
	})}` : link ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${state.error && renderTemplate`<p class="alert alert--error" role="alert">${state.error}</p>`} <form method="post"${addAttribute(selfHref, "action")}> <input type="hidden" name="action" value="start"> <input type="hidden" name="t"${addAttribute(link.token, "value")}> <fieldset class="otp-channel"> <legend class="otp-channel-label">Send my sign-in code by</legend> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(state.channel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(state.channel === "email", "checked")}> Gmail</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(state.channel === "both", "checked")}> Both</label> </div> </fieldset> <button class="btn btn--block sh-primary" type="submit">Send code ${renderComponent($$result, "Icon", $$Icon, {
		"name": "arrow",
		"size": 18
	})}</button> </form> <p class="auth-switch">Not ${link.name}? <a href="/vendor/login">Sign in with your Vendor ID</a></p> ` })}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${state.error && renderTemplate`<p class="alert alert--error" role="alert">${state.error}</p>`} ${!hasPassword && vendorName && renderTemplate`<p class="auth-note"> ${renderComponent($$result, "Icon", $$Icon, {
		"name": "lock",
		"size": 18
	})} <span>No Seller Hub password is set for <strong>${vendorName}</strong> yet. Use <a href="/vendor/forgot-password">Forgot password?</a> to set one with a code.</span> </p>`} <form method="post"${addAttribute(selfHref, "action")}> <input type="hidden" name="action" value="start"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Vendor ID, email or mobile",
		"name": "identifier",
		"required": true,
		"autocomplete": "username",
		"value": state.identifier,
		"placeholder": "e.g. mystore01 or you@gmail.com"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Password",
		"name": "password",
		"type": "password",
		"required": true,
		"autocomplete": "current-password",
		"aside": {
			href: "/vendor/forgot-password",
			label: "Forgot password?"
		}
	})} <fieldset class="otp-channel"> <legend class="otp-channel-label">Get your sign-in code by</legend> <div class="otp-channel-grid"> <label class="otp-choice"><input type="radio" name="otpChannel" value="sms"${addAttribute(state.channel === "sms", "checked")}> SMS</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="email"${addAttribute(state.channel === "email", "checked")}> Gmail</label> <label class="otp-choice"><input type="radio" name="otpChannel" value="both"${addAttribute(state.channel === "both", "checked")}> Both</label> </div> </fieldset> <button class="btn btn--block sh-primary" type="submit">Continue ${renderComponent($$result, "Icon", $$Icon, {
		"name": "arrow",
		"size": 18
	})}</button> </form> <p class="auth-switch">New to Virnobyte? <a href="/vendor/register">Become a seller</a></p> ` })}`}` })}`;
}, "C:/Programming section/virnobyte/src/components/vendor/VendorSignIn.astro", void 0);
//#endregion
export { $$VendorSignIn as t };
