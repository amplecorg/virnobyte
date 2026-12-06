/**
 * How an order's status reads to the customer (account page, cancel page).
 * One place, so every customer screen uses the same words and the same progress steps.
 */

export const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: 'Awaiting payment',
  AWAITING_OTP: 'Awaiting confirmation',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Being packed',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export type StatusTone = 'wait' | 'info' | 'go' | 'good' | 'bad';

export function orderStatusLabel(status: string | null | undefined): string {
  const s = String(status || '').toUpperCase();
  return ORDER_STATUS_LABEL[s] ?? (s ? s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, ' ') : 'Placed');
}

export function orderStatusTone(status: string | null | undefined): StatusTone {
  switch (String(status || '').toUpperCase()) {
    case 'DELIVERED':
      return 'good';
    case 'CANCELLED':
      return 'bad';
    case 'OUT_FOR_DELIVERY':
      return 'go';
    case 'CONFIRMED':
    case 'PROCESSING':
      return 'info';
    default:
      return 'wait';
  }
}

/** Open orders: still on their way (or waiting for payment). */
export function isOrderActive(status: string | null | undefined): boolean {
  return !['DELIVERED', 'CANCELLED'].includes(String(status || '').toUpperCase());
}

export const ORDER_STEPS = ['Ordered', 'Confirmed', 'Packed', 'Out for delivery', 'Delivered'] as const;

/** Index of the last completed step in ORDER_STEPS, or -1 for a cancelled order. */
export function orderStepIndex(status: string | null | undefined): number {
  switch (String(status || '').toUpperCase()) {
    case 'CANCELLED':
      return -1;
    case 'CONFIRMED':
      return 1;
    case 'PROCESSING':
      return 2;
    case 'OUT_FOR_DELIVERY':
      return 3;
    case 'DELIVERED':
      return 4;
    default:
      return 0;
  }
}

export function paymentLabel(o: { payment_method: string; payment_status: string }): string {
  if (o.payment_status === 'PAID') return o.payment_method === 'cod' ? 'Paid on delivery' : 'Paid online';
  if (o.payment_method === 'cod') return 'Cash on delivery';
  return o.payment_status === 'PENDING' ? 'Online payment pending' : 'Online payment';
}
