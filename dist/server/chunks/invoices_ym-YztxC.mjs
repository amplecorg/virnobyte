import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { a as payoutLabel, l as vendorInvoice, n as inr, s as payoutSummary, u as vendorInvoices } from "./invoices_BMtSrzvz.mjs";
import { t as $$Vendor } from "./Vendor_Dk5V_ip5.mjs";
import { v as vendorFromCookies } from "./vendor_B1PRzamD.mjs";
import { n as when } from "./format_DKM6ep4K.mjs";
import { t as $$SupplyInvoice } from "./SupplyInvoice_Bp2eaAxW.mjs";
import { d as sellerCounts } from "./seller_DzyPhkSM.mjs";
//#region src/pages/vendor/invoices.astro
var invoices_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Invoices,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Invoices = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Invoices;
	const vendor = vendorFromCookies(Astro.cookies);
	const sp = Astro.url.searchParams;
	const id = Number(sp.get("id")) || 0;
	const status = sp.get("status") ?? "";
	const q = sp.get("q")?.trim() ?? "";
	const one = vendor && id ? vendorInvoice(id, vendor.id) : void 0;
	const rows = vendor && !id ? vendorInvoices(vendor.id, {
		status,
		q
	}) : [];
	const sum = vendor ? payoutSummary(vendor.id) : null;
	const counts = vendor ? sellerCounts(vendor.id) : null;
	return renderTemplate`${renderComponent($$result, "Vendor", $$Vendor, {
		"title": one ? `Invoice ${one.invoice_no}` : "Invoices & payouts",
		"vendorName": vendor?.name,
		"active": "invoices",
		"toShip": counts?.toShip
	}, { "default": ($$result) => renderTemplate`${id ? one ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<p class="no-print" style="margin-bottom:12px"><a class="back-btn" href="/vendor/invoices">All invoices</a></p> ${renderComponent($$result, "SupplyInvoice", $$SupplyInvoice, { "inv": one })} ` })}` : renderTemplate`<section class="sh-card sh-empty"><b>Invoice not found</b><a href="/vendor/invoices">Back to invoices</a></section>` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <div class="sh-head"> <div> <h1>Invoices &amp; payouts</h1> <p>An invoice is created automatically for every order you deliver, at your price. Virnobyte pays out against these invoices.</p> </div> <div class="btn-row"> <a class="btn btn--sm sh-primary"${addAttribute(`/vendor/api/export/invoices?status=${encodeURIComponent(status)}${q ? `&q=${encodeURIComponent(q)}` : ""}`, "href")} download>Download Excel (.csv)</a> </div> </div> <div class="sh-metrics"> <a class="sh-metric" href="/vendor/invoices?status=UNPAID"><span>Payout pending</span><b>${inr(sum?.unpaid ?? 0)}</b><small>Unpaid invoices →</small></a> <a class="sh-metric" href="/vendor/invoices?status=PAID"><span>Paid to you</span><b>${inr(sum?.paid ?? 0)}</b><small>Paid invoices →</small></a> <a class="sh-metric" href="/vendor/invoices"><span>Invoices</span><b>${sum?.count ?? 0}</b><small>All time</small></a> </div> <form method="get" class="sh-tools"> <select name="status" aria-label="Payout status"> <option value="">All</option> <option value="UNPAID"${addAttribute(status === "UNPAID", "selected")}>Payout pending</option> <option value="PAID"${addAttribute(status === "PAID", "selected")}>Paid</option> </select> <input type="search" name="q"${addAttribute(q, "value")} placeholder="Invoice or order number" aria-label="Search invoices"> <button class="btn btn--sm btn--ghost" type="submit">Search</button> </form> ${rows.length ? renderTemplate`<section class="sh-card" style="padding:0;overflow:hidden"> <table class="sh-inv"> <thead> <tr><th>Invoice</th><th>Order</th><th>Delivered</th><th class="num">Items</th><th class="num">Amount</th><th>Payout</th></tr> </thead> <tbody> ${rows.map((r) => renderTemplate`<tr> <td><a${addAttribute(`/vendor/invoices?id=${r.id}`, "href")}><b>${r.invoice_no}</b></a>${r.price_missing ? renderTemplate`<div class="small" style="color:#b91c1c">Price missing — set your price and contact Virnobyte</div>` : null}</td> <td>${r.order_ref}</td> <td class="small">${when(r.delivered_at)}</td> <td class="num">${r.lines.reduce((a, l) => a + l.qty, 0)}</td> <td class="num">${inr(r.total)}</td> <td> <span${addAttribute(["sh-status", r.payout_status === "PAID" ? "active" : "low"], "class:list")}>${payoutLabel(r)}</span> ${r.payout_status === "PAID" && r.paid_at && renderTemplate`<div class="small muted">${when(r.paid_at)}</div>`} </td> </tr>`)} </tbody> </table> </section>` : renderTemplate`<section class="sh-card sh-empty"><b>No invoices yet</b>When you mark an order as delivered, its invoice appears here.</section>`} ` })}`}` })}`;
}, "C:/Programming section/virnobyte/src/pages/vendor/invoices.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/vendor/invoices.astro";
var $$url = "/vendor/invoices.html";
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/invoices@_@astro
var page = () => invoices_exports;
//#endregion
export { page };
