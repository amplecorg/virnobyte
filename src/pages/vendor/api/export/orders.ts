import type { APIRoute } from 'astro';
import { csvResponse } from '@/lib/inventory/export';
import { sellerOrders, type OrderTab } from '@/lib/inventory/seller';
import { vendorFromCookies } from '@/lib/inventory/vendor';

const TABS: OrderTab[] = ['unshipped', 'shipped', 'delivered', 'cancelled'];

export const GET: APIRoute = ({ cookies, url }) => {
  const vendor = vendorFromCookies(cookies);
  if (!vendor) return new Response('Unauthorized', { status: 401 });

  const tabParam = url.searchParams.get('tab') ?? 'all';
  const q = url.searchParams.get('q')?.trim() ?? '';
  const tabsToExport = TABS.includes(tabParam as OrderTab) && !q ? [tabParam as OrderTab] : TABS;

  const rows: (string | number | null | undefined)[][] = [];
  for (const t of tabsToExport) {
    const orders = sellerOrders(vendor.id, t, q, 2000);
    for (const o of orders) {
      for (const line of o.lines) {
        rows.push([
          o.ref,
          o.placedAt,
          t.toUpperCase(),
          line.status,
          line.product_id,
          line.product_name,
          line.qty,
          line.courier,
          line.tracking_no,
          line.assigned_at ?? '',
          line.shipped_at ?? '',
          line.delivered_at ?? '',
          o.customer.name,
          o.customer.phone,
          o.customer.city,
          o.customer.state,
          o.customer.pincode,
        ]);
      }
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  return csvResponse(
    `vendor-orders-${vendor.slug || vendor.id}-${today}.csv`,
    [
      'Order Ref',
      'Placed At',
      'Tab',
      'Line Status',
      'Product ID',
      'Product Name',
      'Qty',
      'Courier',
      'Tracking No',
      'Assigned At',
      'Shipped At',
      'Delivered At',
      'Customer Name',
      'Customer Phone',
      'City',
      'State',
      'Pincode',
    ],
    rows,
  );
};
