import { n as getSettings } from "./settings_BPg9oW5T.mjs";
import { r as sendEmail } from "./mail_Bt1URY9s.mjs";
import { n as escapeHtml } from "./format_6aaLy6w7.mjs";
import { n as siteOrigin } from "./notify_iaafw-iR.mjs";
//#region src/lib/inventory/marketplace-mail.ts
/** Seller onboarding and listing-review emails. Fire-and-forget: a mail failure never blocks the action. */
var env = typeof process !== "undefined" ? process.env : {};
var teamEmail = () => env.INVENTORY_ALERT_EMAIL || getSettings().business.email;
var h = (s) => escapeHtml(String(s ?? ""));
function shell(title, body) {
	return `<!doctype html><html><body style="margin:0;background:#f4f6f9;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1e293b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:600px;background:#fff;border:1px solid #e2e8f0;border-radius:12px" cellpadding="0" cellspacing="0">
<tr><td style="background:#0b2545;padding:20px 28px;border-radius:12px 12px 0 0;color:#fff;font-weight:800;font-size:20px">VIRNO<span style="color:#38bdf8">BYTE</span> <span style="font-weight:400;font-size:14px">Seller Hub</span></td></tr>
<tr><td style="padding:26px 28px;font-size:15px;line-height:1.55"><h1 style="margin:0 0 14px;font-size:20px">${h(title)}</h1>${body}</td></tr>
</table></td></tr></table></body></html>`;
}
function send(to, subject, title, paragraphs) {
	if (!to) return;
	const html = shell(title, paragraphs.map((p) => `<p style="margin:0 0 12px">${p}</p>`).join(""));
	const text = [title, ...paragraphs.map((p) => p.replace(/<[^>]+>/g, ""))].join("\n\n");
	sendEmail({
		to,
		subject,
		html,
		text
	}).then((r) => {
		if (!r?.success) console.warn(`[Marketplace] email to ${to} failed: ${r?.error}`);
	}).catch((e) => console.warn(`[Marketplace] email to ${to} failed: ${e?.message}`));
}
function mailApplicationReceived(v) {
	send(v.email, "We received your seller application", `Thanks, ${v.contact_name}!`, [`Your application to sell on Virnobyte as <b>${h(v.name)}</b> is under review.`, "Our team checks your details within 1–2 working days. You will get an email as soon as your Seller Hub account is switched on."]);
	send(teamEmail(), `New seller application: ${v.name}`, "New seller application", [`<b>${h(v.name)}</b> · ${h(v.contact_name)} · ${h(v.phone)} · ${h(v.email)} · ${h(v.city)}${v.gstin ? ` · GSTIN ${h(v.gstin)}` : ""}`, `<a href="${siteOrigin()}/admin/inventory/sources/${v.id}">Review the application →</a>`]);
}
function mailApplicationDecision(v, approved, note) {
	if (approved) send(v.email, "Your Virnobyte seller account is live", "Welcome to Virnobyte Seller Hub", [
		`Good news — <b>${h(v.name)}</b> is approved to sell on Virnobyte.`,
		`Sign in with your email and password at <a href="${siteOrigin()}/vendor/login">${siteOrigin()}/vendor/login</a> (or your own link <a href="${siteOrigin()}/${h(v.slug)}">${siteOrigin()}/${h(v.slug)}</a>).`,
		"Next: add your products and stock under <b>Inventory</b>, set your price, and keep your stock confirmed so customers can buy."
	]);
	else send(v.email, "About your Virnobyte seller application", "Application not approved", [
		`We could not approve <b>${h(v.name)}</b> as a seller right now.`,
		note ? `Reason: ${h(note)}` : "",
		"Reply to this email if you would like to update your details and apply again."
	].filter(Boolean));
}
function mailListingSubmitted(vendorName, productName, id) {
	send(teamEmail(), `New product listing to review: ${productName}`, "New product listing", [`<b>${h(vendorName)}</b> wants to sell <b>${h(productName)}</b>.`, `<a href="${siteOrigin()}/admin/inventory/listings?id=${id}">Review the listing →</a>`]);
}
function mailListingDecision(to, productName, approved, note, productSlug = "") {
	if (!to) return;
	send(to, approved ? `Listing approved: ${productName}` : `Listing not approved: ${productName}`, approved ? "Your product is live" : "Listing not approved", approved ? [`<b>${h(productName)}</b> is now on the Virnobyte store${productSlug ? ` (<a href="${siteOrigin()}/products/${h(productSlug)}">view it</a>)` : ""}.`, "It is in your Inventory with the stock you entered. Orders for it will appear under Orders."] : [
		`We could not approve <b>${h(productName)}</b>.`,
		note ? `Reason: ${h(note)}` : "",
		"You can fix the details and submit it again from Seller Hub → Listings."
	].filter(Boolean));
}
//#endregion
export { mailListingSubmitted as i, mailApplicationReceived as n, mailListingDecision as r, mailApplicationDecision as t };
