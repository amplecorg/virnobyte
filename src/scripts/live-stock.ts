/**
 * Live stock on shop pages.
 *
 * Shop pages are cached for a short while, so on load (and when the shopper comes back to the tab)
 * this asks /api/stock and flips "In stock" / "Out of stock" in place.
 *
 * Markup: any element with data-live-stock="<product slug>" may contain
 *   [data-stock-in]    shown only while in stock (Add to cart, Buy now)
 *   [data-stock-out]   shown only while out of stock
 *   [data-stock-left]  "Only N left" while stock is low
 *   [data-stock-line]  gets the class "out" while out of stock
 *   [data-stock-text]  its text becomes data-in (or "In stock") / "Out of stock"
 * and itself gets data-stock="1" or "0" (the product list's "In stock only" filter reads it).
 */
type Item = { inStock: boolean; left: number | null };

const MIN_GAP_MS = 10_000;
let last = 0;
let busy = false;

function apply(root: HTMLElement, it: Item) {
  root.dataset.stock = it.inStock ? '1' : '0';
  root.querySelectorAll<HTMLElement>('[data-stock-in]').forEach((el) => (el.hidden = !it.inStock));
  root.querySelectorAll<HTMLElement>('[data-stock-out]').forEach((el) => (el.hidden = it.inStock));
  root.querySelectorAll<HTMLElement>('[data-stock-left]').forEach((el) => {
    el.hidden = !(it.inStock && it.left);
    if (it.inStock && it.left) el.textContent = `Only ${it.left} left in stock — order soon`;
  });
  root.querySelectorAll<HTMLElement>('[data-stock-line]').forEach((el) => el.classList.toggle('out', !it.inStock));
  root.querySelectorAll<HTMLElement>('[data-stock-text]').forEach((el) => {
    el.textContent = it.inStock ? el.dataset.in || 'In stock' : 'Out of stock';
  });
}

async function refresh() {
  const now = Date.now();
  if (busy || now - last < MIN_GAP_MS) return;
  const roots = [...document.querySelectorAll<HTMLElement>('[data-live-stock]')];
  const slugs = [...new Set(roots.map((r) => r.dataset.liveStock || '').filter(Boolean))];
  if (!slugs.length) return;
  busy = true;
  last = now;
  try {
    const items: Record<string, Item> = {};
    for (let i = 0; i < slugs.length; i += 100) {
      const res = await fetch(`/api/stock?slugs=${encodeURIComponent(slugs.slice(i, i + 100).join(','))}`, {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!res.ok) return;
      const data = await res.json();
      Object.assign(items, data?.items ?? {});
    }
    for (const root of roots) {
      const it = items[root.dataset.liveStock || ''];
      if (it) apply(root, it);
    }
  } catch {
    // Offline or blocked: the page keeps what it was rendered with; cart and checkout re-check stock anyway.
  } finally {
    busy = false;
  }
}

refresh();
// Back/forward cache restores an old page; a returning tab may have been open a long time.
window.addEventListener('pageshow', (e) => {
  if ((e as PageTransitionEvent).persisted) {
    last = 0;
    refresh();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refresh();
});
