import { randomBytes, randomInt, createHash } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { get, run } from './db';
import { hashPassword, verifyPassword } from './password';
import { isMailConfigured, isProduction, sendAuthOtpEmail, sendPasswordResetEmail } from './mail';
import { isSmsConfigured, sendOtpSms } from './sms';

export const SESSION_COOKIE = 'vb_session';
const SESSION_DAYS = 14;

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: 'superadmin' | 'admin' | 'customer';
  created_at: string;
}

export const isAdminRole = (role?: string | null): boolean => role === 'admin' || role === 'superadmin';
export const isSuperAdmin = (role?: string | null): boolean => role === 'superadmin';

export function createSession(cookies: AstroCookies, userId: number, secure: boolean) {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  run('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', token, userId, expires.toISOString());
  run("DELETE FROM sessions WHERE expires_at < datetime('now')");
  cookies.set(SESSION_COOKIE, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure,
    expires,
  });
}

export function userFromCookies(cookies: AstroCookies): User | null {
  const token = cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = get<User & { expires_at: string }>(
    `SELECT u.id, u.email, u.name, u.phone, u.role, u.created_at, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?`,
    token,
  );
  if (!row || new Date(row.expires_at) < new Date()) return null;
  const { expires_at: _e, ...user } = row;
  return user;
}

export function destroySession(cookies: AstroCookies) {
  const token = cookies.get(SESSION_COOKIE)?.value;
  if (token) run('DELETE FROM sessions WHERE token = ?', token);
  cookies.delete(SESSION_COOKIE, { path: '/' });
}

export function authenticate(email: string, password: string): User | null {
  const row = get<User & { password_hash: string }>('SELECT * FROM users WHERE email = ?', email.trim());
  if (!row || !verifyPassword(password, row.password_hash)) return null;
  const { password_hash: _p, ...user } = row;
  return user;
}

export function registerCustomer(input: { name: string; email: string; phone: string; password: string }) {
  return registerCustomerWithHash({
    name: input.name,
    email: input.email,
    phone: input.phone,
    passwordHash: hashPassword(input.password),
  });
}

export function registerCustomerWithHash(input: { name: string; email: string; phone: string; passwordHash: string }) {
  const res = run(
    "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')",
    input.name.trim(),
    input.email.trim(),
    input.phone.trim(),
    input.passwordHash,
  );
  return Number(res.lastInsertRowid);
}

export function setPassword(userId: number, password: string) {
  run('UPDATE users SET password_hash = ? WHERE id = ?', hashPassword(password), userId);
  run('DELETE FROM sessions WHERE user_id = ?', userId);
}

// Small in-memory limiter for login, registration and public forms.
const hits = new Map<string, { count: number; reset: number }>();
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  h.count++;
  return h.count <= max;
}

