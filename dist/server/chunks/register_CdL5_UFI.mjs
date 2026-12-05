import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { s as rateLimit } from "./auth_CT-1_pp_.mjs";
import { t as $$Vendor } from "./Vendor_CnHm_TO7.mjs";
import { a as registerSeller, n as cleanApplication, p as vendorFromCookies } from "./vendor_CzHM7gX_.mjs";
import { t as $$Field } from "./Field_DozAohjX.mjs";
import { n as mailApplicationReceived } from "./marketplace-mail_Dui76wHJ.mjs";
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
	let error = "";
	let done = null;
	let v = {};
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		v = Object.fromEntries([...f.entries()].filter(([, x]) => typeof x === "string"));
		if (String(f.get("website") ?? "")) done = {
			name: v.name ?? "",
			email: v.email ?? ""
		};
		else if (!rateLimit(`vendor-register:${Astro.clientAddress}`, 5, 36e5)) error = "Too many applications from this connection. Please try again in an hour.";
		else if (f.get("agree") !== "on") error = "Please accept the seller terms to continue.";
		else try {
			const app = cleanApplication(v);
			const { id } = registerSeller(app);
			mailApplicationReceived({
				id,
				name: app.name,
				contact_name: app.contact_name,
				email: app.email,
				phone: app.phone,
				city: app.city,
				gstin: app.gstin
			});
			done = {
				name: app.name,
				email: app.email
			};
		} catch (e) {
			error = e.message;
		}
	}
	delete v.password;
	delete v.password2;
	Astro.response.headers.set("X-Robots-Tag", "noindex, nofollow");
	Astro.response.headers.set("Cache-Control", "private, no-store");
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": "Become a seller",
		"isLoginPage": true
	}, { "default": ($$result) => renderTemplate`${done ? renderTemplate`${maybeRenderHead($$result)}<section class="sh-card" style="max-width:620px;margin:32px auto;text-align:center;padding:32px"> <div style="font-size:42px;line-height:1">✅</div> <h1 style="font-size:1.4rem;margin:12px 0 8px">Application received</h1> <p>
Thank you! <b>${done.name}</b> is now under review. We will email <b>${done.email}</b> within 1–2 working days once your
          Seller Hub account is approved.
</p> <p class="small muted" style="margin-top:14px">After approval, sign in at <a href="/vendor/login">/vendor/login</a> with your email and password.</p> </section>` : renderTemplate`<div style="max-width:860px;margin:24px auto"> <div class="sh-head"> <div> <h1>Sell on Virnobyte</h1> <p>Reach business and home customers across India. List your products, we bring the orders — you pack and ship.</p> </div> <a class="btn btn--sm btn--ghost" href="/vendor/login">Already a seller? Sign in</a> </div> <div class="sh-metrics" style="margin-bottom:18px"> <div class="sh-metric"><span>Step 1</span><b style="font-size:1.05rem">Apply</b><small>Business &amp; tax details</small></div> <div class="sh-metric"><span>Step 2</span><b style="font-size:1.05rem">Get approved</b><small>Usually 1–2 working days</small></div> <div class="sh-metric"><span>Step 3</span><b style="font-size:1.05rem">List products</b><small>Set stock and your price</small></div> <div class="sh-metric"><span>Step 4</span><b style="font-size:1.05rem">Ship &amp; get paid</b><small>Invoice issued on delivery</small></div> </div> ${error && renderTemplate`<p class="alert alert--error" role="alert" style="margin-bottom:14px">${error}</p>`} <form method="post" class="sh-card"${addAttribute(false, "novalidate")}> <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px"> <h2>Business details</h2> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Store / brand name",
		"name": "name",
		"required": true,
		"value": v.name,
		"hint": "Shown to Virnobyte staff and on your invoices"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Registered legal name",
		"name": "legal_name",
		"value": v.legal_name,
		"hint": "As on GST / PAN (if different)"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Contact person",
		"name": "contact_name",
		"required": true,
		"value": v.contact_name,
		"autocomplete": "name"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Mobile number",
		"name": "phone",
		"type": "tel",
		"required": true,
		"value": v.phone,
		"autocomplete": "tel",
		"inputmode": "tel"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Email",
		"name": "email",
		"type": "email",
		"required": true,
		"value": v.email,
		"autocomplete": "email",
		"hint": "You will sign in with this"
	})} </div> <h2 style="margin-top:18px">Pickup address</h2> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Address",
		"name": "address",
		"required": true,
		"value": v.address,
		"autocomplete": "street-address",
		"class": "span-2"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "City",
		"name": "city",
		"required": true,
		"value": v.city,
		"autocomplete": "address-level2"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "State",
		"name": "state",
		"type": "select",
		"required": true,
		"value": v.state || "Maharashtra",
		"options": STATES
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Pincode",
		"name": "pincode",
		"required": true,
		"value": v.pincode,
		"inputmode": "numeric",
		"pattern": "\\d{6}",
		"autocomplete": "postal-code"
	})} </div> <h2 style="margin-top:18px">Tax details</h2> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"label": "GSTIN",
		"name": "gstin",
		"value": v.gstin,
		"placeholder": "27ABCDE1234F1Z5",
		"hint": "Required for GST invoices. Leave blank only if you are not GST-registered."
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "PAN",
		"name": "pan",
		"value": v.pan,
		"placeholder": "ABCDE1234F",
		"hint": "Required if you have no GSTIN"
	})} </div> <h2 style="margin-top:18px">Payout details <span class="small muted" style="font-weight:400">(optional now, needed before your first payout)</span></h2> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Account holder / bank name",
		"name": "bank_name",
		"value": v.bank_name
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Account number",
		"name": "bank_account",
		"value": v.bank_account,
		"inputmode": "numeric",
		"autocomplete": "off"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "IFSC",
		"name": "bank_ifsc",
		"value": v.bank_ifsc,
		"placeholder": "HDFC0001234",
		"autocomplete": "off"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "UPI ID",
		"name": "upi_id",
		"value": v.upi_id,
		"placeholder": "name@bank",
		"autocomplete": "off"
	})} </div> <h2 style="margin-top:18px">Seller Hub password</h2> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Password",
		"name": "password",
		"type": "password",
		"required": true,
		"minlength": 8,
		"autocomplete": "new-password",
		"hint": "At least 8 characters"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Confirm password",
		"name": "password2",
		"type": "password",
		"required": true,
		"minlength": 8,
		"autocomplete": "new-password"
	})} </div> <label style="display:flex;gap:10px;align-items:flex-start;margin:16px 0;font-size:14px"> <input type="checkbox" name="agree" required style="margin-top:3px"> <span>
I confirm these details are correct and agree to ship orders within 48 hours, keep my stock up to date, and follow the
<a href="/terms-and-conditions" target="_blank" rel="noopener">Virnobyte terms</a>.
</span> </label> <button class="btn sh-primary" type="submit">Submit application</button> </form> </div>`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/register.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/register.astro";
var $$url = "/vendor/register.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/register@_@astro
var page = () => register_exports;
//#endregion
export { page };
