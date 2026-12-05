import { promises } from "node:dns";
//#region src/lib/validation.ts
var DISPOSABLE_DOMAINS = /* @__PURE__ */ new Set([
	"mailinator.com",
	"tempmail.com",
	"temp-mail.org",
	"guerrillamail.com",
	"10minutemail.com",
	"yopmail.com",
	"trashmail.com",
	"fakeinbox.com",
	"sharklasers.com",
	"throwawaymail.com",
	"dispostable.com",
	"getnada.com",
	"test.com",
	"example.com",
	"invalid.com"
]);
var DOMAIN_TYPOS = {
	"gamil.com": "gmail.com",
	"gmial.com": "gmail.com",
	"gmai.com": "gmail.com",
	"gmal.com": "gmail.com",
	"gmail.co": "gmail.com",
	"gmail.cm": "gmail.com",
	"gmail.con": "gmail.com",
	"gnail.com": "gmail.com",
	"yaho.com": "yahoo.com",
	"yahoo.co": "yahoo.com",
	"yahoo.con": "yahoo.com",
	"outlok.com": "outlook.com",
	"hotmal.com": "hotmail.com"
};
var BLOCKED_PHONES = /* @__PURE__ */ new Set([
	"9876543210",
	"9999999999",
	"8888888888",
	"7777777777",
	"6666666666",
	"9000000000",
	"8000000000",
	"7000000000",
	"6000000000"
]);
function normalizeIndianPhone(raw) {
	const digits = String(raw || "").replace(/\D/g, "");
	if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
	if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
	return digits;
}
function validateIndianPhone(raw) {
	const phone = normalizeIndianPhone(raw);
	if (!/^[6-9]\d{9}$/.test(phone)) return {
		ok: false,
		error: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9."
	};
	if (/^(\d)\1{9}$/.test(phone) || BLOCKED_PHONES.has(phone)) return {
		ok: false,
		error: "Please enter your real mobile number (dummy numbers are not allowed)."
	};
	return {
		ok: true,
		phone
	};
}
function validateEmailSyntax(raw) {
	const email = String(raw || "").trim().toLowerCase();
	if (!email || email.length > 160) return {
		ok: false,
		error: "Please enter a valid email address."
	};
	if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)) return {
		ok: false,
		error: "Enter a valid email address like name@gmail.com."
	};
	const [local, domain] = email.split("@");
	if (!local || !domain || local.startsWith(".") || local.endsWith(".") || local.includes("..") || domain.includes("..")) return {
		ok: false,
		error: "Enter a valid email address like name@gmail.com."
	};
	if ((domain.split(".").pop() || "").length < 2) return {
		ok: false,
		error: "Enter a valid email domain like @gmail.com."
	};
	if (DOMAIN_TYPOS[domain]) return {
		ok: false,
		error: `Invalid email domain "@${domain}". Did you mean "@${DOMAIN_TYPOS[domain]}"?`
	};
	if (DISPOSABLE_DOMAINS.has(domain)) return {
		ok: false,
		error: "Temporary or dummy email addresses are not allowed. Please use your real Gmail or email."
	};
	return {
		ok: true,
		email,
		domain
	};
}
async function validateEmailStrict(raw, checkMx = true) {
	const syn = validateEmailSyntax(raw);
	if (!syn.ok) return syn;
	if (checkMx && syn.domain !== "gmail.com") try {
		const mx = await Promise.race([promises.resolveMx(syn.domain), new Promise((resolve) => setTimeout(() => resolve(null), 2e3))]);
		if (Array.isArray(mx) && mx.length === 0) return {
			ok: false,
			error: `The email domain "@${syn.domain}" cannot receive emails. Please use a valid email address.`
		};
	} catch (err) {
		if (err?.code === "ENOTFOUND" || err?.code === "ENODATA" || err?.code === "NXDOMAIN") return {
			ok: false,
			error: `The email domain "@${syn.domain}" does not exist. Please check for typos.`
		};
	}
	return {
		ok: true,
		email: syn.email
	};
}
//#endregion
export { validateEmailSyntax as n, validateIndianPhone as r, validateEmailStrict as t };