export async function createPasswordReset(
  email: string,
  origin: string,
  channel: OtpChannel = 'both',
): Promise<{ success: boolean; devUrl?: string; devCode?: string; sentTo?: string; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return { success: false, error: 'Email is required.' };

  const wantEmail = channel === 'email' || channel === 'both';
  const wantSms = channel === 'sms' || channel === 'both';

  // Checked before looking the account up, so the answer is the same whether or not the email exists.
  if (isProduction()) {
    if (channel === 'email' && !isMailConfigured()) {
      return { success: false, error: 'Email OTP is not configured right now. Please try SMS OTP or contact us.' };
    }
    if (channel === 'sms' && !isSmsConfigured()) {
      return { success: false, error: 'SMS OTP is not configured right now. Please try Email (Gmail) OTP or contact us.' };
    }
    if (!isMailConfigured() && !isSmsConfigured()) {
      console.error('[Auth] Password reset requested but outgoing email/SMS is not set up.');
      return { success: false, error: 'We cannot send reset codes right now. Please call or WhatsApp us and we will reset your password.' };
    }
  }

  const user = get<User>('SELECT id, email, name, phone, role, created_at FROM users WHERE lower(email) = ?', cleanEmail);
  if (!user) {
    // Return success to prevent email enumeration / account snooping
    return { success: true };
  }

  // Token is 32 random bytes in hex (64 chars)
  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(rawToken).digest('hex');
  // 1 hour expiry
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  // Invalidate any existing unused reset tokens for this user
  run("UPDATE password_resets SET used_at = datetime('now') WHERE user_id = ? AND used_at IS NULL", user.id);

  // Store new token hash
  run(
    'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
    user.id,
    tokenHash,
    expiresAt,
  );

  const cleanOrigin = origin.replace(/\/+$/, '');
  const resetUrl = `${cleanOrigin}/account/reset-password?token=${rawToken}`;

  const otpCode = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const otpHash = hashAuthOtp('reset', cleanEmail, otpCode);
  run(
    `INSERT INTO auth_otps (purpose, email, phone, code_hash, payload_json, expires_at, attempts, sends, last_sent_at, verified_at)
     VALUES ('reset', ?, ?, ?, ?, datetime('now', '+10 minutes'), 0, 1, datetime('now'), NULL)
     ON CONFLICT(purpose, email) DO UPDATE SET phone = excluded.phone, code_hash = excluded.code_hash,
       payload_json = excluded.payload_json, expires_at = excluded.expires_at, attempts = 0,
       sends = sends + 1, last_sent_at = datetime('now'), verified_at = NULL`,
    cleanEmail,
    user.phone || '',
    otpHash,
    JSON.stringify({ userId: user.id, name: user.name }),
  );

  // On the live site the link & OTP are only ever sent via email/SMS, never shown on screen (see devUrl/devCode below):
  // showing them would let anyone reset any account just by typing its email address.
  const mailRes = wantEmail
    ? await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
        otpCode,
      })
    : { success: false, devMode: false };
  const smsSent = wantSms && user.phone ? await sendOtpSms(user.phone, otpCode, 'password reset') : false;
  const delivered = (wantEmail && mailRes.success && !mailRes.devMode) || smsSent;

  if (isProduction() && !delivered) {
    return {
      success: false,
      error:
        channel === 'sms' && !user.phone
          ? 'No mobile number is linked to this account. Please choose Email (Gmail) OTP.'
          : 'We could not send the reset link or OTP. Please try again in a few minutes or contact us.',
    };
  }

  const sentParts = [
    wantEmail && (mailRes.success || !isProduction()) ? maskEmail(user.email) : '',
    smsSent || (wantSms && user.phone && !isProduction()) ? maskPhone(user.phone) : '',
  ].filter(Boolean);

  return {
    success: (wantEmail && mailRes.success) || smsSent || (!isProduction() && wantSms && Boolean(user.phone)),
    devUrl: wantEmail && mailRes.devMode && !isProduction() ? resetUrl : undefined,
    devCode: ((!wantEmail || mailRes.devMode) && !smsSent && !isProduction()) ? otpCode : undefined,
    sentTo: sentParts.join(' and ') || maskEmail(user.email),
    error: (wantEmail && mailRes.success) || smsSent ? undefined : 'We could not send the reset code. Please try again in a few minutes or contact us.',
  };
}

/**
 * The public address to put in emailed links. Uses PUBLIC_SITE_URL or the proxy's forwarded host
 * on the live site so links never point at an internal address like http://localhost:4321.
 */
