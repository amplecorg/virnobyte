import { defineMiddleware } from 'astro:middleware';
import { isAdminRole, userFromCookies } from './lib/auth';
import { generatePageMarkdown } from './lib/agent-markdown';
import { startInventoryJobs } from './lib/inventory/jobs';

// Old WordPress URLs → new canonical pages (permanent redirects keep their link equity).
const LEGACY: Record<string, string> = {
  '/memberships': '/membership',
  '/shop': '/products',
  '/my-account': '/account',
  '/terms-conditions': '/terms-and-conditions',
  '/terms-and-condition': '/terms-and-conditions',
  '/refund_returns': '/terms-and-conditions',
  '/policies': '/terms-and-conditions',
  '/cpu-desktop-and-laptop': '/services/computer-repair',
  '/annual-maintenance-contract': '/services/amc-services',
  '/latest-news': '/blog',
  '/contact-us': '/contact',
  '/our-certificates': '/about#certificates',
  '/our-leadership-vision': '/about',
  '/about-us': '/about',
  '/it-annual-maintenance-contract-amc-terms-and-conditions': '/terms-and-conditions',
  '/product/canon-printer': '/products',
  '/product/basic-plan': '/membership',
  '/product/professional-it-support': '/membership',
  '/product/enterprise-it-care': '/membership',
  '/product/premium-it-partner': '/membership',
};

// Old retired WordPress URLs that should be permanently dropped from search indexing (HTTP 410 Gone).
const GONE_LEGACY = new Set([
  '/our-services',
  '/quality-it-hardware-services-2',
  '/cpu-desktop-and-laptop-repair-policy',
  '/board-committee',
]);

const PRIVATE = /^\/(admin|account|api|vendor)(\/|$)/;
// Per-shopper pages: must never be stored by a shared cache or indexed.
const SHOPPER = /^\/(cart|checkout|order-success|order-verify)(\/|$)/;

export const onRequest = defineMiddleware(async (ctx, next) => {
  // Inventory upkeep (hold expiry, stale-stock re-sync); starts once per process.
  try {
    startInventoryJobs();
  } catch (err: any) {
    console.error('[Inventory] could not start background jobs:', err?.message);
  }
  const url = ctx.url;
  // Use the raw request path: Astro may normalise ctx.url's trailing slash.
  const pathname = new URL(ctx.request.url).pathname;

  // Enforce primary domain (https://virnobyte.com) and canonical path in a single 301 hop (no redirect chains).
  const rawHost = (ctx.request.headers.get('x-forwarded-host') || ctx.request.headers.get('host') || url.host)
    .toLowerCase()
    .split(',')[0]
    .trim()
    .replace(/:\d+$/, '');
  const rawProto = (ctx.request.headers.get('x-forwarded-proto') || url.protocol.replace(':', ''))
    .toLowerCase()
    .split(',')[0]
    .trim();
  const isProdDomain = rawHost === 'virnobyte.com' || rawHost === 'www.virnobyte.com';
  const needsDomainRedirect = isProdDomain && (rawHost === 'www.virnobyte.com' || rawProto === 'http');

  if ((ctx.request.method === 'GET' || ctx.request.method === 'HEAD') && !pathname.startsWith('/_') && !pathname.startsWith('/uploads/')) {
    let clean = pathname.replace(/\/{2,}/g, '/');
    if (clean.length > 1 && clean.endsWith('/')) clean = clean.replace(/\/+$/, '');
    if (!PRIVATE.test(clean)) clean = clean.toLowerCase();
    if (GONE_LEGACY.has(clean)) {
      return new Response('410 Gone', {
        status: 410,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }
    const target = LEGACY[clean] ?? clean;
    if (needsDomainRedirect) {
      return ctx.redirect(`https://virnobyte.com${target}${url.search}`, 301);
    }
    if (target !== pathname) {
      return ctx.redirect(target + url.search, 301);
    }
  } else if (needsDomainRedirect && (ctx.request.method === 'GET' || ctx.request.method === 'HEAD')) {
    return ctx.redirect(`https://virnobyte.com${pathname}${url.search}`, 301);
  }

  // Content negotiation for AI agents: return clean, token-efficient Markdown if requested
  const accept = ctx.request.headers.get('accept') || '';
  const wantsMarkdown =
    accept.includes('text/markdown') ||
    accept.includes('text/x-markdown') ||
    url.searchParams.get('format') === 'markdown';

  if (wantsMarkdown && ctx.request.method === 'GET' && !PRIVATE.test(pathname) && !SHOPPER.test(pathname)) {
    const md = generatePageMarkdown(pathname, url.origin);
    if (md) {
      return new Response(md, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Vary': 'Accept',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
        },
      });
    }
  }

  let user = null;
  try {
    user = userFromCookies(ctx.cookies);
  } catch (err: any) {
    console.error('[Middleware Auth Error]:', err?.message);
  }
  ctx.locals.user = user;

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!user || !isAdminRole(user.role)) return ctx.redirect(`/admin/login?next=${encodeURIComponent(pathname)}`);
  }
  if (pathname.startsWith('/api/admin') && (!user || !isAdminRole(user.role))) {
    return new Response('Forbidden', { status: 403 });
  }
  if (
    pathname === '/account' ||
    (pathname.startsWith('/account/') &&
      !/^\/account\/(login|register|forgot-password|reset-password|google|google\/callback)$/.test(pathname))
  ) {
    if (!user) return ctx.redirect(`/account/login?next=${encodeURIComponent(pathname + url.search)}`);
  }

  // Without login the user should not be able to place an order or access checkout
  if (pathname === '/checkout' || pathname.startsWith('/checkout/')) {
    if (!user) return ctx.redirect(`/account/login?next=${encodeURIComponent(pathname + url.search)}`);
  }

  const res = await next();
  const h = res.headers;
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('X-Frame-Options', 'SAMEORIGIN');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (res.status === 200 && (pathname.startsWith('/fonts/') || pathname.startsWith('/_astro/'))) {
    h.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (PRIVATE.test(pathname) || SHOPPER.test(pathname)) {
    h.set('Cache-Control', 'private, no-store');
    h.set('X-Robots-Tag', 'noindex, nofollow');
  } else if (!h.has('Cache-Control') && (h.get('content-type') ?? '').includes('text/html')) {
    // Short shared cache; admin edits appear within a minute on a CDN.
    h.set('Cache-Control', user ? 'private, no-cache' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=600');
  }
  return res;
});
