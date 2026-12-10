import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { n as all } from "./db_DzN22rq5.mjs";
import { n as inr, s as payoutSummary } from "./invoices_CTVTTAiM.mjs";
import { c as confirmSourceStock } from "./stock_OKH0LyET.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Vendor } from "./Vendor_CFCCooU-.mjs";
import { v as vendorFromCookies } from "./vendor_C9adRejy.mjs";
import { t as ago } from "./format_DKM6ep4K.mjs";
import { d as sellerCounts, f as sellerOrders, o as listings } from "./seller__TUnhRhL.mjs";
//#region src/pages/vendor/index.astro
var vendor_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const vendor = vendorFromCookies(Astro.cookies);
	let flash = "";
	if (vendor && Astro.request.method === "POST") {
		if ((await Astro.request.formData()).get("_action") === "confirm") {
			confirmSourceStock(vendor.id);
			flash = "Thank you — your stock is confirmed as correct.";
		}
	}
	const src = vendor ? all("SELECT stock_updated_at, stale_hours FROM inv_sources WHERE id = ?", vendor.id)[0] : null;
	const counts = vendor ? sellerCounts(vendor.id) : null;
	const toShip = vendor ? sellerOrders(vendor.id, "unshipped", "", 5) : [];
	const items = vendor ? listings(vendor.id) : [];
	const payouts = vendor ? payoutSummary(vendor.id) : null;
	const outOf = items.filter((l) => l.available === 0);
	const low = items.filter((l) => l.available > 0 && l.available <= 2);
	const hoursSince = src?.stock_updated_at ? (Date.now() - +/* @__PURE__ */ new Date(src.stock_updated_at.replace(" ", "T") + "Z")) / 36e5 : Infinity;
	const stale = !!src?.stale_hours && hoursSince > src.stale_hours;
	const dueSoon = !!src?.stale_hours && !stale && hoursSince > src.stale_hours * .6;
	const fmtShipBy = (d) => d ? d.toLocaleString("en-IN", {
		timeZone: "Asia/Kolkata",
		weekday: "short",
		day: "numeric",
		month: "short",
		hour: "numeric",
		minute: "2-digit"
	}) : "—";
	const hour = Number((/* @__PURE__ */ new Date()).toLocaleString("en-IN", {
		timeZone: "Asia/Kolkata",
		hour: "numeric",
		hour12: false
	}));
	const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": "Home",
		"vendorName": vendor?.name,
		"active": "home",
		"toShip": counts?.toShip,
		"data-astro-cid-mf2u2gne": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="sh-head" data-astro-cid-mf2u2gne> <div data-astro-cid-mf2u2gne> <h1 data-astro-cid-mf2u2gne>${greeting}, ${vendor?.name}</h1> <p data-astro-cid-mf2u2gne>Here is what needs your attention today.</p> </div> ${items.length > 0 && renderTemplate`<a class="btn btn--sm sh-primary" href="/vendor/inventory?add=1" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "plus",
		"size": 16,
		"data-astro-cid-mf2u2gne": true
	})} Add product</a>`} </div> ${flash && renderTemplate`<p class="alert alert--ok" role="status" style="margin-bottom:14px" data-astro-cid-mf2u2gne>${flash}</p>`}${items.length === 0 ? renderTemplate`<section class="sh-card hm-welcome" data-astro-cid-mf2u2gne> <h2 data-astro-cid-mf2u2gne>Welcome! Let's get you selling</h2> <ol class="hm-steps" data-astro-cid-mf2u2gne> <li data-astro-cid-mf2u2gne><span data-astro-cid-mf2u2gne>1</span><div data-astro-cid-mf2u2gne><b data-astro-cid-mf2u2gne>Add the products you sell</b> and how many you have.</div></li> <li data-astro-cid-mf2u2gne><span data-astro-cid-mf2u2gne>2</span><div data-astro-cid-mf2u2gne>When an order comes, you get an email and it shows under <b data-astro-cid-mf2u2gne>Orders</b>.</div></li> <li data-astro-cid-mf2u2gne><span data-astro-cid-mf2u2gne>3</span><div data-astro-cid-mf2u2gne>Pack it, ship it, and press <b data-astro-cid-mf2u2gne>Confirm shipment</b>.</div></li> </ol> <a class="btn sh-primary" href="/vendor/inventory?add=1" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "plus",
		"size": 18,
		"data-astro-cid-mf2u2gne": true
	})} Add your first product</a> </section>` : renderTemplate`<div${addAttribute([
		"sh-banner",
		"hm-stock",
		stale ? "bad" : dueSoon ? "" : "ok"
	], "class:list")} data-astro-cid-mf2u2gne> <span class="hm-stock-ic" aria-hidden="true" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": stale ? "alert" : dueSoon ? "clock" : "check",
		"size": 20,
		"data-astro-cid-mf2u2gne": true
	})}</span> <p data-astro-cid-mf2u2gne> ${stale ? `Your products are paused: stock not confirmed for ${src?.stale_hours} hours. Check your numbers and confirm.` : `Stock confirmed ${ago(src?.stock_updated_at)}.${src?.stale_hours ? ` Please confirm at least every ${src.stale_hours} hours to keep selling.` : ""}`} </p> <div class="btn-row" data-astro-cid-mf2u2gne> <a class="btn btn--sm btn--ghost" href="/vendor/inventory" data-astro-cid-mf2u2gne>Update stock</a> <form method="post" data-astro-cid-mf2u2gne> <input type="hidden" name="_action" value="confirm" data-astro-cid-mf2u2gne> <button class="btn btn--sm" type="submit" data-astro-cid-mf2u2gne>My stock is correct</button> </form> </div> </div>`}<div class="hm-tiles" data-astro-cid-mf2u2gne> <a${addAttribute(["hm-tile", { hot: (counts?.toShip ?? 0) > 0 }], "class:list")} href="/vendor/orders" data-astro-cid-mf2u2gne> <span class="hm-ic hm-ic--amber" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "box",
		"size": 20,
		"data-astro-cid-mf2u2gne": true
	})}</span> <b data-astro-cid-mf2u2gne>${counts?.toShip ?? 0}</b> <span data-astro-cid-mf2u2gne>Orders to ship</span> </a> <a${addAttribute(["hm-tile", { bad: (counts?.late ?? 0) > 0 }], "class:list")} href="/vendor/orders" data-astro-cid-mf2u2gne> <span class="hm-ic hm-ic--red" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "clock",
		"size": 20,
		"data-astro-cid-mf2u2gne": true
	})}</span> <b data-astro-cid-mf2u2gne>${counts?.late ?? 0}</b> <span data-astro-cid-mf2u2gne>Late shipments</span> </a> <a class="hm-tile" href="/vendor/orders?tab=shipped" data-astro-cid-mf2u2gne> <span class="hm-ic hm-ic--violet" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "truck",
		"size": 20,
		"data-astro-cid-mf2u2gne": true
	})}</span> <b data-astro-cid-mf2u2gne>${counts?.inTransit ?? 0}</b> <span data-astro-cid-mf2u2gne>On the way</span> </a> <a${addAttribute(["hm-tile", { bad: outOf.length > 0 }], "class:list")} href="/vendor/inventory?view=out" data-astro-cid-mf2u2gne> <span class="hm-ic hm-ic--slate" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "layers",
		"size": 20,
		"data-astro-cid-mf2u2gne": true
	})}</span> <b data-astro-cid-mf2u2gne>${outOf.length}</b> <span data-astro-cid-mf2u2gne>Out of stock</span> </a> <a class="hm-tile" href="/vendor/products" data-astro-cid-mf2u2gne> <span class="hm-ic hm-ic--blue" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "tag",
		"size": 20,
		"data-astro-cid-mf2u2gne": true
	})}</span> <b data-astro-cid-mf2u2gne>${items.length}</b> <span data-astro-cid-mf2u2gne>Your products</span> </a> <a class="hm-tile" href="/vendor/invoices?status=UNPAID" data-astro-cid-mf2u2gne> <span class="hm-ic hm-ic--green" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "wallet",
		"size": 20,
		"data-astro-cid-mf2u2gne": true
	})}</span> <b class="hm-money" data-astro-cid-mf2u2gne>${inr(payouts?.unpaid ?? 0).replace(/\.00$/, "")}</b> <span data-astro-cid-mf2u2gne>Payout pending</span> </a> </div> <div class="split-2" data-astro-cid-mf2u2gne> <section class="sh-card" data-astro-cid-mf2u2gne> <div class="sh-card-head" data-astro-cid-mf2u2gne> <h2 data-astro-cid-mf2u2gne>Orders to ship</h2> <a class="small" href="/vendor/orders" data-astro-cid-mf2u2gne>See all</a> </div> ${toShip.length ? renderTemplate`<ul class="hm-orders" data-astro-cid-mf2u2gne> ${toShip.map((o) => renderTemplate`<li data-astro-cid-mf2u2gne> <a${addAttribute(`/vendor/orders?q=${encodeURIComponent(o.ref)}`, "href")} data-astro-cid-mf2u2gne> <span class="hm-o-main" data-astro-cid-mf2u2gne> <b data-astro-cid-mf2u2gne>${o.ref}</b> <span class="sh-meta" data-astro-cid-mf2u2gne>${o.lines.map((l) => `${l.product_name} × ${l.qty}`).join(", ").slice(0, 90)}</span> </span> <span${addAttribute(["hm-due", { late: o.late }], "class:list")} data-astro-cid-mf2u2gne>${o.late ? "Late" : "Ship by"} ${fmtShipBy(o.shipBy)}</span> </a> </li>`)} </ul>` : renderTemplate`<div class="sh-empty" data-astro-cid-mf2u2gne> <span class="hm-empty-ic" aria-hidden="true" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "check",
		"size": 24,
		"data-astro-cid-mf2u2gne": true
	})}</span> <b data-astro-cid-mf2u2gne>All caught up</b>New orders appear here and in your email.
</div>`} </section> <section class="sh-card" data-astro-cid-mf2u2gne> <div class="sh-card-head" data-astro-cid-mf2u2gne> <h2 data-astro-cid-mf2u2gne>Stock to look at</h2> <a class="small" href="/vendor/inventory" data-astro-cid-mf2u2gne>Inventory</a> </div> ${outOf.length + low.length ? renderTemplate`<ul class="sh-list" data-astro-cid-mf2u2gne> ${[...outOf, ...low].slice(0, 8).map((l) => renderTemplate`<li data-astro-cid-mf2u2gne> <span data-astro-cid-mf2u2gne>${l.name}</span> <span${addAttribute(["sh-status", l.available ? "low" : "out"], "class:list")} data-astro-cid-mf2u2gne>${l.available ? `${l.available} left` : "Out of stock"}</span> </li>`)} </ul>` : renderTemplate`<div class="sh-empty" data-astro-cid-mf2u2gne> <span class="hm-empty-ic" aria-hidden="true" data-astro-cid-mf2u2gne>${renderComponent($$result, "Icon", $$Icon, {
		"name": "layers",
		"size": 24,
		"data-astro-cid-mf2u2gne": true
	})}</span> <b data-astro-cid-mf2u2gne>Stock looks good</b>No products are out of stock or running low.
</div>`} <p class="small muted" style="margin-top:10px" data-astro-cid-mf2u2gne>Last 30 days: ${counts?.delivered30 ?? 0} orders delivered · ${counts?.shipped7 ?? 0} shipped this week.</p> </section> </div> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/index.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/index.astro";
var $$url = "/vendor.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/index@_@astro
var page = () => vendor_exports;
//#endregion
export { page };