export function siteOrigin(ctx: { url: URL; request: Request }): string {
  const site = String(process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\//.test(site)) return site;
  const fwdHost = (ctx.request.headers.get('x-forwarded-host') || ctx.request.headers.get('host') || ctx.url.host).trim();
  const hostName = fwdHost.split(':')[0].toLowerCase();
  const proto = (ctx.request.headers.get('x-forwarded-proto') || ctx.url.protocol.replace(':', '') || 'https').split(',')[0].trim();
  if (hostName && hostName !== 'localhost' && hostName !== '127.0.0.1') {
    return `${proto}://${fwdHost}`;
  }
  return ctx.url.origin;
}

export function validateResetToken(rawToken: string): { valid: boolean; userId?: number; error?: string } {
  const token = (rawToken || '').trim();
  if (!token) {
    return { valid: false, error: 'Reset token is required.' };
  }

  const tokenHash = createHash('sha256').update(token).digest('hex');
  const row = get<{ id: number; user_id: number; expires_at: string; used_at: string | null }>(
    'SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?',
    tokenHash,
  );

  if (!row) {
    return { valid: false, error: 'This password reset link is invalid or has expired.' };
  }

  if (row.used_at) {
    return { valid: false, error: 'This password reset link has already been used. Please request a new one.' };
  }

  if (new Date(row.expires_at).getTime() < Date.now()) {
    return { valid: false, error: 'This password reset link has expired. Please request a new one.' };
  }

  return { valid: true, userId: row.user_id };
}

export function resetPasswordWithToken(
  rawToken: string,
  newPassword: string,
): { success: boolean; error?: string } {
  const check = validateResetToken(rawToken);
  if (!check.valid || !check.userId) {
    return { success: false, error: check.error || 'Invalid reset token.' };
  }

  if (newPassword.length < 8) {
    return { success: false, error: 'Password must be at least 8 characters long.' };
  }

  const tokenHash = createHash('sha256').update(rawToken.trim()).digest('hex');

  // Update password and invalidate all active sessions
  setPassword(check.userId, newPassword);

  // Mark token as used
  run("UPDATE password_resets SET used_at = datetime('now') WHERE token_hash = ?", tokenHash);

  return { success: true };
}

const AUTH_OTP_MINUTES = 10;
const AUTH_OTP_MAX_ATTEMPTS = 5;
const AUTH_OTP_MAX_SENDS = 5;
const AUTH_OTP_RESEND_SECONDS = 60;

/** What a one-time code is for. Seller codes are keyed "vendor:<id>" (or the applicant's email when registering). */
export type AuthOtpPurpose = 'register' | 'login' | 'reset' | 'vendor_login' | 'vendor_register' | 'vendor_reset';

/** Words used in the SMS: "<code> is your Virnobyte <label> code." */
const SMS_LABEL: Record<AuthOtpPurpose, string> = {
  register: 'registration',
  login: 'login',
  reset: 'password reset',
  vendor_login: 'Seller Hub login',
  vendor_register: 'seller registration',
  vendor_reset: 'Seller Hub password reset',
};

function hashAuthOtp(purpose: AuthOtpPurpose, email: string, code: string): string {
  return createHash('sha256').update(`${purpose}:${email.trim().toLowerCase()}:${code.trim()}`).digest('hex');
}

export type OtpChannel = 'email' | 'sms' | 'both';

export function maskEmail(email: string): string {
  const [u, dom] = email.trim().split('@');
  if (!dom) return email;
  return `${u.slice(0, 2)}${'*'.repeat(Math.max(1, u.length - 2))}@${dom}`;
}

export function maskPhone(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '').slice(-10);
  if (digits.length < 4) return phone;
  return `+91 ******${digits.slice(-4)}`;
}

export interface AuthOtpSendResult {
  ok: boolean;
  error?: string;
  sentTo?: string;
  channel?: OtpChannel;
  devCode?: string;
}

