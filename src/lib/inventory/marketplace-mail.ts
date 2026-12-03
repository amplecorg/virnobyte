import { sendEmail } from '../mail';
import { getSettings } from '../settings';
import { escapeHtml } from '../format';
import { siteOrigin } from './notify';

/** Seller onboarding and listing-review emails. Fire-and-forget: a mail failure never blocks the action. */

const env = (typeof process !== 'undefined' ? process.env : {}) as Record<string, string | undefined>;
const teamEmail = () => env.INVENTORY_ALERT_EMAIL || getSettings().business.email;
const h = (s: unknown) => escapeHtml(String(s ?? ''));

function shell(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f6f9;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1e293b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:600px;background:#fff;border:1px solid #e2e8f0;border-radius:12px" cellpadding="0" cellspacing="0">
<tr><td style="background:#0b2545;padding:20px 28px;border-radius:12px 12px 0 0;color:#fff;font-weight:800;font-size:20px">VIRNO<span style="color:#38bdf8">BYTE</span> <span style="font-weight:400;font-size:14px">Seller Hub</span></td></tr>
<tr><td style="padding:26px 28px;font-size:15px;line-height:1.55"><h1 style="margin:0 0 14px;font-size:20px">${h(title)}</h1>${body}</td></tr>
</table></td></tr></table></body></html>`;
}

function send(to: string, subject: string, title: string, paragraphs: string[]) {
  if (!to) return;
  const html = shell(title, paragraphs.map((p) => `<p style="margin:0 0 12px">${p}</p>`).join(''));
  const text = [title, ...paragraphs.map((p) => p.replace(/<[^>]+>/g, ''))].join('\n\n');
  sendEmail({ to, subject, html, text })
    .then((r: any) => {
      if (!r?.success) console.warn(`[Marketplace] email to ${to} failed: ${r?.error}`);
    })
    .catch((e: any) => console.warn(`[Marketplace] email to ${to} failed: ${e?.message}`));
}

export function mailApplicationReceived(v: { id: number; name: string; contact_name: string; email: string; phone: string; city: string; gstin: string }) {
  send(v.email, 'We received your seller application', `Thanks, ${v.contact_name}!`, [
    `Your application to sell on Virnobyte as <b>${h(v.name)}</b> is under review.`,
    'Our team checks your details within 1–2 working days. You will get an email as soon as your Seller Hub account is switched on.',
  ]);
  send(teamEmail(), `New seller application: ${v.name}`, 'New seller application', [
    `<b>${h(v.name)}</b> · ${h(v.contact_name)} · ${h(v.phone)} · ${h(v.email)} · ${h(v.city)}${v.gstin ? ` · GSTIN ${h(v.gstin)}` : ''}`,
    `<a href="${siteOrigin()}/admin/inventory/sources/${v.id}">Review the application →</a>`,
  ]);
}

export function mailApplicationDecision(v: { name: string; email: string; slug: string }, approved: boolean, note: string) {
  if (approved) {
    send(v.email, 'Your Virnobyte seller account is live', 'Welcome to Virnobyte Seller Hub', [
      `Good news — <b>${h(v.name)}</b> is approved to sell on Virnobyte.`,
      `Sign in with your email and password at <a href="${siteOrigin()}/vendor/login">${siteOrigin()}/vendor/login</a> (or your own link <a href="${siteOrigin()}/${h(v.slug)}">${siteOrigin()}/${h(v.slug)}</a>).`,
      'Next: add your products and stock under <b>Inventory</b>, set your price, and keep your stock confirmed so customers can buy.',
    ]);
  } else {
    send(v.email, 'About your Virnobyte seller application', 'Application not approved', [
      `We could not approve <b>${h(v.name)}</b> as a seller right now.`,
      note ? `Reason: ${h(note)}` : '',
      'Reply to this email if you would like to update your details and apply again.',
    ].filter(Boolean));
  }
}

export function mailListingSubmitted(vendorName: string, productName: string, id: number) {
  send(teamEmail(), `New product listing to review: ${productName}`, 'New product listing', [
    `<b>${h(vendorName)}</b> wants to sell <b>${h(productName)}</b>.`,
    `<a href="${siteOrigin()}/admin/inventory/listings?id=${id}">Review the listing →</a>`,
  ]);
}

export function mailListingDecision(to: string, productName: string, approved: boolean, note: string, productSlug = '') {
  if (!to) return;
  send(
    to,
    approved ? `Listing approved: ${productName}` : `Listing not approved: ${productName}`,
    approved ? 'Your product is live' : 'Listing not approved',
    approved
      ? [
          `<b>${h(productName)}</b> is now on the Virnobyte store${productSlug ? ` (<a href="${siteOrigin()}/products/${h(productSlug)}">view it</a>)` : ''}.`,
          'It is in your Inventory with the stock you entered. Orders for it will appear under Orders.',
        ]
      : [`We could not approve <b>${h(productName)}</b>.`, note ? `Reason: ${h(note)}` : '', 'You can fix the details and submit it again from Seller Hub → Listings.'].filter(Boolean),
  );
}
