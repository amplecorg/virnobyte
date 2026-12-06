import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { n as all } from "./db_DPblbZ2g.mjs";
import { s as num } from "./format_6aaLy6w7.mjs";
import { t as $$Admin } from "./Admin_B9BJdtJ2.mjs";
import { t as $$InventoryNav } from "./InventoryNav_DIQBbrll.mjs";
//#region src/pages/admin/inventory/products/index.astro
var products_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Index = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const sp = Astro.url.searchParams;
	const view = sp.get("view") ?? "all";
	const q = sp.get("q")?.trim() ?? "";
	const where = [];
	const params = [];
	if (view === "out") where.push("ip.tracked = 1 AND ip.available = 0");
	if (view === "low") where.push("ip.tracked = 1 AND ip.available <= ip.low_level");
	if (q) {
		const numId = Number(q.replace(/^#/, ""));
		if (Number.isInteger(numId) && numId > 0) {
			where.push("(p.id = ? OR p.name LIKE ? OR p.slug LIKE ? OR p.category LIKE ?)");
			params.push(numId, `%${q}%`, `%${q}%`, `%${q}%`);
		} else {
			where.push("(p.name LIKE ? OR p.slug LIKE ? OR p.category LIKE ?)");
			params.push(`%${q}%`, `%${q}%`, `%${q}%`);
		}
	}
	const rows = all(`SELECT p.id, p.name, p.slug, p.category, p.published, p.in_stock, p.vendor_source_id, vs.name AS vendor_name, ip.tracked, ip.available, ip.low_level,
     (SELECT group_concat(s.name || ': ' || st.qty, ' · ') FROM inv_stock st JOIN inv_sources s ON s.id = st.source_id WHERE st.product_id = p.id) AS breakdown,
     (SELECT COUNT(*) FROM inv_allocations a WHERE a.product_id = p.id AND a.status IN ('HELD','ASSIGNED','ACCEPTED')) AS open_lines
   FROM products p
   LEFT JOIN inv_products ip ON ip.product_id = p.id
   LEFT JOIN inv_sources vs ON vs.id = p.vendor_source_id
   ${where.length ? "WHERE " + where.join(" AND ") : ""}
   ORDER BY p.sort, p.id LIMIT 500`, ...params);
	const VIEWS = [
		["all", "All products"],
		["out", "Out of stock"],
		["low", "Low stock"]
	];
	const link = (v) => `/admin/inventory/products?view=${v}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
	return renderTemplate`${renderComponent($$result, "Admin", $$Admin, {
		"title": "Stock",
		"active": "inventory"
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="inv"> <div class="page-head"> <div> <h1>Stock</h1> <p>Live stock: a product is sold only while you or a vendor has free units. Orders take units off straight away and cancelled orders give them back.</p> </div> </div> ${renderComponent($$result, "InventoryNav", $$InventoryNav, { "active": "products" })} <div class="toolbar"> <nav class="tabs" aria-label="Show"> ${VIEWS.map(([v, label]) => renderTemplate`<a${addAttribute(link(v), "href")}${addAttribute(v === view ? "true" : void 0, "aria-current")}>${label}</a>`)} </nav> <form method="get" style="margin-left:auto;display:flex;gap:8px"> <input type="hidden" name="view"${addAttribute(view, "value")}> <input type="search" name="q"${addAttribute(q, "value")} placeholder="Search by Product ID (#12) or name" aria-label="Search products"> </form> </div> <div class="table-wrap"> ${rows.length ? renderTemplate`<table class="tbl"> <thead> <tr> <th scope="col">Product ID</th> <th scope="col">Product</th> <th scope="col" class="num">Available now</th> <th scope="col">Where the stock is</th> <th scope="col" class="num">Waiting to ship</th> <th scope="col">On the site</th> <th scope="col"><span class="sr-only">Actions</span></th> </tr> </thead> <tbody> ${rows.map((r) => renderTemplate`<tr> <td><code>#${r.id}</code></td> <td> <a class="row-link"${addAttribute(`/admin/inventory/products/${r.id}`, "href")}>${r.name}</a> ${r.vendor_name && renderTemplate`<div class="small muted">Vendor: ${r.vendor_name}</div>`} <div class="small muted">${r.category}${!r.published && " · hidden"}</div> </td> <td class="num"> ${r.available > 0 ? renderTemplate`<span${addAttribute(["pill", r.available <= r.low_level ? "warn" : "good"], "class:list")}>${num(r.available)}</span>` : renderTemplate`<span class="pill bad">0</span>`} </td> <td class="small">${r.breakdown || renderTemplate`<span class="muted">Nobody has stock yet</span>`}</td> <td class="num">${r.open_lines || ""}</td> <td>${r.in_stock ? "In stock" : renderTemplate`<span style="color:var(--danger)">Out of stock</span>`}</td> <td> <a class="btn btn--sm btn--ghost"${addAttribute(`/admin/inventory/products/${r.id}`, "href")}>Edit stock</a> </td> </tr>`)} </tbody> </table>` : renderTemplate`<p class="muted" style="padding:16px">No products match.</p>`} </div> </div> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/admin/inventory/products/index.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/admin/inventory/products/index.astro";
var $$url = "/admin/inventory/products.html";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/inventory/products/index@_@astro
var page = () => products_exports;
//#endregion
export { page };
