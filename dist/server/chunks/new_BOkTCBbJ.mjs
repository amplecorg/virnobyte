import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { t as $$Vendor } from "./Vendor_Dk5V_ip5.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { v as vendorFromCookies } from "./vendor_B1PRzamD.mjs";
import { d as sellerCounts, m as vendorProduct, n as catalogCategories, p as upsertVendorProduct } from "./seller_DzyPhkSM.mjs";
import { c as saveVideoUpload, s as saveUpload } from "./forms_Cv_PjYv9.mjs";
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
	const editing = vendor && editId ? vendorProduct(vendor.id, editId) : void 0;
	if (editId && vendor && !editing) return Astro.redirect("/vendor/products", 303);
	let error = "";
	let v = editing ? { ...editing } : {
		condition: "New",
		gst_rate: 18,
		qty: 1,
		video: ""
	};
	let images = editing?.images ?? [];
	if (vendor && Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		v = Object.fromEntries([...f.entries()].filter(([, x]) => typeof x === "string"));
		try {
			images = JSON.parse(String(f.get("images_json") ?? "[]")).filter((u) => typeof u === "string" && u.trim());
		} catch {
			images = [];
		}
		try {
			const files = f.getAll("photos").filter((x) => x instanceof File && x.size > 0);
			for (const file of files) {
				const isVid = file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
				images.push(isVid ? await saveVideoUpload(file, String(v.name || "vendor-video")) : await saveUpload(file, String(v.name || "vendor-product")));
			}
			const res = upsertVendorProduct(vendor, v, images, editing ? editing.id : 0);
			return Astro.redirect(`/vendor/products?saved=${res.productId}`, 303);
		} catch (e) {
			error = e.message;
		}
	}
	const categories = vendor ? catalogCategories() : [];
	const allCats = [.../* @__PURE__ */ new Set([...[
		"Laptops",
		"Desktops",
		"Keyboards & Mice",
		"Components",
		"CCTV",
		"Networking",
		"Power backup",
		"Printers",
		"Accessories"
	], ...categories])];
	const counts = vendor ? sellerCounts(vendor.id) : null;
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": editing ? `Edit #${editing.id}` : "Add product",
		"vendorName": vendor?.name,
		"active": "listings",
		"toShip": counts?.toShip,
		"data-astro-cid-ptkzio45": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="sh-head" data-astro-cid-ptkzio45> <div data-astro-cid-ptkzio45> <a class="back-btn" href="/vendor/products" data-astro-cid-ptkzio45>My Products</a> <h1 data-astro-cid-ptkzio45>${editing ? `Edit product #${editing.id}` : "Add a product to your inventory"}</h1> <p data-astro-cid-ptkzio45>Upload product images (drag to reorder sequence) and video, and set your selling price. Your product appears on the main website Products page.</p> </div> </div> ${error && renderTemplate`<p class="alert alert--error" role="alert" style="margin-bottom:14px" data-astro-cid-ptkzio45>${error}</p>`}<form method="post" enctype="multipart/form-data" class="sh-card" id="vendor-product-form" data-astro-cid-ptkzio45> <h2 data-astro-cid-ptkzio45>Product details</h2> <div class="form-grid" data-astro-cid-ptkzio45> ${renderComponent($$result, "Field", $$Field, {
		"label": "Product name",
		"name": "name",
		"required": true,
		"value": v.name,
		"placeholder": "e.g. Lenovo ThinkPad E14 Gen 5, i5-1335U, 16GB, 512GB SSD",
		"hint": "Brand, model and key specification",
		"data-astro-cid-ptkzio45": true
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
		}, ...allCats.map((c) => ({
			value: c,
			label: c
		}))],
		"data-astro-cid-ptkzio45": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Condition",
		"name": "condition",
		"type": "select",
		"value": v.condition === "Refurbished" ? "Preowned product and Tested" : v.condition,
		"options": [
			"New",
			"Preowned product and Tested",
			"Open box",
			"Used"
		],
		"data-astro-cid-ptkzio45": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Warranty",
		"name": "warranty",
		"value": v.warranty,
		"placeholder": "e.g. 1 year manufacturer warranty",
		"data-astro-cid-ptkzio45": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Your SKU (optional)",
		"name": "sku",
		"value": v.sku,
		"placeholder": "e.g. VND-TP-E14",
		"data-astro-cid-ptkzio45": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Highlights &amp; specifications",
		"name": "summary",
		"type": "textarea",
		"rows": 5,
		"value": v.summary,
		"hint": "One bullet point per line (shown on the product page, just like the main website)",
		"data-astro-cid-ptkzio45": true
	})} </div> <h2 style="margin-top:22px" data-astro-cid-ptkzio45>Product photos &amp; videos</h2> <div class="multi-img-field" data-vendor-gallery data-astro-cid-ptkzio45> <input type="hidden" name="images_json" id="images_json"${addAttribute(JSON.stringify(images), "value")} data-astro-cid-ptkzio45> <div class="current-gallery-wrap" data-astro-cid-ptkzio45> <div class="gallery-header" data-astro-cid-ptkzio45> <strong data-astro-cid-ptkzio45>Current media (<span data-current-count data-astro-cid-ptkzio45>${images.length}</span>)</strong> <span class="small muted" data-astro-cid-ptkzio45>Drag photos &amp; videos to change sequence — add as many as you want.</span> </div> <div class="current-gallery" data-gallery data-astro-cid-ptkzio45> ${images.map((src, idx) => {
		const isVid = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src);
		return renderTemplate`<div class="gallery-item"${addAttribute(src, "data-src")}${addAttribute(idx, "data-index")} draggable="true" data-astro-cid-ptkzio45> <div class="img-wrap" data-astro-cid-ptkzio45> ${isVid ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <video${addAttribute(src, "src")} muted preload="metadata" playsinline style="width:100%;height:100%;object-fit:cover;pointer-events:none;background:#000;" data-astro-cid-ptkzio45></video> <span class="video-badge" data-astro-cid-ptkzio45>▶ Video</span> ` })}` : renderTemplate`<img${addAttribute(src, "src")} alt="" loading="lazy" data-astro-cid-ptkzio45>`} ${idx === 0 && !isVid && renderTemplate`<span class="cover-badge" data-astro-cid-ptkzio45>★ Cover</span>`} </div> <div class="item-bar" data-astro-cid-ptkzio45> ${idx > 0 ? renderTemplate`<button type="button" class="action-btn action-cover" title="Make this first" data-astro-cid-ptkzio45>Set First</button>` : renderTemplate`<span class="cover-label" data-astro-cid-ptkzio45>Primary</span>`} <button type="button" class="action-btn action-del" title="Remove item" aria-label="Remove item" data-astro-cid-ptkzio45>✕</button> </div> </div>`;
	})} </div> <p class="empty-hint" data-empty-hint${addAttribute(images.length > 0 ? "display:none;" : "display:block;", "style")} data-astro-cid-ptkzio45>
