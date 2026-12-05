import { d as hashPassword, f as verifyPassword, i as get, s as run } from "./db_Dc1NU4Pr.mjs";
import { n as getSettings } from "./settings_CBhaHRct.mjs";
import { a as sendPasswordResetEmail, n as isProduction, r as sendAuthOtpEmail, t as isMailConfigured } from "./mail_BKbFKSiI.mjs";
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
async function createPasswordReset(email, origin) {
	const cleanEmail = email.trim().toLowerCase();
	if (!cleanEmail) return {
		success: false,
		error: "Email is required."
	};
	if (isProduction() && !isMailConfigured() && !isSmsConfigured()) {
		console.error("[Auth] Password reset requested but outgoing email/SMS is not set up.");
		return {
			success: false,
			error: "We cannot send emails right now. Please call or WhatsApp us and we will reset your password."
		};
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
	const mailRes = await sendPasswordResetEmail({
		to: user.email,
		name: user.name,
		resetUrl,
		otpCode
	});
	const smsSent = user.phone ? await sendOtpSms(user.phone, otpCode, "password reset") : false;
	const delivered = mailRes.success && !mailRes.devMode || smsSent;
	if (isProduction() && !delivered) return {
		success: false,
		error: "We could not send the reset email or OTP. Please try again in a few minutes or contact us."
	};
	return {
		success: mailRes.success || smsSent,
		devUrl: mailRes.devMode && !isProduction() ? resetUrl : void 0,
		devCode: mailRes.devMode && !smsSent && !isProduction() ? otpCode : void 0,
		error: mailRes.success || smsSent ? void 0 : "We could not send the email. Please try again in a few minutes or contact us."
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
function hashAuthOtp(purpose, email, code) {
	return createHash("sha256").update(`${purpose}:${email.trim().toLowerCase()}:${code.trim()}`).digest("hex");
}
function maskEmail(email) {
	const [u, dom] = email.trim().split("@");
	if (!dom) return email;
	return `${u.slice(0, 2)}${"*".repeat(Math.max(1, u.length - 2))}@${dom}`;
}
async function sendAuthOtp(input) {
	const cleanEmail = input.email.trim().toLowerCase();
	if (!cleanEmail) return {
		ok: false,
		error: "Email is required."
	};
	if (isProduction() && !isMailConfigured() && !isSmsConfigured()) return {
		ok: false,
		error: "Verification OTP cannot be sent right now because email/SMS is not configured."
	};
	const existing = get("SELECT phone, payload_json, sends, last_sent_at FROM auth_otps WHERE purpose = ? AND email = ?", input.purpose, cleanEmail);
	if (input.resend) {
		if (!existing) return {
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
	const phone = (input.phone ?? existing?.phone ?? "").trim();
	const displayName = (input.name ?? (typeof payloadObj.name === "string" ? payloadObj.name : "")).trim();
	const code = String(randomInt(0, 1e6)).padStart(6, "0");
	const codeHash = hashAuthOtp(input.purpose, cleanEmail, code);
	run(`INSERT INTO auth_otps (purpose, email, phone, code_hash, payload_json, expires_at, attempts, sends, last_sent_at, verified_at)
     VALUES (?, ?, ?, ?, ?, datetime('now', '+${AUTH_OTP_MINUTES} minutes'), 0, 1, datetime('now'), NULL)
     ON CONFLICT(purpose, email) DO UPDATE SET phone = excluded.phone, code_hash = excluded.code_hash,
       payload_json = excluded.payload_json, expires_at = excluded.expires_at, attempts = 0,
       sends = sends + 1, last_sent_at = datetime('now'), verified_at = NULL`, input.purpose, cleanEmail, phone, codeHash, JSON.stringify(payloadObj));
	const mailRes = await sendAuthOtpEmail({
		to: cleanEmail,
		name: displayName,
		code,
		purpose: input.purpose,
		minutes: AUTH_OTP_MINUTES
	});
	const smsSent = phone ? await sendOtpSms(phone, code, input.purpose === "register" ? "registration" : "login") : false;
	const delivered = mailRes.success && !mailRes.devMode || smsSent;
	if (isProduction() && !delivered) return {
		ok: false,
		error: "Could not deliver the OTP to your email or phone. Please check your details and try again."
	};
	if (!mailRes.success && !smsSent) return {
		ok: false,
		error: "Could not send OTP. Please try again in a minute."
	};
	return {
		ok: true,
		sentTo: maskEmail(cleanEmail),
		devCode: mailRes.devMode && !smsSent && !isProduction() ? code : void 0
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
export { sendOtpSms as _, issueResetTokenFromOtp as a, registerCustomerWithHash as c, setPassword as d, siteOrigin as f, isSmsConfigured as g, verifyAuthOtp as h, destroySession as i, resetPasswordWithToken as l, validateResetToken as m, createPasswordReset as n, maskEmail as o, userFromCookies as p, createSession as r, rateLimit as s, authenticate as t, sendAuthOtp as u, sendOtpSmsDetailed as v };
