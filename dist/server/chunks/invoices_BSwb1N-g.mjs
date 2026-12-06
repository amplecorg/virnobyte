import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { n as all } from "./db_DPblbZ2g.mjs";
import { a as payoutLabel, c as setPayout, l as vendorInvoice, n as inr, o as payoutMethod, t as PAYOUT_METHODS, u as vendorInvoices } from "./invoices_BMtSrzvz.mjs";
import { t as $$Admin } from "./Admin_B9BJdtJ2.mjs";
import { t as $$InventoryNav } from "./InventoryNav_DIQBbrll.mjs";
import { n as when } from "./format_DKM6ep4K.mjs";
import { t as $$SupplyInvoice } from "./SupplyInvoice_Bp2eaAxW.mjs";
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
	let flashErr = "";
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		const action = String(f.get("_action") ?? "");
		const ref = String(f.get("payout_ref") ?? "");
		const cashId = action.startsWith("cash:") ? Number(action.slice(5)) || 0 : 0;
		if (cashId) {
			const inv = vendorInvoice(cashId);
			if (inv && inv.payout_status !== "PAID" && setPayout(cashId, true, ref, "cash")) flash = `${inv.invoice_no} marked as paid in cash (${inr(inv.total)} to ${inv.seller.name || "the seller"}).`;
			else flashErr = inv ? `${inv.invoice_no} is already marked as paid.` : "Invoice not found.";
		} else if (action === "paid" || action === "unpaid") {
			const ids = f.getAll("ids").map(Number).filter(Boolean);
			const paid = action === "paid";
			const method = paid ? payoutMethod(f.get("payout_method")) : "";
			let n = 0;
			for (const i of ids) if (setPayout(i, paid, paid ? ref : "", method)) n++;
			if (n) flash = `${n} invoice${n === 1 ? "" : "s"} marked as ${paid ? method === "cash" ? "paid in cash" : "paid" : "unpaid"}.`;
			else flashErr = "Select at least one invoice first.";
		}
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
		"active": "vendors",
		"data-astro-cid-izycakkg": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="inv" data-astro-cid-izycakkg> <div class="page-head" data-astro-cid-izycakkg> <div data-astro-cid-izycakkg> <h1 data-astro-cid-izycakkg>Vendor invoices</h1> <p data-astro-cid-izycakkg>Every delivered vendor order creates a supply invoice at the vendor's price. Invoices are permanent; mark them paid when you settle.</p> </div> ${!id && renderTemplate`<div class="btn-row" data-astro-cid-izycakkg> <a class="btn btn--ghost"${addAttribute(`/api/admin/export/vendor-invoices?status=${encodeURIComponent(status)}${source ? `&source=${source}` : ""}${q ? `&q=${encodeURIComponent(q)}` : ""}`, "href")} download data-astro-cid-izycakkg>Download Excel (this view)</a> <a class="btn"${addAttribute(`/api/admin/export/vendor-invoices?status=ALL${source ? `&source=${source}` : ""}`, "href")} download data-astro-cid-izycakkg>Download all invoices (Excel)</a> </div>`} </div> ${renderComponent($$result, "InventoryNav", $$InventoryNav, {
		"active": "invoices",
		"data-astro-cid-izycakkg": true
	})} ${flash && renderTemplate`<p class="alert alert--ok" role="status" style="margin-bottom:14px" data-astro-cid-izycakkg>${flash}</p>`} ${flashErr && renderTemplate`<p class="alert alert--error" role="alert" style="margin-bottom:14px" data-astro-cid-izycakkg>${flashErr}</p>`} ${id ? one ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <p class="no-print" style="margin-bottom:12px" data-astro-cid-izycakkg><a href="/admin/inventory/invoices" data-astro-cid-izycakkg>← All vendor invoices</a></p> <section class="card no-print payout-card" data-astro-cid-izycakkg> <div class="payout-head" data-astro-cid-izycakkg> <div data-astro-cid-izycakkg> <h2 data-astro-cid-izycakkg>Seller payout</h2> <p class="muted small" data-astro-cid-izycakkg> ${inr(one.total)} owed to ${one.seller.name || "the seller"} for order ${one.order_ref}.
</p> </div> <span${addAttribute(["pill", one.payout_status === "PAID" ? "active" : "pending"], "class:list")} data-astro-cid-izycakkg> ${payoutLabel(one)}${one.payout_status === "PAID" ? ` · ${when(one.paid_at)}` : ""} </span> </div> ${one.payout_status === "PAID" ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${one.payout_ref && renderTemplate`<p class="small" data-astro-cid-izycakkg>Reference / note: <b data-astro-cid-izycakkg>${one.payout_ref}</b></p>`} <form method="post"${addAttribute(`Mark ${one.invoice_no} as unpaid again? The seller will see it as pending.`, "data-confirm")} data-astro-cid-izycakkg> <input type="hidden" name="ids"${addAttribute(one.id, "value")} data-astro-cid-izycakkg> <button class="btn btn--ghost btn--sm" type="submit" name="_action" value="unpaid" data-astro-cid-izycakkg>Mark unpaid</button> </form> ` })}` : renderTemplate`<div class="payout-actions" data-astro-cid-izycakkg> <form method="post" class="payout-opt"${addAttribute(`Confirm you paid ${inr(one.total)} in cash to ${one.seller.name || "the seller"} for ${one.invoice_no}?`, "data-confirm")} data-astro-cid-izycakkg> <h3 data-astro-cid-izycakkg>Paid in cash</h3> <div class="field" data-astro-cid-izycakkg> <label for="cash-note" data-astro-cid-izycakkg>Note (optional)</label> <input id="cash-note" name="payout_ref" maxlength="120" placeholder="e.g. Handed over at store, receipt #12" data-astro-cid-izycakkg> </div> <button class="btn" type="submit" name="_action"${addAttribute(`cash:${one.id}`, "value")} data-astro-cid-izycakkg>Mark paid in cash</button> </form> <form method="post" class="payout-opt" data-astro-cid-izycakkg> <input type="hidden" name="ids"${addAttribute(one.id, "value")} data-astro-cid-izycakkg> <input type="hidden" name="payout_method" value="bank" data-astro-cid-izycakkg> <h3 data-astro-cid-izycakkg>Paid by bank / UPI</h3> <div class="field" data-astro-cid-izycakkg> <label for="bank-ref" data-astro-cid-izycakkg>UTR / UPI reference</label> <input id="bank-ref" name="payout_ref" maxlength="120" placeholder="Optional" data-astro-cid-izycakkg> </div> <button class="btn btn--ghost" type="submit" name="_action" value="paid" data-astro-cid-izycakkg>Mark paid</button> </form> </div>`} </section> ${renderComponent($$result, "SupplyInvoice", $$SupplyInvoice, {
		"inv": one,
		"data-astro-cid-izycakkg": true
	})} ` })}` : renderTemplate`<p class="muted" data-astro-cid-izycakkg>Invoice not found.</p>` : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <form method="get" class="inline-form" style="margin-bottom:12px" data-astro-cid-izycakkg> <div class="field" data-astro-cid-izycakkg> <label for="src" data-astro-cid-izycakkg>Vendor</label> <select id="src" name="source" data-astro-cid-izycakkg> <option value="" data-astro-cid-izycakkg>All vendors</option> ${vendors.map((v) => renderTemplate`<option${addAttribute(v.id, "value")}${addAttribute(v.id === source, "selected")} data-astro-cid-izycakkg>${v.name}</option>`)} </select> </div> <div class="field" data-astro-cid-izycakkg> <label for="st" data-astro-cid-izycakkg>Payout</label> <select id="st" name="status" data-astro-cid-izycakkg> <option value="UNPAID"${addAttribute(status === "UNPAID", "selected")} data-astro-cid-izycakkg>Unpaid</option> <option value="PAID"${addAttribute(status === "PAID", "selected")} data-astro-cid-izycakkg>Paid</option> <option value="ALL"${addAttribute(status === "ALL", "selected")} data-astro-cid-izycakkg>All</option> </select> </div> <div class="field" data-astro-cid-izycakkg> <label for="iq" data-astro-cid-izycakkg>Invoice / order</label> <input id="iq" name="q"${addAttribute(q, "value")} data-astro-cid-izycakkg> </div> <button class="btn btn--ghost" type="submit" data-astro-cid-izycakkg>Filter</button> </form> ${rows.filter((r) => r.payout_status !== "PAID").map((r) => renderTemplate`<form method="post"${addAttribute(`cash-${r.id}`, "id")}${addAttribute(`Confirm you paid ${inr(r.total)} in cash to ${r.vendor_name} for ${r.invoice_no}?`, "data-confirm")} hidden data-astro-cid-izycakkg> <input type="hidden" name="_action"${addAttribute(`cash:${r.id}`, "value")} data-astro-cid-izycakkg> </form>`)} <form method="post" data-astro-cid-izycakkg> <div class="table-wrap" data-astro-cid-izycakkg> <table class="tbl" data-astro-cid-izycakkg> <thead data-astro-cid-izycakkg> <tr data-astro-cid-izycakkg> <th scope="col" data-astro-cid-izycakkg><span class="sr-only" data-astro-cid-izycakkg>Select</span></th> <th scope="col" data-astro-cid-izycakkg>Invoice</th> <th scope="col" data-astro-cid-izycakkg>Vendor</th> <th scope="col" data-astro-cid-izycakkg>Order</th> <th scope="col" data-astro-cid-izycakkg>Delivered</th> <th scope="col" class="num" data-astro-cid-izycakkg>Amount</th> <th scope="col" data-astro-cid-izycakkg>Payout</th> </tr> </thead> <tbody data-astro-cid-izycakkg> ${rows.length ? rows.map((r) => renderTemplate`<tr data-astro-cid-izycakkg> <td data-astro-cid-izycakkg><input type="checkbox" name="ids"${addAttribute(r.id, "value")}${addAttribute(`Select ${r.invoice_no}`, "aria-label")} data-astro-cid-izycakkg></td> <td data-astro-cid-izycakkg><a class="row-link"${addAttribute(`/admin/inventory/invoices?id=${r.id}`, "href")} data-astro-cid-izycakkg>${r.invoice_no}</a>${r.price_missing ? renderTemplate`<div class="small" style="color:#b91c1c" data-astro-cid-izycakkg>Vendor price missing</div>` : null}</td> <td data-astro-cid-izycakkg>${r.vendor_name}</td> <td data-astro-cid-izycakkg>${r.order_ref}</td> <td class="small" data-astro-cid-izycakkg>${when(r.delivered_at)}</td> <td class="num" data-astro-cid-izycakkg>${inr(r.total)}</td> <td data-astro-cid-izycakkg> ${r.payout_status === "PAID" ? renderTemplate`<span class="pill active"${addAttribute(r.payout_ref || void 0, "title")} data-astro-cid-izycakkg>${payoutLabel(r)} · ${when(r.paid_at)}</span>` : renderTemplate`<div class="payout-cell" data-astro-cid-izycakkg> <span class="pill pending" data-astro-cid-izycakkg>Unpaid</span> <button class="btn btn--sm cash-btn" type="submit"${addAttribute(`cash-${r.id}`, "form")} data-astro-cid-izycakkg>Paid in cash</button> </div>`} </td> </tr>`) : renderTemplate`<tr data-astro-cid-izycakkg><td colspan="7" class="muted" data-astro-cid-izycakkg>No invoices.</td></tr>`} </tbody> ${rows.length > 0 && renderTemplate`<tfoot data-astro-cid-izycakkg> <tr data-astro-cid-izycakkg><td colspan="5" data-astro-cid-izycakkg><b data-astro-cid-izycakkg>Total shown</b></td><td class="num" data-astro-cid-izycakkg><b data-astro-cid-izycakkg>${inr(total)}</b></td><td data-astro-cid-izycakkg></td></tr> </tfoot>`} </table> </div> ${rows.length > 0 && renderTemplate`<div class="inline-form" style="margin-top:12px" data-astro-cid-izycakkg> <div class="field" data-astro-cid-izycakkg> <label for="pmethod" data-astro-cid-izycakkg>Paid by</label> <select id="pmethod" name="payout_method" data-astro-cid-izycakkg> ${Object.entries(PAYOUT_METHODS).map(([k, label]) => renderTemplate`<option${addAttribute(k, "value")} data-astro-cid-izycakkg>${label}</option>`)} </select> </div> <div class="field" data-astro-cid-izycakkg> <label for="pref" data-astro-cid-izycakkg>Reference / note (UTR, UPI ref, receipt)</label> <input id="pref" name="payout_ref" maxlength="120" placeholder="Optional" data-astro-cid-izycakkg> </div> <button class="btn" type="submit" name="_action" value="paid" data-astro-cid-izycakkg>Mark selected as paid</button> <button class="btn btn--ghost" type="submit" name="_action" value="unpaid" data-astro-cid-izycakkg>Mark selected unpaid</button> </div>`} </form> ` })}`} </div> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/admin/inventory/invoices.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/admin/inventory/invoices.astro";
var $$url = "/admin/inventory/invoices.html";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/inventory/invoices@_@astro
var page = () => invoices_exports;
//#endregion
export { page };
