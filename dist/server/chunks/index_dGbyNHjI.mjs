import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as $$Vendor } from "./Vendor_CnHm_TO7.mjs";
import { p as vendorFromCookies } from "./vendor_CzHM7gX_.mjs";
import { c as removeListing, d as sellerCounts, h as vendorProducts } from "./seller_B2tCJTVQ.mjs";
//#region src/pages/vendor/products/index.astro
var products_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const vendor = vendorFromCookies(Astro.cookies);
	const savedId = Astro.url.searchParams.get("saved");
	let flash = savedId ? `Product #${savedId} saved and published to the website.` : "";
	let error = "";
	if (vendor && Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		try {
			if (f.get("_action") === "remove") {
				removeListing(vendor, Number(f.get("id")));
				flash = "Product removed from your inventory and hidden from the store.";
			}
		} catch (e) {
			error = e.message;
		}
	}
	const rows = vendor ? vendorProducts(vendor.id) : [];
	const counts = vendor ? sellerCounts(vendor.id) : null;
	const inr = (n) => n == null ? "—" : `₹${n.toLocaleString("en-IN")}`;
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": "My Products",
		"vendorName": vendor?.name,
		"active": "listings",
		"toShip": counts?.toShip
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="sh-head"> <div> <h1>My products</h1> <p>Your own product catalogue. Products you add here appear on the main website Products page with your images and pricing, tracked by Product ID.</p> </div> <a class="btn btn--sm sh-primary" href="/vendor/products/new">+ Add product</a> </div> ${flash && renderTemplate`<p class="alert alert--ok" role="status" style="margin-bottom:14px">${flash}</p>`}${error && renderTemplate`<p class="alert alert--error" role="alert" style="margin-bottom:14px">${error}</p>`}${rows.length ? renderTemplate`<section class="sh-card" style="padding:0;overflow:hidden"> <table class="sh-inv"> <thead> <tr> <th style="width:76px"><span class="sr-only">Photo</span></th> <th>Product ID</th> <th>Product</th> <th class="num">Selling price</th> <th class="num">MRP</th> <th class="num">Stock</th> <th>Status</th> <th><span class="sr-only">Actions</span></th> </tr> </thead> <tbody> ${rows.map((r) => renderTemplate`<tr> <td class="sh-c-img">${r.images[0] ? renderTemplate`<img class="sh-thumb"${addAttribute(r.images[0], "src")} alt="" loading="lazy">` : renderTemplate`<span class="sh-thumb empty">—</span>`}</td> <td><code>#${r.id}</code></td> <td> <div class="sh-item-name">${r.name}</div> <div class="sh-meta">${r.category} · ${r.condition}${r.sku ? ` · SKU ${r.sku}` : ""}</div> </td> <td class="num"><strong>${inr(r.price)}</strong></td> <td class="num">${inr(r.mrp)}</td> <td class="num">${r.qty}</td> <td> <span${addAttribute(["sh-status", r.published && r.qty > 0 ? "active" : "out"], "class:list")}> ${r.published ? r.qty > 0 ? "Live" : "Out of stock" : "Hidden"} </span> </td> <td style="white-space:nowrap"> <a class="small"${addAttribute(`/products/${r.slug}`, "href")} target="_blank" rel="noopener">View</a> <span class="muted"> · </span> <a class="small"${addAttribute(`/vendor/products/new?edit=${r.id}`, "href")}>Edit</a> <form method="post" style="display:inline"${addAttribute(`Remove ${r.name} (#${r.id}) from the store?`, "data-confirm")}> <input type="hidden" name="_action" value="remove"> <input type="hidden" name="id"${addAttribute(r.id, "value")}> <button class="sh-linkbtn" style="color:#b91c1c;font-size:13px;margin-left:10px" type="submit">Remove</button> </form> </td> </tr>`)} </tbody> </table> </section>` : renderTemplate`<section class="sh-card sh-empty"> <b>No products yet</b>
Click “+ Add product” to upload your first product with images, price, and stock.
</section>`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/products/index.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/products/index.astro";
var $$url = "/vendor/products.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/products/index@_@astro
var page = () => products_exports;
//#endregion
export { page };
