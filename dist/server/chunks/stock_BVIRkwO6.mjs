import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { n as all } from "./db_DzN22rq5.mjs";
import { u as rateLimit } from "./auth_BdXWJmWo.mjs";
import { s as availableFor } from "./stock_OKH0LyET.mjs";
import { r as json } from "./http_B1Mo43QL.mjs";
//#region src/pages/api/stock.ts
var stock_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
/** Exact counts are shown to shoppers only when stock is this low ("Only 2 left"). */
var LOW = 3;
/**
* GET /api/stock?slugs=a,b,c
* Live stock for shop pages. Those pages are cached for a short while, so they ask here on load and
* show "In stock" / "Out of stock" as it is right now, e.g. the moment the last unit is ordered or a
* cancelled order puts it back.
*/
var GET = async (ctx) => {
	if (!rateLimit(`stock:${ctx.clientAddress}`, 120, 6e4)) return json({
		ok: false,
		error: "Too many requests."
	}, 429);
	const slugs = [...new Set(String(ctx.url.searchParams.get("slugs") ?? "").split(",").map((s) => s.trim().slice(0, 120)).filter(Boolean))].slice(0, 100);
	if (!slugs.length) return json({
		ok: true,
		items: {}
	});
	const rows = all(`SELECT id, slug, in_stock FROM products WHERE published = 1 AND slug IN (${slugs.map(() => "?").join(",")})`, ...slugs);
	const items = {};
	for (const r of rows) {
		const live = availableFor(r.id);
		const inStock = live == null ? !!r.in_stock : live > 0;
		items[r.slug] = {
			inStock,
			left: live != null && live > 0 && live <= LOW ? live : null
		};
	}
	return json({
		ok: true,
		items
	});
};
//#endregion
//#region \0virtual:astro:page:src/pages/api/stock@_@ts
var page = () => stock_exports;
//#endregion
export { page };
