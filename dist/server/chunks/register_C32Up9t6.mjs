import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { d as hashPassword } from "./db_DzN22rq5.mjs";
import { l as pendingAuthOtpPayload, n as clearAuthOtpPayload, p as sendAuthOtp, u as rateLimit, v as verifyAuthOtp } from "./auth_BdXWJmWo.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Vendor } from "./Vendor_CFCCooU-.mjs";
import { t as $$AuthShell } from "./AuthShell_tgZ_QS9J.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { t as $$OtpEntry } from "./OtpEntry_BP6HC6fz.mjs";
import { n as cleanApplication, o as registerSeller, u as sellerEmailTaken, v as vendorFromCookies } from "./vendor_C9adRejy.mjs";
import { r as validateIndianPhone, t as validateEmailStrict } from "./validation_CHKrT4Px.mjs";
import { n as mailApplicationReceived } from "./marketplace-mail_m8MZ8ZYQ.mjs";
//#region src/pages/vendor/register.astro
var register_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Register,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Register = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Register;
	if (vendorFromCookies(Astro.cookies)) return Astro.redirect("/vendor", 303);
	const STATES = [
		"Andhra Pradesh",
		"Arunachal Pradesh",
		"Assam",
		"Bihar",
		"Chhattisgarh",
		"Goa",
		"Gujarat",
		"Haryana",
		"Himachal Pradesh",
		"Jharkhand",
		"Karnataka",
		"Kerala",
		"Madhya Pradesh",
		"Maharashtra",
		"Manipur",
		"Meghalaya",
		"Mizoram",
		"Nagaland",
		"Odisha",
		"Punjab",
		"Rajasthan",
		"Sikkim",
		"Tamil Nadu",
		"Telangana",
		"Tripura",
		"Uttar Pradesh",
		"Uttarakhand",
		"West Bengal",
		"Andaman and Nicobar Islands",
		"Chandigarh",
		"Dadra and Nagar Haveli and Daman and Diu",
		"Delhi",
		"Jammu and Kashmir",
		"Ladakh",
		"Lakshadweep",
		"Puducherry"
	];
	let step = "form";
	let error = "";
	let info = "";
	let done = null;
	let v = {};
	let channel = "sms";
	let email = "";
	let sentTo = "";
	let devCode;
	let resendIn = 0;
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		const action = String(f.get("action") ?? "apply");
		const rawCh = f.get("otpChannel");
		channel = rawCh === "email" || rawCh === "both" ? rawCh : "sms";
		email = String(f.get("email") ?? "").trim().toLowerCase();
		if (action === "verify") {
			step = "otp";
			sentTo = String(f.get("sentTo") ?? "") || email;
			if (!rateLimit(`vendor-register-otp:${Astro.clientAddress}`, 15, 9e5)) error = "Too many attempts. Wait 15 minutes and try again.";
			else {
				const check = verifyAuthOtp("vendor_register", email, String(f.get("otp") ?? ""));
				if (!check.ok || !check.payload?.app || !check.payload.passwordHash) error = check.error || "Invalid or expired code.";
				else try {
					const app = check.payload.app;
					const { id } = registerSeller(app, check.payload.passwordHash);
					clearAuthOtpPayload("vendor_register", email);
					mailApplicationReceived({
						id,
						name: app.name,
						contact_name: app.contact_name,
						email: app.email,
						phone: app.phone,
						city: app.city,
						gstin: app.gstin
					});
					step = "done";
					done = {
						name: app.name,
						email: app.email
					};
				} catch (e) {
					step = "form";
					error = e.message;
				}
			}
		} else if (action === "resend") {
			step = "otp";
			sentTo = String(f.get("sentTo") ?? "") || email;
			const r = await sendAuthOtp({
				purpose: "vendor_register",
				email,
				channel,
				resend: true
			});
			if (r.ok) {
				info = "A new 6-digit code has been sent.";
				sentTo = r.sentTo || sentTo;
				devCode = r.devCode;
				resendIn = 60;
			} else error = r.error || "Could not send a new code.";
		} else if (action === "edit") {
			const p = pendingAuthOtpPayload("vendor_register", email);
			if (p?.app) v = Object.fromEntries(Object.entries(p.app).map(([k, x]) => [k, String(x ?? "")]));
			else v = { email };
		} else {
			v = Object.fromEntries([...f.entries()].filter(([, x]) => typeof x === "string"));
			if (String(f.get("website") ?? "")) {
				step = "done";
				done = {
					name: v.name ?? "",
					email: v.email ?? ""
				};
			} else if (!rateLimit(`vendor-register:${Astro.clientAddress}`, 5, 36e5)) error = "Too many applications from this connection. Please try again in an hour.";
			else if (f.get("agree") !== "on") error = "Please accept the seller terms to continue.";
			else try {
				const app = cleanApplication(v);
				const phoneCheck = validateIndianPhone(app.phone);
				if (!phoneCheck.ok) throw new Error(phoneCheck.error);
				app.phone = phoneCheck.phone;
				const emailCheck = await validateEmailStrict(app.email, true);
				if (!emailCheck.ok) throw new Error(emailCheck.error);
				app.email = emailCheck.email;
				if (sellerEmailTaken(app.email)) throw new Error("A seller account with this email already exists. Sign in instead, or contact support.");
				const { password, ...rest } = app;
				const r = await sendAuthOtp({
					purpose: "vendor_register",
					email: app.email,
					phone: app.phone,
					name: app.contact_name,
					channel,
					payload: {
						app: rest,
						passwordHash: hashPassword(password)
					}
				});
				if (!r.ok) throw new Error(r.error || "Could not send the verification code. Please try again.");
				step = "otp";
				email = app.email;
				sentTo = r.sentTo || app.email;
				devCode = r.devCode;
				resendIn = 60;
			} catch (e) {
				error = e.message;
			}
		}
	}
	delete v.password;
	delete v.password2;
	Astro.response.headers.set("X-Robots-Tag", "noindex, nofollow");
	Astro.response.headers.set("Cache-Control", "private, no-store");
	const STEPS = [
		{
			icon: "briefcase",
			title: "Apply",
			text: "Business, address & tax details"
		},
		{
			icon: "shield",
			title: "Get approved",
			text: "Usually within 1–2 working days"
		},
		{
			icon: "tag",
			title: "List products",
			text: "Set your stock and price"
		},
		{
			icon: "wallet",
			title: "Ship & get paid",
			text: "Supply invoice issued on delivery"
		}
	];
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": "Become a seller",
		"isLoginPage": true,
		"publicAction": {
			href: "/vendor/login",
			label: "Sign in"
		},
		"data-astro-cid-xlvgpehe": true
	}, { "default": ($$result) => renderTemplate`${step === "done" && done ? renderTemplate`${renderComponent($$result, "AuthShell", $$AuthShell, {
		"kicker": "Seller Hub",
		"brandHeading": "Welcome aboard.",
		"perks": STEPS,
		"brandFoot": "Approved sellers only · Secure sign in",
		"heading": "Application received",
		"data-astro-cid-xlvgpehe": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="rg-done" data-astro-cid-xlvgpehe> <span class="rg-done-ic" aria-hidden="true" data-astro-cid-xlvgpehe>${renderComponent($$result, "Icon", $$Icon, {
		"name": "check",
		"size": 30,
		"data-astro-cid-xlvgpehe": true
	})}</span> <p data-astro-cid-xlvgpehe><strong data-astro-cid-xlvgpehe>${done.name}</strong> is now under review. We will email <strong data-astro-cid-xlvgpehe>${done.email}</strong> as soon as your Seller Hub account is switched on, usually within 1–2 working days.</p> <a class="btn btn--block sh-primary" href="/vendor/login" data-astro-cid-xlvgpehe>Go to Seller Hub sign in</a> </div> ` })}` : step === "otp" ? renderTemplate`${renderComponent($$result, "AuthShell", $$AuthShell, {
		"kicker": "Seller Hub",
		"brandHeading": "One last step.",
		"perks": STEPS,
		"brandFoot": "Approved sellers only · Secure sign in",
		"heading": "Confirm your contact details",
		"data-astro-cid-xlvgpehe": true
	}, { "default": ($$result) => renderTemplate`${info && renderTemplate`<p class="alert alert--ok" role="status" data-astro-cid-xlvgpehe>${info}</p>`}${renderComponent($$result, "OtpEntry", $$OtpEntry, {
		"title": "Enter the verification code",
		"sentTo": sentTo,
		"name": "otp",
		"submitLabel": "Verify & submit application",
		"hidden": {
			action: "verify",
			email,
			sentTo,
			otpChannel: channel
		},
		"resend": {
			action: "resend",
			email,
			sentTo
		},
		"channel": channel,
		"resendIn": resendIn,
		"error": error,
		"devCode": devCode,
		"data-astro-cid-xlvgpehe": true
	})} <form method="post" class="rg-edit" data-astro-cid-xlvgpehe> <input type="hidden" name="action" value="edit" data-astro-cid-xlvgpehe> <input type="hidden" name="email"${addAttribute(email, "value")} data-astro-cid-xlvgpehe> <span data-astro-cid-xlvgpehe>Need to change something?</span> <button type="submit" class="sh-linkbtn" data-astro-cid-xlvgpehe>Edit application</button> </form> ` })}` : renderTemplate`<div class="rg" data-astro-cid-xlvgpehe> <section class="rg-hero" data-astro-cid-xlvgpehe> <div class="rg-hero-txt" data-astro-cid-xlvgpehe> <span class="rg-kicker" data-astro-cid-xlvgpehe>Sell on Virnobyte</span> <h1 data-astro-cid-xlvgpehe>Reach business and home customers across India.</h1> <p data-astro-cid-xlvgpehe>List your products, we bring the orders. You pack and ship.</p> </div> <ol class="rg-steps" data-astro-cid-xlvgpehe> ${STEPS.map((s, i) => renderTemplate`<li data-astro-cid-xlvgpehe> <span class="rg-step-ic" data-astro-cid-xlvgpehe>${renderComponent($$result, "Icon", $$Icon, {
		"name": s.icon,
		"size": 20,
		"data-astro-cid-xlvgpehe": true
	})}</span> <span data-astro-cid-xlvgpehe><small data-astro-cid-xlvgpehe>Step ${i + 1}</small><strong data-astro-cid-xlvgpehe>${s.title}</strong><em data-astro-cid-xlvgpehe>${s.text}</em></span> </li>`)} </ol> </section> ${error && renderTemplate`<p class="alert alert--error" role="alert" data-astro-cid-xlvgpehe>${error}</p>`} <form method="post" class="rg-form" data-astro-cid-xlvgpehe> <input type="hidden" name="action" value="apply" data-astro-cid-xlvgpehe> <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp" data-astro-cid-xlvgpehe> <section class="sh-card rg-sec" data-astro-cid-xlvgpehe> <h2 data-astro-cid-xlvgpehe><span data-astro-cid-xlvgpehe>1</span> Business details</h2> <div class="form-grid" data-astro-cid-xlvgpehe> ${renderComponent($$result, "Field", $$Field, {
		"label": "Store / brand name",
		"name": "name",
		"required": true,
		"value": v.name,
		"hint": "Shown to Virnobyte staff and on your invoices",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Registered legal name",
		"name": "legal_name",
		"value": v.legal_name,
		"hint": "As on GST / PAN (if different)",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Contact person",
		"name": "contact_name",
		"required": true,
		"value": v.contact_name,
		"autocomplete": "name",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Mobile number",
		"name": "phone",
		"type": "tel",
		"required": true,
		"value": v.phone,
		"autocomplete": "tel-national",
		"inputmode": "numeric",
		"prefix": "+91",
		"placeholder": "10-digit mobile",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Email",
		"name": "email",
		"type": "email",
		"required": true,
		"value": v.email,
		"autocomplete": "email",
		"hint": "You can sign in with this",
		"data-astro-cid-xlvgpehe": true
	})} </div> </section> <section class="sh-card rg-sec" data-astro-cid-xlvgpehe> <h2 data-astro-cid-xlvgpehe><span data-astro-cid-xlvgpehe>2</span> Pickup address</h2> <div class="form-grid" data-astro-cid-xlvgpehe> ${renderComponent($$result, "Field", $$Field, {
		"label": "Address",
		"name": "address",
		"required": true,
		"value": v.address,
		"autocomplete": "street-address",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "City",
		"name": "city",
		"required": true,
		"value": v.city,
		"autocomplete": "address-level2",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "State",
		"name": "state",
		"type": "select",
		"required": true,
		"value": v.state || "Maharashtra",
		"options": STATES,
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Pincode",
		"name": "pincode",
		"required": true,
		"value": v.pincode,
		"inputmode": "numeric",
		"pattern": "\\d{6}",
		"autocomplete": "postal-code",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} </div> </section> <section class="sh-card rg-sec" data-astro-cid-xlvgpehe> <h2 data-astro-cid-xlvgpehe><span data-astro-cid-xlvgpehe>3</span> Tax details</h2> <div class="form-grid" data-astro-cid-xlvgpehe> ${renderComponent($$result, "Field", $$Field, {
		"label": "GSTIN",
		"name": "gstin",
		"value": v.gstin,
		"placeholder": "27ABCDE1234F1Z5",
		"hint": "Leave blank only if you are not GST-registered.",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "PAN",
		"name": "pan",
		"value": v.pan,
		"placeholder": "ABCDE1234F",
		"hint": "Required if you have no GSTIN",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} </div> </section> <section class="sh-card rg-sec" data-astro-cid-xlvgpehe> <h2 data-astro-cid-xlvgpehe><span data-astro-cid-xlvgpehe>4</span> Payout details <small data-astro-cid-xlvgpehe>Optional now, needed before your first payout</small></h2> <div class="form-grid" data-astro-cid-xlvgpehe> ${renderComponent($$result, "Field", $$Field, {
		"label": "Account holder / bank name",
		"name": "bank_name",
		"value": v.bank_name,
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Account number",
		"name": "bank_account",
		"value": v.bank_account,
		"inputmode": "numeric",
		"autocomplete": "off",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "IFSC",
		"name": "bank_ifsc",
		"value": v.bank_ifsc,
		"placeholder": "HDFC0001234",
		"autocomplete": "off",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "UPI ID",
		"name": "upi_id",
		"value": v.upi_id,
		"placeholder": "name@bank",
		"autocomplete": "off",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} </div> </section> <section class="sh-card rg-sec" data-astro-cid-xlvgpehe> <h2 data-astro-cid-xlvgpehe><span data-astro-cid-xlvgpehe>5</span> Password &amp; verification</h2> <div class="form-grid" data-astro-cid-xlvgpehe> ${renderComponent($$result, "Field", $$Field, {
		"label": "Password",
		"name": "password",
		"type": "password",
		"required": true,
		"minlength": 8,
		"autocomplete": "new-password",
		"hint": "At least 8 characters",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Confirm password",
		"name": "password2",
		"type": "password",
		"required": true,
		"minlength": 8,
		"autocomplete": "new-password",
		"class": "half",
		"data-astro-cid-xlvgpehe": true
	})} </div> <fieldset class="otp-channel rg-channel" data-astro-cid-xlvgpehe> <legend class="otp-channel-label" data-astro-cid-xlvgpehe>Verify your mobile / email with a code sent by</legend> <div class="otp-channel-grid" data-astro-cid-xlvgpehe> <label class="otp-choice" data-astro-cid-xlvgpehe><input type="radio" name="otpChannel" value="sms"${addAttribute(channel === "sms", "checked")} data-astro-cid-xlvgpehe> SMS</label> <label class="otp-choice" data-astro-cid-xlvgpehe><input type="radio" name="otpChannel" value="email"${addAttribute(channel === "email", "checked")} data-astro-cid-xlvgpehe> Gmail</label> <label class="otp-choice" data-astro-cid-xlvgpehe><input type="radio" name="otpChannel" value="both"${addAttribute(channel === "both", "checked")} data-astro-cid-xlvgpehe> Both</label> </div> </fieldset> <label class="rg-agree" data-astro-cid-xlvgpehe> <input type="checkbox" name="agree" required data-astro-cid-xlvgpehe> <span data-astro-cid-xlvgpehe>
I confirm these details are correct and agree to ship orders within 48 hours, keep my stock up to date, and follow the
<a href="/terms-and-conditions" target="_blank" rel="noopener" data-astro-cid-xlvgpehe>Virnobyte terms</a>.
</span> </label> <button class="btn sh-primary rg-submit" type="submit" data-astro-cid-xlvgpehe>Continue to verification ${renderComponent($$result, "Icon", $$Icon, {
		"name": "arrow",
		"size": 18,
		"data-astro-cid-xlvgpehe": true
	})}</button> </section> </form> <p class="rg-signin" data-astro-cid-xlvgpehe>Already a seller? <a href="/vendor/login" data-astro-cid-xlvgpehe>Sign in to Seller Hub</a></p> </div>`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/register.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/register.astro";
var $$url = "/vendor/register.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/register@_@astro
var page = () => register_exports;
//#endregion
export { page };
