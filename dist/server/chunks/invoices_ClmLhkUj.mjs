import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { s as vendorInvoices } from "./invoices_BpX3uiuQ.mjs";
import { p as vendorFromCookies } from "./vendor_CzHM7gX_.mjs";
import { t as csvResponse } from "./export_XQxNu6Cv.mjs";
//#region src/pages/api/vendor/export/invoices.ts
var invoices_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
var GET = ({ cookies, url }) => {
	const vendor = vendorFromCookies(cookies);
	if (!vendor) return new Response("Unauthorized", { status: 401 });
	const status = url.searchParams.get("status") ?? "";
	const q = url.searchParams.get("q")?.trim() ?? "";
	const rows = vendorInvoices(vendor.id, {
		status,
		q
	}).map((inv) => [
		inv.invoice_no,
		inv.order_ref,
		inv.delivered_at,
		inv.lines.reduce((a, l) => a + l.qty, 0),
		inv.lines.map((l) => `${l.name} (x${l.qty})`).join("; "),
		inv.total,
		inv.payout_status,
		inv.payout_ref,
		inv.paid_at ?? "",
		inv.price_missing ? "Yes" : "No"
	]);
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	return csvResponse(`vendor-invoices-${vendor.slug || vendor.id}-${today}.csv`, [
		"Invoice No",
		"Order Ref",
		"Delivered At",
		"Total Units",
		"Items",
		"Amount (INR)",
		"Payout Status",
		"Payout Ref",
		"Paid At",
		"Price Missing"
	], rows);
};
//#endregion
//#region \0virtual:astro:page:src/pages/api/vendor/export/invoices@_@ts
var page = () => invoices_exports;
//#endregion
export { page };