No photos or videos uploaded yet. Drag &amp; drop or select files below.
</p> </div> <div class="upload-progress-wrap" data-upload-progress style="display:none;" data-astro-cid-ptkzio45> <div class="progress-bar-track" data-astro-cid-ptkzio45> <div class="progress-bar-fill" data-progress-fill data-astro-cid-ptkzio45></div> </div> <div class="progress-status-row" data-astro-cid-ptkzio45> <span class="progress-status-text" data-progress-text data-astro-cid-ptkzio45>Uploading media...</span> <span class="progress-percent" data-progress-percent data-astro-cid-ptkzio45>0%</span> </div> </div> <div class="drop-zone" data-drop-zone data-astro-cid-ptkzio45> <input type="file" name="photos" id="vendor-photos-input" class="multi-file-input" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" data-astro-cid-ptkzio45> <div class="drop-zone-content" data-astro-cid-ptkzio45> <svg class="drop-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" data-astro-cid-ptkzio45> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" data-astro-cid-ptkzio45></path> <polyline points="17 8 12 3 7 8" data-astro-cid-ptkzio45></polyline> <line x1="12" y1="3" x2="12" y2="15" data-astro-cid-ptkzio45></line> </svg> <p class="drop-title" data-astro-cid-ptkzio45><strong data-astro-cid-ptkzio45>Click to upload photos or videos</strong> or drag &amp; drop</p> <p class="drop-sub" data-astro-cid-ptkzio45>Multiple JPG/PNG/WebP images &amp; MP4/WebM/MOV videos · No limit</p> </div> </div> </div> <h2 style="margin-top:22px" data-astro-cid-ptkzio45>Pricing, tax &amp; stock</h2> <div class="form-grid" data-astro-cid-ptkzio45> ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Selling price (₹)",
		"name": "price",
		"type": "number",
		"min": 1,
		"step": 1,
		"required": true,
		"value": v.price,
		"hint": "Price shown to customers on the main website",
		"data-astro-cid-ptkzio45": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "MRP (₹, optional)",
		"name": "mrp",
		"type": "number",
		"min": 1,
		"step": 1,
		"value": v.mrp,
		"hint": "Crossed-out MRP if higher than selling price",
		"data-astro-cid-ptkzio45": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Units in stock",
		"name": "qty",
		"type": "number",
		"min": 0,
		"step": 1,
		"required": true,
		"value": v.qty,
		"data-astro-cid-ptkzio45": true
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
		})),
		"data-astro-cid-ptkzio45": true
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "HSN code (optional)",
		"name": "hsn",
		"value": v.hsn,
		"placeholder": "e.g. 8471",
		"inputmode": "numeric",
		"data-astro-cid-ptkzio45": true
	})} </div> <div class="btn-row" style="margin-top:18px" data-astro-cid-ptkzio45> <button class="btn sh-primary" type="submit" data-astro-cid-ptkzio45>${editing ? "Save product" : "Publish product"}</button> <a class="btn btn--ghost" href="/vendor/products" data-astro-cid-ptkzio45>Cancel</a> </div> </form> ` })}${renderScript($$result, "C:/Programming section/virnobyte/src/pages/vendor/products/new.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/products/new.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/products/new.astro";
var $$url = "/vendor/products/new.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/products/new@_@astro
var page = () => new_exports;
//#endregion
export { page };
