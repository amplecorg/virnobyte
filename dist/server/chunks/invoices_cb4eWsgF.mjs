import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { n as all } from "./db_Dc1NU4Pr.mjs";
import { a as setPayout, o as vendorInvoice, s as vendorInvoices, t as inr } from "./invoices_BpX3uiuQ.mjs";
import { t as $$Admin } from "./Admin_D5U7WaWe.mjs";
import { t as $$InventoryNav } from "./InventoryNav_DIQBbrll.mjs";
import { n as when } from "./format_DKM6ep4K.mjs";
import { t as $$SupplyInvoice } from "./SupplyInvoice_BPQL8ueq.mjs";
//#region src/pages/admin/inventory/invoices.astro
var invoices_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Invoices,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Invoices = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Invoices;
	const sp = Astro.url.searchParams;
	const id = Number(sp.get("id")) || 0;
	const source = Number(sp.get("source")) || 0;
	const status = sp.get("status") ?? "UNPAID";
	const q = sp.get("q")?.trim() ?? "";
	let flash = "";
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		const ids = f.getAll("ids").map(Number).filter(Boolean);
		const paid = f.get("_action") === "paid";
		for (const i of ids) setPayout(i, paid, String(f.get("payout_ref") ?? ""));
		if (ids.length) flash = `${ids.length} invoice${ids.length === 1 ? "" : "s"} marked as ${paid ? "paid" : "unpaid"}.`;
	}
	const one = id ? vendorInvoice(id) : void 0;
	const rows = id ? [] : vendorInvoices(source || null, {
		status: status === "ALL" ? "" : status,
		q
	});
	const vendors = all("SELECT id, name FROM inv_sources WHERE kind = 'vendor' ORDER BY name");
	const total = rows.reduce((a, r) => a + r.total, 0);
	return renderTemplate`${renderComponent($$result, "Admin", $$Admin, {
		"title": "Vendor invoices",
		"active": "vendors"
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="inv"> <div class="page-head"> <div> <h1>Vendor invoices</h1> <p>Every delivered vendor order creates a supply invoice at the vendor's price. Invoices are permanent; mark them paid when you settle.</p> </div> ${!id && renderTemplate`<div class="btn-row"> <a class="btn btn--ghost"${addAttribute(`/api/admin/export/vendor-invoices?status=${encodeURIComponent(status)}${source ? `&source=${source}` : ""}${q ? `&q=${encodeURIComponent(q)}` : ""}`, "href")} download>Download Excel (this view)</a> <a class="btn"${addAttribute(`/api/admin/export/vendor-invoices?status=ALL${source ? `&source=${source}` : ""}`, "href")} download>Download all invoices (Excel)</a> </div>`} </div> ${renderComponent($$result, "InventoryNav", $$InventoryNav, { "active": "invoices" })} ${flash && renderTemplate`<p class="alert alert--ok" role="status" style="margin-bottom:14px">${flash}</p>`} ${id ? one ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <p class="no-print" style="margin-bottom:12px"><a href="/admin/inventory/invoices">← All vendor invoices</a></p> ${renderComponent($$result, "SupplyInvoice", $$SupplyInvoice, { "inv": one })} ` })}` : renderTemplate`<p class="muted">Invoice not found.</p>` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <form method="get" class="inline-form" style="margin-bottom:12px"> <div class="field"> <label for="src">Vendor</label> <select id="src" name="source"> <option value="">All vendors</option> ${vendors.map((v) => renderTemplate`<option${addAttribute(v.id, "value")}${addAttribute(v.id === source, "selected")}>${v.name}</option>`)} </select> </div> <div class="field"> <label for="st">Payout</label> <select id="st" name="status"> <option value="UNPAID"${addAttribute(status === "UNPAID", "selected")}>Unpaid</option> <option value="PAID"${addAttribute(status === "PAID", "selected")}>Paid</option> <option value="ALL"${addAttribute(status === "ALL", "selected")}>All</option> </select> </div> <div class="field"> <label for="iq">Invoice / order</label> <input id="iq" name="q"${addAttribute(q, "value")}> </div> <button class="btn btn--ghost" type="submit">Filter</button> </form> <form method="post"> <div class="table-wrap"> <table class="tbl"> <thead> <tr> <th scope="col"><span class="sr-only">Select</span></th> <th scope="col">Invoice</th> <th scope="col">Vendor</th> <th scope="col">Order</th> <th scope="col">Delivered</th> <th scope="col" class="num">Amount</th> <th scope="col">Payout</th> </tr> </thead> <tbody> ${rows.length ? rows.map((r) => renderTemplate`<tr> <td><input type="checkbox" name="ids"${addAttribute(r.id, "value")}${addAttribute(`Select ${r.invoice_no}`, "aria-label")}></td> <td><a class="row-link"${addAttribute(`/admin/inventory/invoices?id=${r.id}`, "href")}>${r.invoice_no}</a>${r.price_missing ? renderTemplate`<div class="small" style="color:#b91c1c">Vendor price missing</div>` : null}</td> <td>${r.vendor_name}</td> <td>${r.order_ref}</td> <td class="small">${when(r.delivered_at)}</td> <td class="num">${inr(r.total)}</td> <td>${r.payout_status === "PAID" ? renderTemplate`<span class="pill good"${addAttribute(r.payout_ref, "title")}>Paid ${when(r.paid_at)}</span>` : renderTemplate`<span class="pill">Unpaid</span>`}</td> </tr>`) : renderTemplate`<tr><td colspan="7" class="muted">No invoices.</td></tr>`} </tbody> ${rows.length > 0 && renderTemplate`<tfoot> <tr><td colspan="5"><b>Total shown</b></td><td class="num"><b>${inr(total)}</b></td><td></td></tr> </tfoot>`} </table> </div> ${rows.length > 0 && renderTemplate`<div class="inline-form" style="margin-top:12px"> <div class="field"> <label for="pref">Payment reference (UTR / UPI ref)</label> <input id="pref" name="payout_ref" placeholder="Optional"> </div> <button class="btn" type="submit" name="_action" value="paid">Mark selected as paid</button> <button class="btn btn--ghost" type="submit" name="_action" value="unpaid">Mark selected unpaid</button> </div>`} </form> ` })}`} </div> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/admin/inventory/invoices.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/admin/inventory/invoices.astro";
var $$url = "/admin/inventory/invoices.html";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/inventory/invoices@_@astro
var page = () => invoices_exports;
//#endregion
export { page };
