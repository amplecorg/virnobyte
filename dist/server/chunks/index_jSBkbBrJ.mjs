import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as $$Vendor } from "./Vendor_CKhR_sqM.mjs";
import { p as vendorFromCookies } from "./vendor_BGrcVqGG.mjs";
import { n as when } from "./format_DKM6ep4K.mjs";
import { g as withdrawListing, p as sellerCounts, s as listingRequests } from "./seller_BMzs7HGI.mjs";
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
	let flash = Astro.url.searchParams.get("submitted") ? "Listing submitted. Virnobyte reviews new products within 1–2 working days." : "";
	let error = "";
	if (vendor && Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		try {
			if (f.get("_action") === "withdraw") {
				withdrawListing(vendor, Number(f.get("id")));
				flash = "Listing withdrawn.";
			}
		} catch (e) {
			error = e.message;
		}
	}
	const rows = vendor ? listingRequests(vendor.id) : [];
	const counts = vendor ? sellerCounts(vendor.id) : null;
	const LABEL = {
		PENDING: "In review",
		APPROVED: "Live",
		REJECTED: "Needs changes"
	};
	const CLS = {
		PENDING: "low",
		APPROVED: "active",
		REJECTED: "out"
	};
	const inr = (n) => n == null ? "—" : `₹${n.toLocaleString("en-IN")}`;
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": "Listings",
		"vendorName": vendor?.name,
		"active": "listings",
		"toShip": counts?.toShip
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="sh-head"> <div> <h1>Product listings</h1> <p>Sell something that is not in the Virnobyte catalogue yet? Create a listing — once approved it goes live on the store and into your Inventory.</p> </div> <a class="btn btn--sm sh-primary" href="/vendor/products/new">+ New listing</a> </div> ${flash && renderTemplate`<p class="alert alert--ok" role="status" style="margin-bottom:14px">${flash}</p>`}${error && renderTemplate`<p class="alert alert--error" role="alert" style="margin-bottom:14px">${error}</p>`}${rows.length ? renderTemplate`<section class="sh-card" style="padding:0;overflow:hidden"> <table class="sh-inv"> <thead> <tr> <th style="width:76px"><span class="sr-only">Photo</span></th> <th>Product</th> <th>Status</th> <th class="num">Your price</th> <th class="num">Units</th> <th><span class="sr-only">Actions</span></th> </tr> </thead> <tbody> ${rows.map((r) => renderTemplate`<tr> <td class="sh-c-img">${r.images[0] ? renderTemplate`<img class="sh-thumb"${addAttribute(r.images[0], "src")} alt="" loading="lazy">` : renderTemplate`<span class="sh-thumb empty">—</span>`}</td> <td> <div class="sh-item-name">${r.name}</div> <div class="sh-meta">${r.category} · submitted ${when(r.created_at)}</div> ${r.status === "REJECTED" && r.review_note && renderTemplate`<div class="small" style="color:#b91c1c;margin-top:4px">Reviewer: ${r.review_note}</div>`} </td> <td><span${addAttribute(["sh-status", CLS[r.status]], "class:list")}>${LABEL[r.status]}</span></td> <td class="num">${inr(r.supply_price)}</td> <td class="num">${r.qty}</td> <td style="white-space:nowrap"> ${r.status === "APPROVED" ? renderTemplate`<a class="small" href="/vendor/inventory">In Inventory →</a>` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <a class="small"${addAttribute(`/vendor/products/new?edit=${r.id}`, "href")}>${r.status === "REJECTED" ? "Fix & resubmit" : "Edit"}</a> <form method="post" style="display:inline"${addAttribute(`Withdraw ${r.name}?`, "data-confirm")}> <input type="hidden" name="_action" value="withdraw"> <input type="hidden" name="id"${addAttribute(r.id, "value")}> <button class="sh-linkbtn" style="color:#b91c1c;font-size:13px;margin-left:10px" type="submit">Withdraw</button> </form> ` })}`} </td> </tr>`)} </tbody> </table> </section>` : renderTemplate`<section class="sh-card sh-empty"> <b>No listings yet</b>
Most products are already in the catalogue — add those from <a href="/vendor/inventory?add=1">Inventory → Add a product</a>. Use a new listing only for items we do not sell yet.
</section>`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/products/index.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/products/index.astro";
var $$url = "/vendor/products.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/products/index@_@astro
var page = () => products_exports;
//#endregion
export { page };
