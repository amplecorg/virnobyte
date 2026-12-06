import type { APIRoute } from 'astro';
import { csvResponse } from '@/lib/inventory/export';
import { PAYOUT_METHODS, vendorInvoices } from '@/lib/inventory/invoices';
import { vendorFromCookies } from '@/lib/inventory/vendor';

export const GET: APIRoute = ({ cookies, url }) => {
  const vendor = vendorFromCookies(cookies);
  if (!vendor) return new Response('Unauthorized', { status: 401 });

  const status = url.searchParams.get('status') ?? '';
  const q = url.searchParams.get('q')?.trim() ?? '';
  const list = vendorInvoices(vendor.id, { status, q });

  const rows = list.map((inv) => [
    inv.invoice_no,
    inv.order_ref,
    inv.delivered_at,
    inv.lines.reduce((a, l) => a + l.qty, 0),
    inv.lines.map((l) => `${l.name} (x${l.qty})`).join('; '),
    inv.total,
    inv.payout_status,
    inv.payout_method ? PAYOUT_METHODS[inv.payout_method] : '',
    inv.payout_ref,
    inv.paid_at ?? '',
    inv.price_missing ? 'Yes' : 'No',
  ]);

  const today = new Date().toISOString().slice(0, 10);
  return csvResponse(
    `vendor-invoices-${vendor.slug || vendor.id}-${today}.csv`,
    [
      'Invoice No',
      'Order Ref',
      'Delivered At',
      'Total Units',
      'Items',
      'Amount (INR)',
      'Payout Status',
      'Paid By',
      'Payout Ref',
      'Paid At',
      'Price Missing',
    ],
    rows,
  );
};
