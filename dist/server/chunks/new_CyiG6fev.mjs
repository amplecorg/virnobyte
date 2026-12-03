import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { t as $$Vendor } from "./Vendor_CKhR_sqM.mjs";
import { p as vendorFromCookies } from "./vendor_BGrcVqGG.mjs";
import { t as $$Field } from "./Field_DozAohjX.mjs";
import { h as submitListing, o as listingRequest, p as sellerCounts, r as catalogCategories } from "./seller_BMzs7HGI.mjs";
import { i as mailListingSubmitted } from "./marketplace-mail_Dz0ckN-m.mjs";
import { o as saveUpload } from "./forms_DuPotuFn.mjs";
//#region src/pages/vendor/products/new.astro
var new_exports = /* @__PURE__ */ __exportAll({
	default: () => $$New,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$New = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$New;
	const vendor = vendorFromCookies(Astro.cookies);
	const editId = Number(Astro.url.searchParams.get("edit")) || 0;
	const editing = vendor && editId ? listingRequest(editId, vendor.id) : void 0;
	if (editing?.status === "APPROVED") return Astro.redirect("/vendor/products", 303);
	let error = "";
	let v = editing ? { ...editing } : {
		condition: "New",
		gst_rate: 18,
		qty: 1
	};
	let images = editing?.images ?? [];
	if (vendor && Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		v = Object.fromEntries([...f.entries()].filter(([, x]) => typeof x === "string"));
		try {
			images = JSON.parse(String(f.get("keep_images") ?? "[]")).filter((u) => typeof u === "string" && u.startsWith("/uploads/"));
		} catch {
			images = [];
		}
		try {
			const files = f.getAll("photos").filter((x) => x instanceof File && x.size > 0);
			if (images.length + files.length > 6) throw new Error("Add up to 6 photos.");
			for (const file of files) images.push(await saveUpload(file, String(v.name || "vendor-product")));
			const id = submitListing(vendor, v, images, editing ? editing.id : 0);
			mailListingSubmitted(vendor.name, String(v.name), id);
			return Astro.redirect("/vendor/products?submitted=1", 303);
		} catch (e) {
			error = e.message;
		}
	}
	const categories = vendor ? catalogCategories() : [];
	const counts = vendor ? sellerCounts(vendor.id) : null;
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": editing ? "Edit listing" : "New listing",
		"vendorName": vendor?.name,
		"active": "listings",
		"toShip": counts?.toShip
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="sh-head"> <div> <a class="small" href="/vendor/products">← Listings</a> <h1>${editing ? "Edit listing" : "Create a new listing"}</h1> <p>Give clear, honest details and real photos. Virnobyte sets the final store price; your price is what we pay you per unit.</p> </div> </div> ${editing?.status === "REJECTED" && editing.review_note && renderTemplate`<p class="alert alert--error" style="margin-bottom:14px">Reviewer note: ${editing.review_note}</p>`}${error && renderTemplate`<p class="alert alert--error" role="alert" style="margin-bottom:14px">${error}</p>`}<form method="post" enctype="multipart/form-data" class="sh-card"> <h2>Product</h2> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Product name",
		"name": "name",
		"required": true,
		"value": v.name,
		"placeholder": "e.g. Lenovo ThinkPad E14 Gen 5, i5-1335U, 16GB, 512GB SSD",
		"hint": "Brand, model and key spec"
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Category",
		"name": "category",
		"type": "select",
		"required": true,
		"value": v.category,
		"options": [{
			value: "",
			label: "Choose…"
		}, ...categories]
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Brand",
		"name": "brand",
		"value": v.brand
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Condition",
		"name": "condition",
		"type": "select",
		"value": v.condition,
		"options": [
			"New",
			"Refurbished",
			"Open box",
			"Used"
		]
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Warranty",
		"name": "warranty",
		"value": v.warranty,
		"placeholder": "e.g. 1 year manufacturer warranty"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Short description",
		"name": "summary",
		"type": "textarea",
		"rows": 2,
		"value": v.summary,
		"hint": "One or two lines customers see first"
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Specifications",
		"name": "specs",
		"type": "textarea",
		"rows": 5,
		"value": v.specs,
		"hint": "One spec per line, e.g. RAM: 16 GB DDR4"
	})} </div> <h2 style="margin-top:18px">Photos</h2> ${images.length > 0 && renderTemplate`<div class="btn-row" style="margin-bottom:10px"> ${images.map((u) => renderTemplate`<label style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px"> <img class="sh-thumb"${addAttribute(u, "src")} alt="" style="width:72px;height:72px"> <span><input type="checkbox" data-keep${addAttribute(u, "value")} checked> keep</span> </label>`)} </div>`} <input type="hidden" name="keep_images" id="keep_images"${addAttribute(JSON.stringify(images), "value")}> <input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple> <p class="small muted" style="margin-top:6px">Up to 6 photos, JPG/PNG/WebP. Plain background, the real product, no watermarks.</p> <h2 style="margin-top:18px">Price, tax &amp; stock</h2> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Your price per unit (₹, incl. GST)",
		"name": "supply_price",
		"type": "number",
		"min": 1,
		"step": 1,
		"required": true,
		"value": v.supply_price,
		"hint": "What Virnobyte pays you. Shown on your supply invoice."
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Suggested selling price (₹)",
		"name": "price",
		"type": "number",
		"min": 1,
		"step": 1,
		"value": v.price,
		"hint": "Optional — Virnobyte decides the final price"
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "MRP (₹)",
		"name": "mrp",
		"type": "number",
		"min": 1,
		"step": 1,
		"value": v.mrp
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "GST rate",
		"name": "gst_rate",
		"type": "select",
		"value": String(v.gst_rate ?? 18),
		"options": [
			"0",
			"5",
			"12",
			"18",
			"28"
		].map((r) => ({
			value: r,
			label: `${r}%`
		}))
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "HSN code",
		"name": "hsn",
		"value": v.hsn,
		"placeholder": "e.g. 8471",
		"inputmode": "numeric"
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Units available",
		"name": "qty",
		"type": "number",
		"min": 0,
		"step": 1,
		"required": true,
		"value": v.qty
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Your SKU",
		"name": "sku",
		"value": v.sku
	})} </div> <div class="btn-row" style="margin-top:18px"> <button class="btn sh-primary" type="submit">${editing ? "Resubmit for review" : "Submit for review"}</button> <a class="btn btn--ghost" href="/vendor/products">Cancel</a> </div> </form> ` })}${renderScript($$result, "C:/Programming section/virnobyte/src/pages/vendor/products/new.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/products/new.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/products/new.astro";
var $$url = "/vendor/products/new.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/products/new@_@astro
var page = () => new_exports;
//#endregion
export { page };
