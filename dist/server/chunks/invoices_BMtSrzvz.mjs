import { c as tx, i as get, l as txImmediate, o as json, r as db } from "./db_DPblbZ2g.mjs";
import { n as getSettings } from "./settings_bsK4YsaZ.mjs";
//#region src/lib/commerce/invoice.ts
/**
* GST tax invoices for website orders.
*
* Shop prices are GST-inclusive, so each line's taxable value is worked back from its price:
*   taxable = gross × 100 / (100 + rate)
* Delivery inside the company's GST state → CGST + SGST (half the rate each);
* delivery to any other state → IGST at the full rate (place of supply = delivery state).
*
* Numbers look like VPL/WEB/26-27/1 and run per Indian financial year (April–March).
* A number is issued once — when an online order is paid, or when a COD order is confirmed —
* and never changes afterwards.
*/
/** Financial year label for a date, e.g. 16 Jun 2026 → "26-27", 10 Feb 2027 → "26-27". */
function financialYear(d = /* @__PURE__ */ new Date()) {
	const y = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
	return `${String(y).slice(2)}-${String(y + 1).slice(2)}`;
}
/** True once the order is a completed sale that should carry a tax invoice. */
function invoiceEligible(o) {
	if (o.order_status === "CANCELLED") return false;
	return o.payment_status === "PAID" || o.payment_method === "cod" && o.order_status !== "PENDING_PAYMENT" && o.order_status !== "AWAITING_OTP";
}
/**
* Issues the next invoice number for an order if it is eligible and has none yet.
* Safe to call repeatedly (browser callback, webhook, page view): only the first call assigns.
*/
function ensureInvoiceNumber(orderRef) {
	const d = db();
	if (!d) return "";
	const o = get("SELECT * FROM orders WHERE order_id = ?", orderRef);
	if (!o) return "";
	if (o.invoice_no) return o.invoice_no;
	if (!invoiceEligible(o)) return "";
	const prefix = getSettings().company.invoicePrefix || "VPL/WEB";
	let issued = "";
	tx(() => {
		const fresh = d.prepare("SELECT invoice_no FROM orders WHERE id = ?").get(o.id);
		if (fresh?.invoice_no) {
			issued = fresh.invoice_no;
			return;
		}
		const fy = financialYear(/* @__PURE__ */ new Date());
		d.prepare("INSERT INTO invoice_counters (fy, last) VALUES (?, 0) ON CONFLICT(fy) DO NOTHING").run(fy);
		d.prepare("UPDATE invoice_counters SET last = last + 1 WHERE fy = ?").run(fy);
		const { last } = d.prepare("SELECT last FROM invoice_counters WHERE fy = ?").get(fy);
		issued = `${prefix}/${fy}/${last}`;
		d.prepare("UPDATE orders SET invoice_no = ?, invoice_date = date('now', 'localtime'), updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(issued, o.id);
	});
	return issued;
}
var r2$1 = (n) => Math.round(n * 100) / 100;
function computeInvoice(items, order) {
	const co = getSettings().company;
	const defRate = Number(co.defaultGstPercent) || 18;
	const intraState = norm$1(order.state) === norm$1(co.gstState || "Maharashtra");
	const src = items.map((i) => ({
		name: i.product_name,
		hsn: i.hsn || co.defaultHsn || "8471",
		quantity: i.quantity,
		unit: "NOS",
		gross: i.line_total,
		gstRate: Number(i.gst_rate) || defRate
	}));
	if (order.delivery_fee > 0) src.push({
		name: "Delivery charges",
		hsn: "996812",
		quantity: 1,
		unit: "SVC",
		gross: order.delivery_fee,
		gstRate: defRate
	});
	const lines = src.map((l, i) => {
		const taxable = r2$1(l.gross * 100 / (100 + l.gstRate));
		return {
			sno: i + 1,
			...l,
			taxable,
			rate: r2$1(taxable / l.quantity)
		};
	});
	const byHsn = /* @__PURE__ */ new Map();
	for (const l of lines) {
		const tax = r2$1(l.gross - l.taxable);
		const half = r2$1(tax / 2);
		const key = `${l.hsn}|${l.gstRate}`;
		const row = byHsn.get(key) ?? {
			hsn: l.hsn,
			gstRate: l.gstRate,
			taxable: 0,
			cgst: 0,
			sgst: 0,
			igst: 0,
			tax: 0
		};
		row.taxable = r2$1(row.taxable + l.taxable);
		if (intraState) {
			row.cgst = r2$1(row.cgst + half);
			row.sgst = r2$1(row.sgst + r2$1(tax - half));
		} else row.igst = r2$1(row.igst + tax);
		row.tax = r2$1(row.cgst + row.sgst + row.igst);
		byHsn.set(key, row);
	}
	const hsnSummary = [...byHsn.values()];
	const sum = (k) => r2$1(hsnSummary.reduce((a, r) => a + r[k], 0));
	const taxable = sum("taxable");
	const cgst = sum("cgst");
	const sgst = sum("sgst");
	const igst = sum("igst");
	const tax = r2$1(cgst + sgst + igst);
	const total = order.total_amount + (Number(order.coin_discount) || 0);
	return {
		lines,
		intraState,
		taxable,
		cgst,
		sgst,
		igst,
		tax,
		roundOff: r2$1(total - (taxable + tax)),
		total,
		quantity: items.reduce((a, i) => a + i.quantity, 0),
		hsnSummary
	};
}
var norm$1 = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");
var ONES = [
	"",
	"One",
	"Two",
	"Three",
	"Four",
	"Five",
	"Six",
	"Seven",
	"Eight",
	"Nine",
	"Ten",
	"Eleven",
	"Twelve",
	"Thirteen",
	"Fourteen",
	"Fifteen",
	"Sixteen",
	"Seventeen",
	"Eighteen",
	"Nineteen"
];
var TENS = [
	"",
	"",
	"Twenty",
	"Thirty",
	"Forty",
	"Fifty",
	"Sixty",
	"Seventy",
	"Eighty",
	"Ninety"
];
function below1000(n) {
	const h = Math.floor(n / 100);
	const r = n % 100;
	const parts = [];
	if (h) parts.push(`${ONES[h]} Hundred`);
	if (r) parts.push(r < 20 ? ONES[r] : `${TENS[Math.floor(r / 10)]}${r % 10 ? ` ${ONES[r % 10]}` : ""}`);
	return parts.join(" ");
}
/** 3720 → "Three Thousand Seven Hundred Twenty Rupees"; paise are added when present. */
function amountInWords(amount) {
	const rupees = Math.floor(Math.abs(amount));
	const paise = Math.round((Math.abs(amount) - rupees) * 100);
	const words = (n) => {
		if (n === 0) return "Zero";
		const crore = Math.floor(n / 1e7);
		const lakh = Math.floor(n % 1e7 / 1e5);
		const thousand = Math.floor(n % 1e5 / 1e3);
		const rest = n % 1e3;
		return [
			crore ? `${words(crore)} Crore` : "",
			lakh ? `${below1000(lakh)} Lakh` : "",
			thousand ? `${below1000(thousand)} Thousand` : "",
			rest ? below1000(rest) : ""
		].filter(Boolean).join(" ");
	};
	return `${words(rupees)} Rupees${paise ? ` and ${words(paise)} Paise` : ""}`;
}
/** 3152.54 → "3,152.54" (Indian grouping, always two decimals). */
var money = (n) => n.toLocaleString("en-IN", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
});
//#endregion
//#region src/lib/inventory/invoices.ts
/**
* Vendor supply invoices (dropship marketplace).
*
* The customer buys from Virnobyte (customer GST invoice: lib/commerce/invoice.ts). Each vendor
* supplies Virnobyte, so once a vendor's lines in an order are delivered, a supply invoice
* vendor → Virnobyte is recorded here at the vendor's own price (inv_stock.price), never the retail price.
*
* One invoice per vendor × order (UNIQUE). Everything is snapshotted, so later edits to the vendor,
* product or price never change an issued invoice. Must not import stock.ts (stock.ts calls this).
*/
var r2 = (n) => Math.round(n * 100) / 100;
var norm = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");
var PAYOUT_METHODS = {
	bank: "Bank transfer / UPI",
	cash: "Cash"
};
var payoutMethod = (v) => v === "cash" || v === "bank" ? v : "";
/** "Paid in cash", "Paid by bank / UPI" or "Paid"; "Pending" while unpaid. */
function payoutLabel(inv) {
	if (inv.payout_status !== "PAID") return "Pending";
	return inv.payout_method === "cash" ? "Paid in cash" : inv.payout_method === "bank" ? "Paid by bank / UPI" : "Paid";
}
function hydrate(row) {
	return {
		...row,
		lines: json(row.lines, []),
		seller: json(row.seller, {}),
		buyer: json(row.buyer, {}),
		ship_to: json(row.ship_to, {})
	};
}
/**
* Issues the supply invoice for this vendor's part of the order, once nothing of theirs is still
* waiting to ship or in transit. Safe to call repeatedly: returns the existing number if issued.
* Returns '' when not (yet) due, or for Virnobyte's own stock.
*/
function issueVendorInvoice(sourceId, orderId) {
	const d = db();
	if (!d || !sourceId) return "";
	const src = d.prepare("SELECT * FROM inv_sources WHERE id = ? AND kind = 'vendor'").get(sourceId);
	if (!src) return "";
	const existing = d.prepare("SELECT invoice_no FROM inv_vendor_invoices WHERE source_id = ? AND order_id = ?").get(sourceId, orderId);
	if (existing) return existing.invoice_no;
	if (d.prepare("SELECT 1 FROM inv_allocations WHERE source_id = ? AND order_id = ? AND status IN ('ASSIGNED','ACCEPTED','SHIPPED') LIMIT 1").get(sourceId, orderId)) return "";
	const rows = d.prepare(`SELECT a.id, a.product_id, a.qty, a.courier, a.tracking_no, a.shipped_at, a.delivered_at,
              p.name, p.hsn, p.gst_rate, st.sku, st.price
       FROM inv_allocations a
       LEFT JOIN products p ON p.id = a.product_id
       LEFT JOIN inv_stock st ON st.source_id = a.source_id AND st.product_id = a.product_id
       WHERE a.source_id = ? AND a.order_id = ? AND a.status = 'DELIVERED' ORDER BY a.id`).all(sourceId, orderId);
	if (!rows.length) return "";
	const order = d.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
	if (!order) return "";
	const co = getSettings().company;
	const biz = getSettings().business;
	const defRate = Number(co.defaultGstPercent) || 18;
	const intra = !src.state || norm(src.state) === norm(co.gstState || "Maharashtra");
	let priceMissing = 0;
	const lines = rows.map((r) => {
		const unit = r.price == null ? 0 : Number(r.price);
		if (r.price == null) priceMissing = 1;
		const gstRate = Number(r.gst_rate) || defRate;
		const gross = r2(unit * r.qty);
		const taxable = r2(gross * 100 / (100 + gstRate));
		return {
			allocId: r.id,
			productId: r.product_id,
			name: r.name || `Product #${r.product_id}`,
			sku: r.sku || "",
			hsn: r.hsn || co.defaultHsn || "8471",
			qty: r.qty,
			unitPrice: unit,
			gstRate,
			gross,
			taxable,
			tax: r2(gross - taxable)
		};
	});
	const taxable = r2(lines.reduce((a, l) => a + l.taxable, 0));
	const tax = r2(lines.reduce((a, l) => a + l.tax, 0));
	const cgst = intra ? r2(tax / 2) : 0;
	const sgst = intra ? r2(tax - cgst) : 0;
	const igst = intra ? 0 : tax;
	const total = r2(lines.reduce((a, l) => a + l.gross, 0));
	const last = rows[rows.length - 1];
	const seller = {
		name: src.legal_name || src.name,
		tradeName: src.name,
		gstin: src.gstin || "",
		pan: src.pan || "",
		address: [
			src.address,
			src.city,
			src.state,
			src.pincode
		].filter(Boolean).join(", "),
		state: src.state || "",
		phone: src.phone || "",
		email: src.email || ""
	};
	const buyer = {
		name: co.legalName || biz.name || "Virnobyte",
		gstin: co.gstin || "",
		address: co.registeredOffice || "",
		state: co.gstState || "Maharashtra"
	};
	const shipTo = {
		name: order.customer_name,
		phone: order.customer_phone,
		address: [order.address_line1, order.address_line2].filter(Boolean).join(", "),
		city: order.city,
		state: order.state,
		pincode: order.pincode
	};
	let issued = "";
	txImmediate(() => {
		const again = d.prepare("SELECT invoice_no FROM inv_vendor_invoices WHERE source_id = ? AND order_id = ?").get(sourceId, orderId);
		if (again) {
			issued = again.invoice_no;
			return;
		}
		const fy = financialYear(/* @__PURE__ */ new Date());
		d.prepare("INSERT INTO inv_vendor_invoice_counters (source_id, fy, last) VALUES (?, ?, 0) ON CONFLICT(source_id, fy) DO NOTHING").run(sourceId, fy);
		d.prepare("UPDATE inv_vendor_invoice_counters SET last = last + 1 WHERE source_id = ? AND fy = ?").run(sourceId, fy);
		const { last: n } = d.prepare("SELECT last FROM inv_vendor_invoice_counters WHERE source_id = ? AND fy = ?").get(sourceId, fy);
		issued = `${String(src.slug || `V${sourceId}`).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 14) || `V${sourceId}`}/${fy}/${n}`;
		d.prepare(`INSERT INTO inv_vendor_invoices
        (invoice_no, source_id, order_id, order_ref, lines, intra_state, taxable, cgst, sgst, igst, total, price_missing,
         seller, buyer, ship_to, courier, tracking_no, shipped_at, delivered_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(issued, sourceId, orderId, order.order_id, JSON.stringify(lines), intra ? 1 : 0, taxable, cgst, sgst, igst, total, priceMissing, JSON.stringify(seller), JSON.stringify(buyer), JSON.stringify(shipTo), last.courier || "", last.tracking_no || "", last.shipped_at, last.delivered_at);
	});
	return issued;
}
function vendorInvoices(sourceId, opts = {}) {
	const d = db();
	if (!d) return [];
	const where = [];
	const params = [];
	if (sourceId) {
		where.push("i.source_id = ?");
		params.push(sourceId);
	}
	if (opts.status === "UNPAID" || opts.status === "PAID") {
		where.push("i.payout_status = ?");
		params.push(opts.status);
	}
	if (opts.q) {
		where.push("(i.invoice_no LIKE ? OR i.order_ref LIKE ?)");
		params.push(`%${opts.q}%`, `%${opts.q}%`);
	}
	return d.prepare(`SELECT i.*, s.name AS vendor_name FROM inv_vendor_invoices i JOIN inv_sources s ON s.id = i.source_id
       ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY i.id DESC LIMIT ?`).all(...params, opts.limit ?? 300).map((r) => ({
		...hydrate(r),
		vendor_name: r.vendor_name
	}));
}
/** One invoice; pass sourceId to scope it to a vendor (Seller Hub). */
function vendorInvoice(id, sourceId) {
	const d = db();
	if (!d) return void 0;
	const row = sourceId ? d.prepare("SELECT * FROM inv_vendor_invoices WHERE id = ? AND source_id = ?").get(id, sourceId) : d.prepare("SELECT * FROM inv_vendor_invoices WHERE id = ?").get(id);
	return row ? hydrate(row) : void 0;
}
/** Invoice ids by order id for one vendor, for linking from the Delivered tab. */
function invoiceIdsByOrder(sourceId) {
	const d = db();
	if (!d) return /* @__PURE__ */ new Map();
	const rows = d.prepare("SELECT id, order_id FROM inv_vendor_invoices WHERE source_id = ?").all(sourceId);
	return new Map(rows.map((r) => [r.order_id, r.id]));
}
/**
* Records a seller payout (or undoes one). `method` says how it was settled: 'cash' when the
* admin paid the seller in cash, 'bank' for a bank transfer / UPI. Returns true if a row changed.
*/
function setPayout(id, paid, ref = "", method = "") {
	const r = db()?.prepare(paid ? "UPDATE inv_vendor_invoices SET payout_status = 'PAID', paid_at = datetime('now'), payout_ref = ?, payout_method = ? WHERE id = ?" : "UPDATE inv_vendor_invoices SET payout_status = 'UNPAID', paid_at = NULL, payout_ref = ?, payout_method = ? WHERE id = ?").run(String(ref).trim().slice(0, 120), paid ? method : "", id);
	return !!r && Number(r.changes) > 0;
}
/** Totals for a vendor's earnings summary. */
function payoutSummary(sourceId) {
	const d = db();
	const z = {
		unpaid: 0,
		paid: 0,
		count: 0
	};
	if (!d) return z;
	return d.prepare(`SELECT COALESCE(SUM(CASE WHEN payout_status = 'UNPAID' THEN total END), 0) AS unpaid,
              COALESCE(SUM(CASE WHEN payout_status = 'PAID' THEN total END), 0) AS paid, COUNT(*) AS count
       FROM inv_vendor_invoices WHERE source_id = ?`).get(sourceId) ?? z;
}
var inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
})}`;
//#endregion
export { payoutLabel as a, setPayout as c, amountInWords as d, computeInvoice as f, money as h, issueVendorInvoice as i, vendorInvoice as l, invoiceEligible as m, inr as n, payoutMethod as o, ensureInvoiceNumber as p, invoiceIdsByOrder as r, payoutSummary as s, PAYOUT_METHODS as t, vendorInvoices as u };
