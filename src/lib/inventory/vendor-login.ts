import type { AstroGlobal } from 'astro';
import { maskEmail, maskPhone, rateLimit, sendAuthOtp, verifyAuthOtp, type OtpChannel } from '../auth';
import { isSecure } from '../commerce/http';
import { checkVendorPassword, startVendorSession, vendorByToken, vendorContact, type VendorContact } from './vendor';

/**
 * Seller Hub sign-in, the same two steps customers use:
 *   1. Vendor ID / email / mobile + password  →  a 6-digit code by SMS, Gmail or both
 *   2. the code                                →  signed in
 * Used by /vendor/login and by each vendor's own link (/<slug>).
 *
 * The old private portal link (/vendor/access?t=…) only replaces step 1: the link says who the
 * seller is, and they still need the code sent to their registered mobile / email.
 */
export interface VendorSignInState {
  step: 'form' | 'otp';
  error: string;
  info: string;
  identifier: string;
  vendorId: number;
  sentTo: string;
  devCode?: string;
  /** Seconds before "Resend" unlocks (the server's 60-second cooldown after a send). */
  resendIn: number;
  channel: OtpChannel;
  /** Set when a valid private portal link was opened: who it belongs to. */
  link?: { token: string; name: string };
}

export interface VendorSignInOptions {
  /** On a vendor's own page (/<slug>): the ID must belong to that vendor. */
  slug?: string;
  /** /vendor/access: the private link token (query `t`, then form field `t`) replaces ID + password. */
  viaLink?: boolean;
}

const LINK_BROKEN = 'This sign-in link does not work. It may be old, replaced, or copied incompletely. Sign in with your Vendor ID and password instead.';

export const vendorOtpKey = (vendorId: number) => `vendor:${vendorId}`;

/** The brand panel beside Seller Hub sign-in forms. */
export const SELLER_PERKS = [
  { icon: 'truck', title: 'Orders from across India', text: 'We bring the buyers. You pack and ship.' },
  { icon: 'layers', title: 'Live stock', text: 'Your stock updates the store instantly' },
  { icon: 'receipt', title: 'GST supply invoices', text: 'Issued for you on every delivery' },
  { icon: 'wallet', title: 'Clear payouts', text: 'See what is paid and what is due' },
] as const;

/** "ab***@gmail.com and +91 ******3210", for "we sent a code to …" when no send result is at hand. */
export function maskedContact(v: Pick<VendorContact, 'email' | 'phone'>, channel: OtpChannel): string {
  const parts = [
    channel !== 'sms' && v.email ? maskEmail(v.email) : '',
    channel !== 'email' && v.phone ? maskPhone(v.phone) : '',
  ].filter(Boolean);
  return parts.join(' and ') || 'your registered email or mobile';
}

const pickChannel = (raw: FormDataEntryValue | null): OtpChannel => (raw === 'email' || raw === 'both' ? raw : 'sms');

/** Looks up the seller a private portal link belongs to (rate-limited, as tokens can be guessed at). */
function linkVendor(Astro: AstroGlobal, token: string): { ok: true; vendor?: VendorContact } | { ok: false } {
  if (!rateLimit(`vendor-access:${Astro.clientAddress}`, 20, 10 * 60_000)) return { ok: false };
  const t = vendorByToken(token);
  return { ok: true, vendor: t ? vendorContact(t.id) : undefined };
}

export async function vendorSignIn(Astro: AstroGlobal, opts: VendorSignInOptions = {}): Promise<VendorSignInState | Response> {
  const { slug, viaLink = false } = opts;
  const state: VendorSignInState = { step: 'form', error: '', info: '', identifier: '', vendorId: 0, sentTo: '', resendIn: 0, channel: 'sms' };
  if (Astro.request.method !== 'POST') {
    if (viaLink) {
      const token = Astro.url.searchParams.get('t') ?? '';
      const found = token ? linkVendor(Astro, token) : { ok: true as const, vendor: undefined };
      if (!found.ok) state.error = 'Too many attempts. Please wait a few minutes and try again.';
      else if (found.vendor) state.link = { token, name: found.vendor.name };
      else state.error = LINK_BROKEN;
    }
    return state;
  }

  const f = await Astro.request.formData();
  const action = String(f.get('action') ?? 'start');
  state.channel = pickChannel(f.get('otpChannel'));
  state.identifier = String(f.get('identifier') ?? '').trim().slice(0, 160);

  if (action === 'verify' || action === 'resend') {
    state.step = 'otp';
    state.vendorId = Number(f.get('vid')) || 0;
    const v = state.vendorId ? vendorContact(state.vendorId) : undefined;
    if (!v) {
      state.step = 'form';
      state.error = 'Please sign in again.';
      return state;
    }
    state.sentTo = maskedContact(v, state.channel);

    if (action === 'verify') {
      if (!rateLimit(`vendor-otp:${Astro.clientAddress}:${v.id}`, 10, 15 * 60_000)) {
        state.error = 'Too many attempts. Wait 15 minutes and try again.';
        return state;
      }
      const check = verifyAuthOtp<{ vendorId?: number }>('vendor_login', vendorOtpKey(v.id), String(f.get('otp') ?? ''));
      if (!check.ok || check.payload?.vendorId !== v.id) {
        state.error = check.error || 'Invalid or expired code.';
        return state;
      }
      startVendorSession(Astro.cookies, v.id, isSecure(Astro));
      return Astro.redirect('/vendor', 303);
    }

    const res = await sendAuthOtp({
      purpose: 'vendor_login',
      key: vendorOtpKey(v.id),
      email: v.email,
      phone: v.phone,
      name: v.name,
      channel: state.channel,
      resend: true,
    });
    if (!res.ok) state.error = res.error || 'Could not send a new code.';
    else {
      state.info = 'A new 6-digit code has been sent.';
      state.sentTo = res.sentTo || state.sentTo;
      state.devCode = res.devCode;
      state.resendIn = 60;
    }
    return state;
  }

  // Step 1: ID + password, or the private link.
  let v: VendorContact;
  if (viaLink) {
    const token = String(f.get('t') ?? '');
    const found = linkVendor(Astro, token);
    if (!found.ok) {
      state.error = 'Too many attempts. Please wait a few minutes and try again.';
      return state;
    }
    if (!found.vendor) {
      state.error = LINK_BROKEN;
      return state;
    }
    state.link = { token, name: found.vendor.name };
    v = found.vendor;
  } else {
    if (!rateLimit(`vendor-login:${Astro.clientAddress}`, 12, 10 * 60_000)) {
      state.error = 'Too many sign-in attempts. Please wait a few minutes and try again.';
      return state;
    }
    const checked = checkVendorPassword({ identifier: state.identifier, password: String(f.get('password') ?? ''), slug });
    if (!checked.ok) {
      state.error = checked.error;
      return state;
    }
    v = checked.vendor;
  }
  const res = await sendAuthOtp({
    purpose: 'vendor_login',
    key: vendorOtpKey(v.id),
    email: v.email,
    phone: v.phone,
    name: v.name,
    channel: state.channel,
    payload: { vendorId: v.id },
  });
  if (!res.ok) {
    state.error = res.error || 'Could not send the sign-in code. Please try again.';
    return state;
  }
  state.step = 'otp';
  state.vendorId = v.id;
  state.sentTo = res.sentTo || maskedContact(v, state.channel);
  state.devCode = res.devCode;
  state.resendIn = 60;
  return state;
}
