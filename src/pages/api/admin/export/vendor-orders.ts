import type { APIRoute } from 'astro';
import { all } from '@/lib/db';
import { csvResponse } from '@/lib/inventory/export';
import { ALLOCATION_SELECT, type AllocationView } from '@/lib/inventory/stock';

const GROUPS: Record<string, string[]> = {
  open: ['UNASSIGNED', 'ASSIGNED', 'ACCEPTED'],
  UNASSIGNED: ['UNASSIGNED'],
  ASSIGNED: ['ASSIGNED', 'ACCEPTED'],
  SHIPPED: ['SHIPPED'],
  DELIVERED: ['DELIVERED'],
  HELD: ['HELD'],
  closed: ['REJECTED', 'CANCELLED', 'EXPIRED', 'RETURNED'],
};

export const GET: APIRoute = ({ locals, url }) => {
  if (!locals.user || (locals.user.role !== 'admin' && locals.user.role !== 'superadmin')) {
    return new Response('Unauthorized', { status: 401 });
  }

  const status = url.searchParams.get('status') ?? 'ALL';
  const sourceFilter = Number(url.searchParams.get('source')) || 0;
  const orderQ = url.searchParams.get('order')?.trim() ?? '';

  const where: string[] = [];
  const params: any[] = [];
  if (orderQ) {
    where.push('(o.order_id LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)');
    params.push(`%${orderQ}%`, `%${orderQ}%`, `%${orderQ}%`);
  } else if (status !== 'ALL' && GROUPS[status]) {
    where.push(`a.status IN (${GROUPS[status].map(() => '?').join(',')})`);
    params.push(...GROUPS[status]);
  }
  if (sourceFilter) {
    where.push('a.source_id = ?');
    params.push(sourceFilter);
  }

  const list = all<AllocationView>(
    `${ALLOCATION_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY a.id DESC LIMIT 5000`,
    ...params,
  );

  const rows = list.map((a) => [
    a.id,
    a.order_ref,
    a.created_at,
    a.status,
    a.source_name || 'Unassigned',
    a.product_id,
    a.product_name,
    a.qty,
    a.courier,
    a.tracking_no,
    a.assigned_at ?? '',
    a.shipped_at ?? '',
    a.delivered_at ?? '',
    a.customer_name,
    a.customer_phone,
    a.city,
    a.state,
    a.pincode,
  ]);

  const today = new Date().toISOString().slice(0, 10);
  return csvResponse(
    `admin-vendor-orders-${today}.csv`,
    [
      'Allocation ID',
      'Order Ref',
      'Order Created At',
      'Status',
      'Vendor / Source',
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