export async function sendAuthOtp(input: {
  purpose: Exclude<AuthOtpPurpose, 'reset'>;
  /** Where the email goes. May be empty for a seller with no email on file (SMS only). */
  email: string;
  /** Row key when it is not the email, e.g. "vendor:12". */
  key?: string;
  name?: string;
  phone?: string;
  payload?: Record<string, unknown>;
  channel?: OtpChannel;
  resend?: boolean;
}): Promise<AuthOtpSendResult> {
  const cleanEmail = input.email.trim().toLowerCase();
  const key = (input.key ?? cleanEmail).trim().toLowerCase();
  if (!key) return { ok: false, error: 'Email is required.' };

  const existing = get<{
    phone: string;
    payload_json: string;
    sends: number;
    last_sent_at: string;
    verified_at: string | null;
  }>(
    'SELECT phone, payload_json, sends, last_sent_at, verified_at FROM auth_otps WHERE purpose = ? AND email = ?',
    input.purpose,
    key,
  );

  if (input.resend) {
    // Only a code that is still waiting to be used can be sent again.
    if (!existing || existing.verified_at) return { ok: false, error: 'No pending verification found. Please start again.' };
    const since = (Date.now() - +new Date(existing.last_sent_at.replace(' ', 'T') + 'Z')) / 1000;
    if (since < AUTH_OTP_RESEND_SECONDS) {
      return { ok: false, error: `Please wait ${Math.ceil(AUTH_OTP_RESEND_SECONDS - since)} seconds before requesting a new code.` };
    }
    if (existing.sends >= AUTH_OTP_MAX_SENDS) {
      return { ok: false, error: 'Too many OTP requests. Please start again in a few minutes.' };
    }
  }

  let payloadObj: Record<string, unknown> = input.payload || {};
  if (input.resend && !input.payload && existing?.payload_json) {
    try {
      payloadObj = JSON.parse(existing.payload_json);
    } catch {}
  }

  const channel: OtpChannel =
    input.channel ||
    (payloadObj.channel === 'email' || payloadObj.channel === 'sms' || payloadObj.channel === 'both'
      ? payloadObj.channel
      : 'both');
  payloadObj.channel = channel;

  // "Both" on an account with no email falls back to SMS alone.
  const wantEmail = (channel === 'email' || channel === 'both') && !!cleanEmail;
  const wantSms = channel === 'sms' || channel === 'both';
  const phone = (input.phone ?? existing?.phone ?? '').trim();
  const displayName = (input.name ?? (typeof payloadObj.name === 'string' ? payloadObj.name : '')).trim();

  if (channel === 'email' && !cleanEmail) {
    return { ok: false, error: 'There is no email address on this account. Please choose SMS OTP.' };
  }
  if (channel === 'sms' && phone.replace(/\D/g, '').length < 10) {
    return { ok: false, error: 'A valid 10-digit mobile number is required for SMS OTP. Please choose Email (Gmail) OTP or update your mobile number.' };
  }
  if (isProduction()) {
    if (channel === 'email' && !isMailConfigured()) {
      return { ok: false, error: 'Email OTP is not configured right now. Please choose SMS OTP.' };
    }
    if (channel === 'sms' && !isSmsConfigured()) {
      return { ok: false, error: 'SMS OTP is not configured right now. Please choose Email (Gmail) OTP.' };
    }
    if (!isMailConfigured() && !isSmsConfigured()) {
      return { ok: false, error: 'Verification OTP cannot be sent right now because email/SMS is not configured.' };
    }
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const codeHash = hashAuthOtp(input.purpose, key, code);

  run(
    `INSERT INTO auth_otps (purpose, email, phone, code_hash, payload_json, expires_at, attempts, sends, last_sent_at, verified_at)
     VALUES (?, ?, ?, ?, ?, datetime('now', '+${AUTH_OTP_MINUTES} minutes'), 0, 1, datetime('now'), NULL)
     ON CONFLICT(purpose, email) DO UPDATE SET phone = excluded.phone, code_hash = excluded.code_hash,
       payload_json = excluded.payload_json, expires_at = excluded.expires_at, attempts = 0,
       sends = CASE WHEN ? THEN sends + 1 ELSE 1 END, last_sent_at = datetime('now'), verified_at = NULL`,
    input.purpose,
    key,
    phone,
    codeHash,
    JSON.stringify(payloadObj),
    // A fresh sign-in starts the resend count again; only resends add to it.
    input.resend ? 1 : 0,
  );

  const mailRes = wantEmail
    ? await sendAuthOtpEmail({
        to: cleanEmail,
        name: displayName,
        code,
        purpose: input.purpose,
        minutes: AUTH_OTP_MINUTES,
      })
    : { success: false, devMode: false };
  const smsSent = wantSms && phone ? await sendOtpSms(phone, code, SMS_LABEL[input.purpose]) : false;
  const delivered = (wantEmail && mailRes.success && !mailRes.devMode) || smsSent;

  if (isProduction() && !delivered) {
    return { ok: false, error: 'Could not deliver the OTP to your chosen channel. Please check your details or try the other OTP option.' };
  }
  if (!wantEmail && !smsSent && isProduction()) {
    return { ok: false, error: 'Could not send SMS OTP. Please try Email (Gmail) OTP.' };
  }

  const sentParts = [
    wantEmail && (mailRes.success || !isProduction()) ? maskEmail(cleanEmail) : '',
    smsSent || (wantSms && phone && !isProduction()) ? maskPhone(phone) : '',
  ].filter(Boolean);

  return {
    ok: true,
    channel,
    sentTo: sentParts.join(' and ') || (cleanEmail ? maskEmail(cleanEmail) : maskPhone(phone)),
    devCode: ((!wantEmail || mailRes.devMode) && !smsSent && !isProduction()) ? code : undefined,
  };
}

export function verifyAuthOtp<T = Record<string, unknown>>(
  purpose: AuthOtpPurpose,
  email: string,
  code: string,
): { ok: boolean; payload?: T; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = (code || '').trim();
  if (!cleanEmail || !/^\d{6}$/.test(cleanCode)) {
    return { ok: false, error: 'Please enter the 6-digit OTP.' };
  }

  const row = get<{
    id: number;
    code_hash: string;
    payload_json: string;
    expires_at: string;
    attempts: number;
    verified_at: string | null;
  }>(
    'SELECT id, code_hash, payload_json, expires_at, attempts, verified_at FROM auth_otps WHERE purpose = ? AND email = ?',
    purpose,
    cleanEmail,
  );

  if (!row) return { ok: false, error: 'No OTP request found. Please request a new code.' };
  if (row.verified_at) return { ok: false, error: 'This OTP has already been used. Please request a new code.' };
  if (row.attempts >= AUTH_OTP_MAX_ATTEMPTS) {
    return { ok: false, error: 'Too many wrong attempts. Please request a new OTP.' };
  }
  if (+new Date(row.expires_at.replace(' ', 'T') + 'Z') < Date.now()) {
    return { ok: false, error: 'This OTP has expired. Please request a new one.' };
  }

  if (hashAuthOtp(purpose, cleanEmail, cleanCode) !== row.code_hash) {
    run('UPDATE auth_otps SET attempts = attempts + 1 WHERE id = ?', row.id);
    const left = AUTH_OTP_MAX_ATTEMPTS - (row.attempts + 1);
    return {
      ok: false,
      error: left > 0 ? `Incorrect OTP. ${left} attempt${left === 1 ? '' : 's'} left.` : 'Too many wrong attempts. Please request a new OTP.',
    };
  }

  run("UPDATE auth_otps SET verified_at = datetime('now') WHERE id = ?", row.id);
  let payload: T = {} as T;
  try {
    payload = JSON.parse(row.payload_json) as T;
  } catch {}
  return { ok: true, payload };
}

/** What a code that is still waiting to be used carries (e.g. to refill a form when the person goes back to edit it). */
export function pendingAuthOtpPayload<T = Record<string, unknown>>(purpose: AuthOtpPurpose, key: string): T | undefined {
  const row = get<{ payload_json: string }>(
    'SELECT payload_json FROM auth_otps WHERE purpose = ? AND email = ? AND verified_at IS NULL',
    purpose,
    key.trim().toLowerCase(),
  );
  if (!row) return undefined;
  try {
    return JSON.parse(row.payload_json) as T;
  } catch {
    return undefined;
  }
}

/** Forgets what a used code carried (e.g. a seller application's bank details) once it has been acted on. */
export function clearAuthOtpPayload(purpose: AuthOtpPurpose, key: string) {
  run("UPDATE auth_otps SET payload_json = '{}' WHERE purpose = ? AND email = ?", purpose, key.trim().toLowerCase());
}

export function issueResetTokenFromOtp(email: string, code: string): { ok: boolean; token?: string; error?: string } {
  const verified = verifyAuthOtp<{ userId?: number }>('reset', email, code);
  if (!verified.ok || !verified.payload?.userId) {
    return { ok: false, error: verified.error || 'Invalid or expired OTP.' };
  }
  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  run("UPDATE password_resets SET used_at = datetime('now') WHERE user_id = ? AND used_at IS NULL", verified.payload.userId);
  run(
    'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
    verified.payload.userId,
    tokenHash,
    expiresAt,
  );
  return { ok: true, token: rawToken };
}
