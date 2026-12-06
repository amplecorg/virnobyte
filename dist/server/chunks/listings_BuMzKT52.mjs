import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { i as get, l as txImmediate, r as db } from "./db_DPblbZ2g.mjs";
import { u as slugify } from "./format_6aaLy6w7.mjs";
import { v as setStock, y as setTracking } from "./stock_BHjY6inj.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { t as $$Admin } from "./Admin_B9BJdtJ2.mjs";
import { t as $$InventoryNav } from "./InventoryNav_DIQBbrll.mjs";
import { n as when } from "./format_DKM6ep4K.mjs";
import { a as listingRequests, i as listingRequest, n as catalogCategories } from "./seller_DzyPhkSM.mjs";
import { r as mailListingDecision } from "./marketplace-mail_8yexgRn7.mjs";
//#region src/lib/inventory/listings-admin.ts
/**
* Admin review of vendor-submitted products. Approving creates a normal `products` row (so the shop,
* cart, checkout and invoices need no changes), starts inventory tracking for it, and adds it to the
* vendor's stock at their supply price. Retail price and MRP are set by the admin here.
*/
function uniqueSlug(base) {
	const d = db();
	const root = slugify(base).slice(0, 70).replace(/-+$/, "") || "product";
	let slug = root;
	for (let n = 2; d.prepare("SELECT 1 FROM products WHERE slug = ?").get(slug); n++) slug = `${root}-${n}`;
	return slug;
}
function approveListing(id, input, actor) {
	const d = db();
	if (!d) throw new Error("Database unavailable.");
	const r = listingRequest(id);
	if (!r) throw new Error("That listing no longer exists.");
	if (r.status !== "PENDING") throw new Error("This listing has already been reviewed.");
	const name = input.name.trim() || r.name;
	if (!(input.price > 0)) throw new Error("Set the selling price customers will pay.");
	if (input.mrp != null && input.mrp < input.price) throw new Error("MRP cannot be lower than the selling price.");
	const slug = input.slug.trim() ? uniqueSlug(input.slug) : uniqueSlug(name);
	const src = d.prepare("SELECT id, name, active FROM inv_sources WHERE id = ? AND kind = 'vendor'").get(r.source_id);
	if (!src) throw new Error("The vendor for this listing no longer exists.");
	let productId = 0;
	txImmediate(() => {
		const res = d.prepare(`INSERT INTO products (slug, name, category, summary, price, mrp, condition, image, images, warranty, hsn, gst_rate, in_stock, published, sort)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, 0)`).run(slug, name, input.category.trim() || r.category, input.summary.trim(), Math.round(input.price), input.mrp == null ? null : Math.round(input.mrp), r.condition || "New", r.images[0] || "", JSON.stringify(r.images), input.warranty.trim(), input.hsn.replace(/\D/g, ""), Number(input.gst_rate) || 0);
		productId = Number(res.lastInsertRowid);
		d.prepare("UPDATE inv_listing_requests SET status = 'APPROVED', product_id = ?, reviewed_at = datetime('now'), reviewed_by = ?, review_note = '' WHERE id = ?").run(productId, actor, id);
	});
	setTracking(productId, true);
	setStock(src.id, [{
		productId,
		qty: r.qty,
		sku: r.sku
	}], "SET", actor, "Approved vendor listing");
	d.prepare("UPDATE inv_stock SET price = ? WHERE source_id = ? AND product_id = ?").run(r.supply_price, src.id, productId);
	return {
		productId,
		slug
	};
}
function rejectListing(id, note, actor) {
	if (!note.trim()) throw new Error("Add a reason so the vendor knows what to fix.");
	if (!(db()?.prepare("UPDATE inv_listing_requests SET status = 'REJECTED', review_note = ?, reviewed_at = datetime('now'), reviewed_by = ? WHERE id = ? AND status = 'PENDING'").run(note.trim().slice(0, 400), actor, id))?.changes) throw new Error("This listing has already been reviewed.");
}
//#endregion
//#region src/pages/admin/inventory/listings.astro
var listings_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Listings,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Listings = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Listings;
	const admin = Astro.locals.user;
	const actor = `Admin: ${admin.name || admin.email}`;
	const sp = Astro.url.searchParams;
	const status = [
		"PENDING",
		"APPROVED",
		"REJECTED"
	].includes(sp.get("status") ?? "") ? sp.get("status") : "PENDING";
	const openId = Number(sp.get("id")) || 0;
	let flash = "";
	let error = "";
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		const str = (k) => String(f.get(k) ?? "").trim();
		const num = (k) => str(k) === "" ? null : Math.round(Number(str(k).replace(/[,\s₹]/g, "")));
		const id = Number(str("id"));
		const req = listingRequest(id);
		const vendor = req ? get("SELECT name, email FROM inv_sources WHERE id = ?", req.source_id) : void 0;
		try {
			if (str("_action") === "approve") {
				const res = approveListing(id, {
					name: str("name"),
					slug: str("slug"),
					category: str("category"),
					summary: str("summary"),
					price: num("price") ?? 0,
					mrp: num("mrp"),
					hsn: str("hsn"),
					gst_rate: num("gst_rate") ?? 0,
					warranty: str("warranty")
				}, actor);
				if (vendor) mailListingDecision(vendor.email, str("name") || req.name, true, "", res.slug);
				flash = `Approved — the product is live and in ${vendor?.name ?? "the vendor"}'s inventory.`;
			} else if (str("_action") === "reject") {
				rejectListing(id, str("review_note"), actor);
				if (vendor) mailListingDecision(vendor.email, req.name, false, str("review_note"));
				flash = "Rejected. The vendor has been told what to fix.";
			}
		} catch (e) {
			error = e.message;
		}
	}
	const rows = listingRequests(null, status);
	const open = openId ? listingRequest(openId) : rows.find((r) => r.status === "PENDING");
	const openVendor = open ? get("SELECT id, name, gstin, city FROM inv_sources WHERE id = ?", open.source_id) : void 0;
	const categories = catalogCategories();
	const inr = (n) => n == null ? "—" : `₹${n.toLocaleString("en-IN")}`;
	const pendingCount = get("SELECT COUNT(*) AS n FROM inv_listing_requests WHERE status = 'PENDING'")?.n ?? 0;
	return renderTemplate`${renderComponent($$result, "Admin", $$Admin, {
		"title": "Vendor listings",
		"active": "vendors"
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="inv"> <div class="page-head"> <div> <h1>Vendor listings</h1> <p>New products vendors want to sell. Approving publishes the product at the price you set and adds it to that vendor's stock.</p> </div> </div> ${renderComponent($$result, "InventoryNav", $$InventoryNav, { "active": "listings" })} ${flash && renderTemplate`<p class="alert alert--ok" role="status" style="margin-bottom:14px">${flash}</p>`} ${error && renderTemplate`<p class="alert alert--error" role="alert" style="margin-bottom:14px">${error}</p>`} <nav class="tabs" aria-label="Status" style="margin-bottom:14px"> ${[
		["PENDING", `To review (${pendingCount})`],
		["APPROVED", "Approved"],
		["REJECTED", "Rejected"]
	].map(([k, l]) => renderTemplate`<a${addAttribute(`/admin/inventory/listings?status=${k}`, "href")}${addAttribute(k === status ? "true" : void 0, "aria-current")}>${l}</a>`)} </nav> ${open && openVendor && renderTemplate`<section class="panel" style="border-color:#93c5fd"> <div class="panel-head"> <h2>${open.name}</h2> <span class="small muted">
