import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { p as vendorFromCookies } from "./vendor_CzHM7gX_.mjs";
import { f as sellerOrders } from "./seller_B2tCJTVQ.mjs";
import { t as csvResponse } from "./export_XQxNu6Cv.mjs";
//#region src/pages/api/vendor/export/orders.ts
var orders_exports = /* @__PURE__ */ __exportAll({ GET: () => GET });
var TABS = [
	"unshipped",
	"shipped",
	"delivered",
	"cancelled"
];
var GET = ({ cookies, url }) => {
	const vendor = vendorFromCookies(cookies);
	if (!vendor) return new Response("Unauthorized", { status: 401 });
	const tabParam = url.searchParams.get("tab") ?? "all";
	const q = url.searchParams.get("q")?.trim() ?? "";
	const tabsToExport = TABS.includes(tabParam) && !q ? [tabParam] : TABS;
	const rows = [];
	for (const t of tabsToExport) {
		const orders = sellerOrders(vendor.id, t, q, 2e3);
		for (const o of orders) for (const line of o.lines) rows.push([
			o.ref,
			o.placedAt,
			t.toUpperCase(),
			line.status,
			line.product_id,
			line.product_name,
			line.qty,
			line.courier,
			line.tracking_no,
			line.assigned_at ?? "",
			line.shipped_at ?? "",
			line.delivered_at ?? "",
			o.customer.name,
			o.customer.phone,
			o.customer.city,
			o.customer.state,
			o.customer.pincode
		]);
	}
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	return csvResponse(`vendor-orders-${vendor.slug || vendor.id}-${today}.csv`, [
		"Order Ref",
		"Placed At",
		"Tab",
		"Line Status",
		"Product ID",
		"Product Name",
		"Qty",
		"Courier",
		"Tracking No",
		"Assigned At",
		"Shipped At",
		"Delivered At",
		"Customer Name",
		"Customer Phone",
		"City",
		"State",
		"Pincode"
	], rows);
};
//#endregion
//#region \0virtual:astro:page:src/pages/api/vendor/export/orders@_@ts
var page = () => orders_exports;
//#endregion
export { page };
