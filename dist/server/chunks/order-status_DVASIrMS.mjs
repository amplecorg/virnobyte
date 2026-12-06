//#region src/lib/commerce/order-status.ts
/**
* How an order's status reads to the customer (account page, cancel page).
* One place, so every customer screen uses the same words and the same progress steps.
*/
var ORDER_STATUS_LABEL = {
	PENDING_PAYMENT: "Awaiting payment",
	AWAITING_OTP: "Awaiting confirmation",
	CONFIRMED: "Confirmed",
	PROCESSING: "Being packed",
	OUT_FOR_DELIVERY: "Out for delivery",
	DELIVERED: "Delivered",
	CANCELLED: "Cancelled"
};
function orderStatusLabel(status) {
	const s = String(status || "").toUpperCase();
	return ORDER_STATUS_LABEL[s] ?? (s ? s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, " ") : "Placed");
}
function orderStatusTone(status) {
	switch (String(status || "").toUpperCase()) {
		case "DELIVERED": return "good";
		case "CANCELLED": return "bad";
		case "OUT_FOR_DELIVERY": return "go";
		case "CONFIRMED":
		case "PROCESSING": return "info";
		default: return "wait";
	}
}
/** Open orders: still on their way (or waiting for payment). */
function isOrderActive(status) {
	return !["DELIVERED", "CANCELLED"].includes(String(status || "").toUpperCase());
}
var ORDER_STEPS = [
	"Ordered",
	"Confirmed",
	"Packed",
	"Out for delivery",
	"Delivered"
];
/** Index of the last completed step in ORDER_STEPS, or -1 for a cancelled order. */
function orderStepIndex(status) {
	switch (String(status || "").toUpperCase()) {
		case "CANCELLED": return -1;
		case "CONFIRMED": return 1;
		case "PROCESSING": return 2;
		case "OUT_FOR_DELIVERY": return 3;
		case "DELIVERED": return 4;
		default: return 0;
	}
}
function paymentLabel(o) {
	if (o.payment_status === "PAID") return o.payment_method === "cod" ? "Paid on delivery" : "Paid online";
	if (o.payment_method === "cod") return "Cash on delivery";
	return o.payment_status === "PENDING" ? "Online payment pending" : "Online payment";
}
//#endregion
export { orderStepIndex as a, orderStatusTone as i, isOrderActive as n, paymentLabel as o, orderStatusLabel as r, ORDER_STEPS as t };