from <a${addAttribute(`/admin/inventory/sources/${openVendor.id}`, "href")}>${openVendor.name}</a> · ${openVendor.city} · ${openVendor.gstin || "no GSTIN"} · ${when(open.created_at)} </span> </div> <div class="btn-row" style="margin:10px 0"> ${open.images.map((u) => renderTemplate`<a${addAttribute(u, "href")} target="_blank" rel="noopener"><img${addAttribute(u, "src")} alt="" style="width:96px;height:96px;object-fit:cover;border-radius:8px;border:1px solid var(--line)"></a>`)} </div> <p class="small">
Brand ${open.brand || "—"} · ${open.condition} · Vendor price <b>${inr(open.supply_price)}</b> · Suggested ${inr(open.price)} · MRP ${inr(open.mrp)} · GST ${open.gst_rate}% · HSN ${open.hsn || "—"} · ${open.qty} units · SKU ${open.sku || "—"} </p> ${open.specs && renderTemplate`<pre class="small" style="white-space:pre-wrap;background:#f8fafc;padding:10px;border-radius:8px;margin:8px 0">${open.specs}</pre>`} ${open.status === "PENDING" ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <form method="post"> <input type="hidden" name="_action" value="approve"> <input type="hidden" name="id"${addAttribute(open.id, "value")}> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"label": "Product name on the store",
		"name": "name",
		"required": true,
		"value": open.name
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "URL slug (blank = from name)",
		"name": "slug",
		"value": ""
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Category",
		"name": "category",
		"type": "select",
		"value": open.category,
		"options": categories.includes(open.category) ? categories : [open.category, ...categories]
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Selling price ₹ (customer pays)",
		"name": "price",
		"type": "number",
		"min": 1,
		"step": 1,
		"required": true,
		"value": open.price ?? "",
		"hint": `Vendor price ${inr(open.supply_price)} — keep your margin above it`
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "MRP ₹",
		"name": "mrp",
		"type": "number",
		"min": 1,
		"step": 1,
		"value": open.mrp ?? ""
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "GST %",
		"name": "gst_rate",
		"type": "number",
		"min": 0,
		"max": 28,
		"value": open.gst_rate
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "HSN",
		"name": "hsn",
		"value": open.hsn
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Warranty",
		"name": "warranty",
		"value": open.warranty
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Summary shown on the store",
		"name": "summary",
		"type": "textarea",
		"rows": 5,
		"value": [open.summary, open.specs].filter(Boolean).join("\n\n")
	})} </div> <button class="btn" type="submit" style="margin-top:12px">Approve &amp; publish</button> </form> <form method="post" class="inline-form" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)"> <input type="hidden" name="_action" value="reject"> <input type="hidden" name="id"${addAttribute(open.id, "value")}> <div class="field"> <label for="rj">Reason (sent to the vendor)</label> <input id="rj" name="review_note" required placeholder="e.g. Photos are blurry; add the exact model number"> </div> <button class="btn btn--ghost" type="submit">Reject</button> </form> ` })}` : renderTemplate`<p class="small"> ${open.status === "APPROVED" ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`Approved ${when(open.reviewed_at)} → <a${addAttribute(`/admin/inventory/products/${open.product_id}`, "href")}>product #${open.product_id}</a>` })}` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`Rejected ${when(open.reviewed_at)}: ${open.review_note}` })}`} </p>`} </section>`} <div class="table-wrap"> <table class="tbl"> <thead> <tr> <th scope="col">Product</th> <th scope="col">Vendor</th> <th scope="col" class="num">Vendor price</th> <th scope="col" class="num">Units</th> <th scope="col">Submitted</th> </tr> </thead> <tbody> ${rows.length ? rows.map((r) => renderTemplate`<tr> <td><a class="row-link"${addAttribute(`/admin/inventory/listings?status=${status}&id=${r.id}`, "href")}>${r.name}</a><div class="small muted">${r.category}</div></td> <td>${r.vendor_name}</td> <td class="num">${inr(r.supply_price)}</td> <td class="num">${r.qty}</td> <td class="small">${when(r.created_at)}</td> </tr>`) : renderTemplate`<tr><td colspan="5" class="muted">Nothing here.</td></tr>`} </tbody> </table> </div> </div> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/admin/inventory/listings.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/admin/inventory/listings.astro";
var $$url = "/admin/inventory/listings.html";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/inventory/listings@_@astro
var page = () => listings_exports;
//#endregion
export { page };
