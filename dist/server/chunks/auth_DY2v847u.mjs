import { d as hashPassword, f as verifyPassword, i as get, s as run } from "./db_CUnyD8sy.mjs";
import { n as getSettings } from "./settings_CwuYaOTF.mjs";
import { a as sendPasswordResetEmail, n as isProduction, r as sendAuthOtpEmail, t as isMailConfigured } from "./mail_Bn_iLf89.mjs";
import { createHash, randomBytes, randomInt } from "node:crypto";
//#region src/lib/sms.ts
/**
* Optional free SMS for OTP codes through textbee.dev: an open-source app on any Android phone
* sends the SMS from that phone's own SIM (no DLT registration, no per-message fee beyond the
* SIM plan). Free plan is roughly 50 SMS/day — email OTP always goes out as well.
* Set the API key and device ID in Admin → Settings → Email, Google Sign-in & OTP
* (or TEXTBEE_API_KEY / TEXTBEE_DEVICE_ID). Without them, OTPs go by email only.
*/
function smsConfig() {
	let s = {};
	try {
		s = getSettings().signin || {};
	} catch {}
	const apiKey = String(s.textbeeApiKey || process.env.TEXTBEE_API_KEY || "").trim();
	const deviceId = String(s.textbeeDeviceId || process.env.TEXTBEE_DEVICE_ID || "").trim();
	return {
		apiKey,
		deviceId,
		enabled: Boolean(apiKey && deviceId)
	};
}
var isSmsConfigured = () => smsConfig().enabled;
/** Sends a one-time code to a 10-digit Indian mobile and returns detailed status. */
async function sendOtpSmsDetailed(phone10, code, purpose = "verification") {
	const cfg = smsConfig();
	const digits = String(phone10).replace(/\D/g, "").slice(-10);
	if (!cfg.enabled) return {
		ok: false,
		error: "SMS OTP is not configured (API key and device ID are required)."
	};
	if (digits.length !== 10) return {
		ok: false,
		error: "Please enter a valid 10-digit mobile number."
	};
	const biz = getSettings().business.name;
	try {
		const res = await fetch("https://api.textbee.dev/api/v1/gateway/send-sms", {
			method: "POST",
			headers: {
				"x-api-key": cfg.apiKey,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				deviceId: cfg.deviceId,
				recipients: [`+91${digits}`],
				message: `${code} is your ${biz} ${purpose} code. Valid 10 minutes. Do not share it.`
			}),
			signal: AbortSignal.timeout(1e4)
		});
		if (!res.ok) {
			const errText = (await res.text().catch(() => "")).slice(0, 200);
			console.warn("[SMS] textbee refused the OTP:", res.status, errText);
			return {
				ok: false,
				error: `textbee.dev returned ${res.status}${errText ? `: ${errText}` : ""}`
			};
		}
		return { ok: true };
	} catch (e) {
		console.warn("[SMS] textbee request failed:", e?.message);
		return {
			ok: false,
			error: e?.message || "textbee.dev request failed"
		};
	}
}
/** Sends a one-time code to a 10-digit Indian mobile. Returns false when SMS is off or the send failed. */
async function sendOtpSms(phone10, code, purpose = "verification") {
	return (await sendOtpSmsDetailed(phone10, code, purpose)).ok;
}
//#endregion
//#region src/lib/auth.ts
var SESSION_COOKIE = "vb_session";
var SESSION_DAYS = 14;
var isAdminRole = (role) => role === "admin" || role === "superadmin";
var isSuperAdmin = (role) => role === "superadmin";
function createSession(cookies, userId, secure) {
	const token = randomBytes(32).toString("base64url");
	const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
	run("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", token, userId, expires.toISOString());
	run("DELETE FROM sessions WHERE expires_at < datetime('now')");
	cookies.set(SESSION_COOKIE, token, {
		path: "/",
		httpOnly: true,
		sameSite: "lax",
		secure,
		expires
	});
}
function userFromCookies(cookies) {
	const token = cookies.get(SESSION_COOKIE)?.value;
	if (!token) return null;
	const row = get(`SELECT u.id, u.email, u.name, u.phone, u.role, u.created_at, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?`, token);
	if (!row || new Date(row.expires_at) < /* @__PURE__ */ new Date()) return null;
	const { expires_at: _e, ...user } = row;
	return user;
}
function destroySession(cookies) {
	const token = cookies.get(SESSION_COOKIE)?.value;
	if (token) run("DELETE FROM sessions WHERE token = ?", token);
	cookies.delete(SESSION_COOKIE, { path: "/" });
}
function authenticate(email, password) {
	const row = get("SELECT * FROM users WHERE email = ?", email.trim());
	if (!row || !verifyPassword(password, row.password_hash)) return null;
	const { password_hash: _p, ...user } = row;
	return user;
}
function registerCustomerWithHash(input) {
	const res = run("INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')", input.name.trim(), input.email.trim(), input.phone.trim(), input.passwordHash);
	return Number(res.lastInsertRowid);
}
function setPassword(userId, password) {
	run("UPDATE users SET password_hash = ? WHERE id = ?", hashPassword(password), userId);
	run("DELETE FROM sessions WHERE user_id = ?", userId);
}
var hits = /* @__PURE__ */ new Map();
function rateLimit(key, max, windowMs) {
	const now = Date.now();
	const h = hits.get(key);
	if (!h || h.reset < now) {
		hits.set(key, {
			count: 1,
			reset: now + windowMs
		});
		return true;
	}
	h.count++;
	return h.count <= max;
}
async function createPasswordReset(email, origin, channel = "both") {
	const cleanEmail = email.trim().toLowerCase();
	if (!cleanEmail) return {
		success: false,
		error: "Email is required."
	};
	const wantEmail = channel === "email" || channel === "both";
	const wantSms = channel === "sms" || channel === "both";
	if (isProduction()) {
		if (channel === "email" && !isMailConfigured()) return {
			success: false,
			error: "Email OTP is not configured right now. Please try SMS OTP or contact us."
		};
		if (channel === "sms" && !isSmsConfigured()) return {
			success: false,
			error: "SMS OTP is not configured right now. Please try Email (Gmail) OTP or contact us."
		};
		if (!isMailConfigured() && !isSmsConfigured()) {
			console.error("[Auth] Password reset requested but outgoing email/SMS is not set up.");
			return {
				success: false,
				error: "We cannot send reset codes right now. Please call or WhatsApp us and we will reset your password."
			};
		}
	}
	const user = get("SELECT id, email, name, phone, role, created_at FROM users WHERE lower(email) = ?", cleanEmail);
	if (!user) return { success: true };
	const rawToken = randomBytes(32).toString("hex");
	const tokenHash = createHash("sha256").update(rawToken).digest("hex");
	const expiresAt = new Date(Date.now() + 36e5).toISOString();
	run("UPDATE password_resets SET used_at = datetime('now') WHERE user_id = ? AND used_at IS NULL", user.id);
	run("INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)", user.id, tokenHash, expiresAt);
	const resetUrl = `${origin.replace(/\/+$/, "")}/account/reset-password?token=${rawToken}`;
	const otpCode = String(randomInt(0, 1e6)).padStart(6, "0");
	const otpHash = hashAuthOtp("reset", cleanEmail, otpCode);
	run(`INSERT INTO auth_otps (purpose, email, phone, code_hash, payload_json, expires_at, attempts, sends, last_sent_at, verified_at)
     VALUES ('reset', ?, ?, ?, ?, datetime('now', '+10 minutes'), 0, 1, datetime('now'), NULL)
     ON CONFLICT(purpose, email) DO UPDATE SET phone = excluded.phone, code_hash = excluded.code_hash,
       payload_json = excluded.payload_json, expires_at = excluded.expires_at, attempts = 0,
       sends = sends + 1, last_sent_at = datetime('now'), verified_at = NULL`, cleanEmail, user.phone || "", otpHash, JSON.stringify({
		userId: user.id,
		name: user.name
	}));
	const mailRes = wantEmail ? await sendPasswordResetEmail({
		to: user.email,
		name: user.name,
		resetUrl,
		otpCode
	}) : {
		success: false,
		devMode: false
	};
	const smsSent = wantSms && user.phone ? await sendOtpSms(user.phone, otpCode, "password reset") : false;
	const delivered = wantEmail && mailRes.success && !mailRes.devMode || smsSent;
	if (isProduction() && !delivered) return {
		success: false,
		error: channel === "sms" && !user.phone ? "No mobile number is linked to this account. Please choose Email (Gmail) OTP." : "We could not send the reset link or OTP. Please try again in a few minutes or contact us."
	};
	const sentParts = [wantEmail && (mailRes.success || !isProduction()) ? maskEmail(user.email) : "", smsSent || wantSms && user.phone && !isProduction() ? maskPhone(user.phone) : ""].filter(Boolean);
	return {
		success: wantEmail && mailRes.success || smsSent || !isProduction() && wantSms && Boolean(user.phone),
		devUrl: wantEmail && mailRes.devMode && !isProduction() ? resetUrl : void 0,
		devCode: (!wantEmail || mailRes.devMode) && !smsSent && !isProduction() ? otpCode : void 0,
		sentTo: sentParts.join(" and ") || maskEmail(user.email),
		error: wantEmail && mailRes.success || smsSent ? void 0 : "We could not send the reset code. Please try again in a few minutes or contact us."
	};
}
/**
* The public address to put in emailed links. Uses PUBLIC_SITE_URL or the proxy's forwarded host
* on the live site so links never point at an internal address like http://localhost:4321.
*/
function siteOrigin(ctx) {
	const site = String(process.env.PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
	if (/^https?:\/\//.test(site)) return site;
	const fwdHost = (ctx.request.headers.get("x-forwarded-host") || ctx.request.headers.get("host") || ctx.url.host).trim();
	const hostName = fwdHost.split(":")[0].toLowerCase();
	const proto = (ctx.request.headers.get("x-forwarded-proto") || ctx.url.protocol.replace(":", "") || "https").split(",")[0].trim();
	if (hostName && hostName !== "localhost" && hostName !== "127.0.0.1") return `${proto}://${fwdHost}`;
	return ctx.url.origin;
}
function validateResetToken(rawToken) {
	const token = (rawToken || "").trim();
	if (!token) return {
		valid: false,
		error: "Reset token is required."
	};
	const tokenHash = createHash("sha256").update(token).digest("hex");
	const row = get("SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?", tokenHash);
	if (!row) return {
		valid: false,
		error: "This password reset link is invalid or has expired."
	};
	if (row.used_at) return {
		valid: false,
		error: "This password reset link has already been used. Please request a new one."
	};
	if (new Date(row.expires_at).getTime() < Date.now()) return {
		valid: false,
		error: "This password reset link has expired. Please request a new one."
	};
	return {
		valid: true,
		userId: row.user_id
	};
}
function resetPasswordWithToken(rawToken, newPassword) {
	const check = validateResetToken(rawToken);
	if (!check.valid || !check.userId) return {
		success: false,
		error: check.error || "Invalid reset token."
	};
	if (newPassword.length < 8) return {
		success: false,
		error: "Password must be at least 8 characters long."
	};
	const tokenHash = createHash("sha256").update(rawToken.trim()).digest("hex");
	setPassword(check.userId, newPassword);
	run("UPDATE password_resets SET used_at = datetime('now') WHERE token_hash = ?", tokenHash);
	return { success: true };
}
var AUTH_OTP_MINUTES = 10;
var AUTH_OTP_MAX_ATTEMPTS = 5;
var AUTH_OTP_MAX_SENDS = 5;
var AUTH_OTP_RESEND_SECONDS = 60;
/** Words used in the SMS: "<code> is your Virnobyte <label> code." */
var SMS_LABEL = {
	register: "registration",
	login: "login",
	reset: "password reset",
	vendor_login: "Seller Hub login",
	vendor_register: "seller registration",
	vendor_reset: "Seller Hub password reset"
};
function hashAuthOtp(purpose, email, code) {
	return createHash("sha256").update(`${purpose}:${email.trim().toLowerCase()}:${code.trim()}`).digest("hex");
}
function maskEmail(email) {
	const [u, dom] = email.trim().split("@");
	if (!dom) return email;
	return `${u.slice(0, 2)}${"*".repeat(Math.max(1, u.length - 2))}@${dom}`;
}
function maskPhone(phone) {
	const digits = String(phone || "").replace(/\D/g, "").slice(-10);
	if (digits.length < 4) return phone;
	return `+91 ******${digits.slice(-4)}`;
}
async function sendAuthOtp(input) {
	const cleanEmail = input.email.trim().toLowerCase();
	const key = (input.key ?? cleanEmail).trim().toLowerCase();
	if (!key) return {
		ok: false,
		error: "Email is required."
	};
	const existing = get("SELECT phone, payload_json, sends, last_sent_at, verified_at FROM auth_otps WHERE purpose = ? AND email = ?", input.purpose, key);
	if (input.resend) {
		if (!existing || existing.verified_at) return {
			ok: false,
			error: "No pending verification found. Please start again."
		};
		const since = (Date.now() - +/* @__PURE__ */ new Date(existing.last_sent_at.replace(" ", "T") + "Z")) / 1e3;
		if (since < AUTH_OTP_RESEND_SECONDS) return {
			ok: false,
			error: `Please wait ${Math.ceil(AUTH_OTP_RESEND_SECONDS - since)} seconds before requesting a new code.`
		};
		if (existing.sends >= AUTH_OTP_MAX_SENDS) return {
			ok: false,
			error: "Too many OTP requests. Please start again in a few minutes."
		};
	}
	let payloadObj = input.payload || {};
	if (input.resend && !input.payload && existing?.payload_json) try {
		payloadObj = JSON.parse(existing.payload_json);
	} catch {}
	const channel = input.channel || (payloadObj.channel === "email" || payloadObj.channel === "sms" || payloadObj.channel === "both" ? payloadObj.channel : "both");
	payloadObj.channel = channel;
	const wantEmail = (channel === "email" || channel === "both") && !!cleanEmail;
	const wantSms = channel === "sms" || channel === "both";
	const phone = (input.phone ?? existing?.phone ?? "").trim();
	const displayName = (input.name ?? (typeof payloadObj.name === "string" ? payloadObj.name : "")).trim();
	if (channel === "email" && !cleanEmail) return {
		ok: false,
		error: "There is no email address on this account. Please choose SMS OTP."
	};
	if (channel === "sms" && phone.replace(/\D/g, "").length < 10) return {
		ok: false,
		error: "A valid 10-digit mobile number is required for SMS OTP. Please choose Email (Gmail) OTP or update your mobile number."
	};
	if (isProduction()) {
		if (channel === "email" && !isMailConfigured()) return {
			ok: false,
			error: "Email OTP is not configured right now. Please choose SMS OTP."
		};
		if (channel === "sms" && !isSmsConfigured()) return {
			ok: false,
			error: "SMS OTP is not configured right now. Please choose Email (Gmail) OTP."
		};
		if (!isMailConfigured() && !isSmsConfigured()) return {
			ok: false,
			error: "Verification OTP cannot be sent right now because email/SMS is not configured."
		};
	}
	const code = String(randomInt(0, 1e6)).padStart(6, "0");
	const codeHash = hashAuthOtp(input.purpose, key, code);
	run(`INSERT INTO auth_otps (purpose, email, phone, code_hash, payload_json, expires_at, attempts, sends, last_sent_at, verified_at)
     VALUES (?, ?, ?, ?, ?, datetime('now', '+${AUTH_OTP_MINUTES} minutes'), 0, 1, datetime('now'), NULL)
     ON CONFLICT(purpose, email) DO UPDATE SET phone = excluded.phone, code_hash = excluded.code_hash,
       payload_json = excluded.payload_json, expires_at = excluded.expires_at, attempts = 0,
       sends = CASE WHEN ? THEN sends + 1 ELSE 1 END, last_sent_at = datetime('now'), verified_at = NULL`, input.purpose, key, phone, codeHash, JSON.stringify(payloadObj), input.resend ? 1 : 0);
	const mailRes = wantEmail ? await sendAuthOtpEmail({
		to: cleanEmail,
		name: displayName,
		code,
		purpose: input.purpose,
		minutes: AUTH_OTP_MINUTES
	}) : {
		success: false,
		devMode: false
	};
	const smsSent = wantSms && phone ? await sendOtpSms(phone, code, SMS_LABEL[input.purpose]) : false;
	const delivered = wantEmail && mailRes.success && !mailRes.devMode || smsSent;
	if (isProduction() && !delivered) return {
		ok: false,
		error: "Could not deliver the OTP to your chosen channel. Please check your details or try the other OTP option."
	};
	if (!wantEmail && !smsSent && isProduction()) return {
		ok: false,
		error: "Could not send SMS OTP. Please try Email (Gmail) OTP."
	};
	return {
		ok: true,
		channel,
		sentTo: [wantEmail && (mailRes.success || !isProduction()) ? maskEmail(cleanEmail) : "", smsSent || wantSms && phone && !isProduction() ? maskPhone(phone) : ""].filter(Boolean).join(" and ") || (cleanEmail ? maskEmail(cleanEmail) : maskPhone(phone)),
		devCode: (!wantEmail || mailRes.devMode) && !smsSent && !isProduction() ? code : void 0
	};
}
function verifyAuthOtp(purpose, email, code) {
	const cleanEmail = email.trim().toLowerCase();
	const cleanCode = (code || "").trim();
	if (!cleanEmail || !/^\d{6}$/.test(cleanCode)) return {
		ok: false,
		error: "Please enter the 6-digit OTP."
	};
	const row = get("SELECT id, code_hash, payload_json, expires_at, attempts, verified_at FROM auth_otps WHERE purpose = ? AND email = ?", purpose, cleanEmail);
	if (!row) return {
		ok: false,
		error: "No OTP request found. Please request a new code."
	};
	if (row.verified_at) return {
		ok: false,
		error: "This OTP has already been used. Please request a new code."
	};
	if (row.attempts >= AUTH_OTP_MAX_ATTEMPTS) return {
		ok: false,
		error: "Too many wrong attempts. Please request a new OTP."
	};
	if (+/* @__PURE__ */ new Date(row.expires_at.replace(" ", "T") + "Z") < Date.now()) return {
		ok: false,
		error: "This OTP has expired. Please request a new one."
	};
	if (hashAuthOtp(purpose, cleanEmail, cleanCode) !== row.code_hash) {
		run("UPDATE auth_otps SET attempts = attempts + 1 WHERE id = ?", row.id);
		const left = AUTH_OTP_MAX_ATTEMPTS - (row.attempts + 1);
		return {
			ok: false,
			error: left > 0 ? `Incorrect OTP. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many wrong attempts. Please request a new OTP."
		};
	}
	run("UPDATE auth_otps SET verified_at = datetime('now') WHERE id = ?", row.id);
	let payload = {};
	try {
		payload = JSON.parse(row.payload_json);
	} catch {}
	return {
		ok: true,
		payload
	};
}
/** What a code that is still waiting to be used carries (e.g. to refill a form when the person goes back to edit it). */
function pendingAuthOtpPayload(purpose, key) {
	const row = get("SELECT payload_json FROM auth_otps WHERE purpose = ? AND email = ? AND verified_at IS NULL", purpose, key.trim().toLowerCase());
	if (!row) return void 0;
	try {
		return JSON.parse(row.payload_json);
	} catch {
		return;
	}
}
/** Forgets what a used code carried (e.g. a seller application's bank details) once it has been acted on. */
function clearAuthOtpPayload(purpose, key) {
	run("UPDATE auth_otps SET payload_json = '{}' WHERE purpose = ? AND email = ?", purpose, key.trim().toLowerCase());
}
function issueResetTokenFromOtp(email, code) {
	const verified = verifyAuthOtp("reset", email, code);
	if (!verified.ok || !verified.payload?.userId) return {
		ok: false,
		error: verified.error || "Invalid or expired OTP."
	};
	const rawToken = randomBytes(32).toString("hex");
	const tokenHash = createHash("sha256").update(rawToken).digest("hex");
	const expiresAt = new Date(Date.now() + 36e5).toISOString();
	run("UPDATE password_resets SET used_at = datetime('now') WHERE user_id = ? AND used_at IS NULL", verified.payload.userId);
	run("INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)", verified.payload.userId, tokenHash, expiresAt);
	return {
		ok: true,
		token: rawToken
	};
}
//#endregion
export { sendOtpSmsDetailed as C, sendOtpSms as S, siteOrigin as _, destroySession as a, verifyAuthOtp as b, issueResetTokenFromOtp as c, pendingAuthOtpPayload as d, rateLimit as f, setPassword as g, sendAuthOtp as h, createSession as i, maskEmail as l, resetPasswordWithToken as m, clearAuthOtpPayload as n, isAdminRole as o, registerCustomerWithHash as p, createPasswordReset as r, isSuperAdmin as s, authenticate as t, maskPhone as u, userFromCookies as v, isSmsConfigured as x, validateResetToken as y };
