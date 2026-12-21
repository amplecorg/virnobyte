import type { APIRoute } from 'astro';
import { csvResponse } from '@/lib/inventory/export';
import { PAYOUT_METHODS, vendorInvoices } from '@/lib/inventory/invoices';

export const GET: APIRoute = ({ locals, url }) => {
  if (!locals.user || (locals.user.role !== 'admin' && locals.user.role !== 'superadmin')) {
    return new Response('Unauthorized', { status: 401 });
  }

  const source = Number(url.searchParams.get('source')) || 0;
  const status = url.searchParams.get('status') ?? 'ALL';
  const q = url.searchParams.get('q')?.trim() ?? '';

  const list = vendorInvoices(source || null, { status: status === 'ALL' ? '' : status, q });

  const rows = list.map((inv) => [
    inv.invoice_no,
    inv.vendor_name,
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
    `admin-vendor-invoices-${today}.csv`,
    [
      'Invoice No',
      'Vendor',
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
