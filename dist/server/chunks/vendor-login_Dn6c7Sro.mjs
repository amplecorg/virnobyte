import { c as maskPhone, p as sendAuthOtp, s as maskEmail, u as rateLimit, v as verifyAuthOtp } from "./auth_B06T4duf.mjs";
import { n as isSecure } from "./http_B1Mo43QL.mjs";
import { _ as vendorContact, g as vendorByToken, p as startVendorSession, t as checkVendorPassword } from "./vendor_B1PRzamD.mjs";
//#region src/lib/inventory/vendor-login.ts
var LINK_BROKEN = "This sign-in link does not work. It may be old, replaced, or copied incompletely. Sign in with your Vendor ID and password instead.";
var vendorOtpKey = (vendorId) => `vendor:${vendorId}`;
/** The brand panel beside Seller Hub sign-in forms. */
var SELLER_PERKS = [
	{
		icon: "truck",
		title: "Orders from across India",
		text: "We bring the buyers. You pack and ship."
	},
	{
		icon: "layers",
		title: "Live stock",
		text: "Your stock updates the store instantly"
	},
	{
		icon: "receipt",
		title: "GST supply invoices",
		text: "Issued for you on every delivery"
	},
	{
		icon: "wallet",
		title: "Clear payouts",
		text: "See what is paid and what is due"
	}
];
/** "ab***@gmail.com and +91 ******3210", for "we sent a code to …" when no send result is at hand. */
function maskedContact(v, channel) {
	return [channel !== "sms" && v.email ? maskEmail(v.email) : "", channel !== "email" && v.phone ? maskPhone(v.phone) : ""].filter(Boolean).join(" and ") || "your registered email or mobile";
}
var pickChannel = (raw) => raw === "email" || raw === "both" ? raw : "sms";
/** Looks up the seller a private portal link belongs to (rate-limited, as tokens can be guessed at). */
function linkVendor(Astro, token) {
	if (!rateLimit(`vendor-access:${Astro.clientAddress}`, 20, 6e5)) return { ok: false };
	const t = vendorByToken(token);
	return {
		ok: true,
		vendor: t ? vendorContact(t.id) : void 0
	};
}
async function vendorSignIn(Astro, opts = {}) {
	const { slug, viaLink = false } = opts;
	const state = {
		step: "form",
		error: "",
		info: "",
		identifier: "",
		vendorId: 0,
		sentTo: "",
		resendIn: 0,
		channel: "sms"
	};
	if (Astro.request.method !== "POST") {
		if (viaLink) {
			const token = Astro.url.searchParams.get("t") ?? "";
			const found = token ? linkVendor(Astro, token) : {
				ok: true,
				vendor: void 0
			};
			if (!found.ok) state.error = "Too many attempts. Please wait a few minutes and try again.";
			else if (found.vendor) state.link = {
				token,
				name: found.vendor.name
			};
			else state.error = LINK_BROKEN;
		}
		return state;
	}
	const f = await Astro.request.formData();
	const action = String(f.get("action") ?? "start");
	state.channel = pickChannel(f.get("otpChannel"));
	state.identifier = String(f.get("identifier") ?? "").trim().slice(0, 160);
	if (action === "verify" || action === "resend") {
		state.step = "otp";
		state.vendorId = Number(f.get("vid")) || 0;
		const v = state.vendorId ? vendorContact(state.vendorId) : void 0;
		if (!v) {
			state.step = "form";
			state.error = "Please sign in again.";
			return state;
		}
		state.sentTo = maskedContact(v, state.channel);
		if (action === "verify") {
			if (!rateLimit(`vendor-otp:${Astro.clientAddress}:${v.id}`, 10, 9e5)) {
				state.error = "Too many attempts. Wait 15 minutes and try again.";
				return state;
			}
			const check = verifyAuthOtp("vendor_login", vendorOtpKey(v.id), String(f.get("otp") ?? ""));
			if (!check.ok || check.payload?.vendorId !== v.id) {
				state.error = check.error || "Invalid or expired code.";
				return state;
			}
			startVendorSession(Astro.cookies, v.id, isSecure(Astro));
			return Astro.redirect("/vendor", 303);
		}
		const res = await sendAuthOtp({
			purpose: "vendor_login",
			key: vendorOtpKey(v.id),
			email: v.email,
			phone: v.phone,
			name: v.name,
			channel: state.channel,
			resend: true
		});
		if (!res.ok) state.error = res.error || "Could not send a new code.";
		else {
			state.info = "A new 6-digit code has been sent.";
			state.sentTo = res.sentTo || state.sentTo;
			state.devCode = res.devCode;
			state.resendIn = 60;
		}
		return state;
	}
	let v;
	if (viaLink) {
		const token = String(f.get("t") ?? "");
		const found = linkVendor(Astro, token);
		if (!found.ok) {
			state.error = "Too many attempts. Please wait a few minutes and try again.";
			return state;
		}
		if (!found.vendor) {
			state.error = LINK_BROKEN;
			return state;
		}
		state.link = {
			token,
			name: found.vendor.name
		};
		v = found.vendor;
	} else {
		if (!rateLimit(`vendor-login:${Astro.clientAddress}`, 12, 6e5)) {
			state.error = "Too many sign-in attempts. Please wait a few minutes and try again.";
			return state;
		}
		const checked = checkVendorPassword({
			identifier: state.identifier,
			password: String(f.get("password") ?? ""),
			slug
		});
		if (!checked.ok) {
			state.error = checked.error;
			return state;
		}
		v = checked.vendor;
	}
	const res = await sendAuthOtp({
		purpose: "vendor_login",
		key: vendorOtpKey(v.id),
		email: v.email,
		phone: v.phone,
		name: v.name,
		channel: state.channel,
		payload: { vendorId: v.id }
	});
	if (!res.ok) {
		state.error = res.error || "Could not send the sign-in code. Please try again.";
		return state;
	}
	state.step = "otp";
	state.vendorId = v.id;
	state.sentTo = res.sentTo || maskedContact(v, state.channel);
	state.devCode = res.devCode;
	state.resendIn = 60;
	return state;
}
//#endregion
export { vendorSignIn as i, maskedContact as n, vendorOtpKey as r, SELLER_PERKS as t };
