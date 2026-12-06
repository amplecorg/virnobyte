import type { APIRoute } from 'astro';
import { rateLimit } from '@/lib/auth';
import { all } from '@/lib/db';
import { json } from '@/lib/commerce/http';
import { availableFor } from '@/lib/inventory/stock';

/** Exact counts are shown to shoppers only when stock is this low ("Only 2 left"). */
const LOW = 3;

/**
 * GET /api/stock?slugs=a,b,c
 * Live stock for shop pages. Those pages are cached for a short while, so they ask here on load and
 * show "In stock" / "Out of stock" as it is right now, e.g. the moment the last unit is ordered or a
 * cancelled order puts it back.
 */
export const GET: APIRoute = async (ctx) => {
  if (!rateLimit(`stock:${ctx.clientAddress}`, 120, 60_000)) return json({ ok: false, error: 'Too many requests.' }, 429);
  const slugs = [
    ...new Set(
      String(ctx.url.searchParams.get('slugs') ?? '')
        .split(',')
        .map((s) => s.trim().slice(0, 120))
        .filter(Boolean),
    ),
  ].slice(0, 100);
  if (!slugs.length) return json({ ok: true, items: {} });

  const rows = all<{ id: number; slug: string; in_stock: number }>(
    `SELECT id, slug, in_stock FROM products WHERE published = 1 AND slug IN (${slugs.map(() => '?').join(',')})`,
    ...slugs,
  );
  const items: Record<string, { inStock: boolean; left: number | null }> = {};
  for (const r of rows) {
    const live = availableFor(r.id);
    const inStock = live == null ? !!r.in_stock : live > 0;
    items[r.slug] = { inStock, left: live != null && live > 0 && live <= LOW ? live : null };
  }
  return json({ ok: true, items });
};
