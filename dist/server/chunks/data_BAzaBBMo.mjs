import { c as tx, i as get, n as all, o as json, s as run, u as PAGES } from "./db_DzN22rq5.mjs";
import { n as getSettings } from "./settings_CBqP9hDw.mjs";
//#region src/lib/data.ts
var hydrateService = (r) => ({
	...r,
	problems: json(r.problems, []),
	includes: json(r.includes, []),
	benefits: json(r.benefits, []),
	faqs: json(r.faqs, [])
});
var services = () => all("SELECT * FROM services WHERE published = 1 ORDER BY sort, id").map(hydrateService);
var service = (slug) => {
	const r = get("SELECT * FROM services WHERE slug = ? AND published = 1", slug);
	return r ? hydrateService(r) : void 0;
};
var hydratePlan = (r) => ({
	...r,
	benefits: json(r.benefits, [])
});
var plans = (includeInactive = false) => all(`SELECT * FROM plans ${includeInactive ? "" : "WHERE active = 1"} ORDER BY sort, id`).map(hydratePlan);
var planById = (id) => {
	const r = get("SELECT * FROM plans WHERE id = ?", id);
	return r ? hydratePlan(r) : void 0;
};
/** Latest membership for a user, with expiry applied on read. */
function currentMembership(userId) {
	const m = get(`SELECT * FROM memberships WHERE user_id = ?
     ORDER BY CASE status WHEN 'active' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END, id DESC LIMIT 1`, userId);
	if (!m) return void 0;
	if (m.status === "active" && m.end_date && m.end_date < (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) {
		run("UPDATE memberships SET status = 'expired' WHERE id = ?", m.id);
		m.status = "expired";
	}
	const plan = planById(m.plan_id);
	return {
		...m,
		plan
	};
}
function coinBalance(userId) {
	return get("SELECT COALESCE(SUM(delta), 0) AS b FROM coin_ledger WHERE user_id = ?", userId).b;
}
function coinHistory(userId, limit = 50) {
	return all("SELECT id, delta, reason, created_at FROM coin_ledger WHERE user_id = ? ORDER BY id DESC LIMIT ?", userId, limit);
}
function addCoins(userId, delta, reason, by) {
	if (!Number.isInteger(delta) || delta === 0) throw new Error("Enter a whole number of coins other than zero.");
	if (delta < 0 && coinBalance(userId) + delta < 0) throw new Error("That would take the balance below zero.");
	run("INSERT INTO coin_ledger (user_id, delta, reason, created_by) VALUES (?, ?, ?, ?)", userId, delta, reason, by);
}
/** Card numbers: PREFIX + year + 8 digits, e.g. VB26 0000 0042 → "VB2600000042". */
function nextCardNumber() {
	const prefix = getSettings().card.prefix.toUpperCase().replace(/[^A-Z0-9]/g, "") || "VB";
	const yy = String((/* @__PURE__ */ new Date()).getFullYear()).slice(2);
	const { n } = get("SELECT COALESCE(MAX(id), 0) + 1 AS n FROM memberships");
	let candidate = `${prefix}${yy}${String(n).padStart(8, "0")}`;
	while (get("SELECT 1 FROM memberships WHERE card_number = ?", candidate)) candidate = `${prefix}${yy}${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`;
	return candidate;
}
function requestMembership(userId, planId) {
	const existing = currentMembership(userId);
	if (existing && (existing.status === "pending" || existing.status === "active")) return existing.id;
	const res = run("INSERT INTO memberships (user_id, plan_id, card_number, status) VALUES (?, ?, ?, 'pending')", userId, planId, nextCardNumber());
	return Number(res.lastInsertRowid);
}
/** Activates a card, sets validity and credits the plan's welcome coins exactly once. */
/** adminId is null when the card is activated automatically by an online payment. */
function activateMembership(id, adminId, startDate) {
	tx(() => {
		const m = get("SELECT * FROM memberships WHERE id = ?", id);
		if (!m) throw new Error("Membership not found.");
		const plan = planById(m.plan_id);
		const start = startDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		const end = new Date((/* @__PURE__ */ new Date(start + "T00:00:00Z")).getTime() + plan.validity_days * 864e5).toISOString().slice(0, 10);
		run("UPDATE memberships SET status = 'active', start_date = ?, end_date = ? WHERE id = ?", start, end, id);
		const reason = `Welcome coins — ${plan.name} card ${m.card_number}`;
		if (!get("SELECT 1 FROM coin_ledger WHERE user_id = ? AND reason = ?", m.user_id, reason) && plan.coins > 0) run("INSERT INTO coin_ledger (user_id, delta, reason, created_by) VALUES (?, ?, ?, ?)", m.user_id, plan.coins, reason, adminId);
	});
}
var homeFaqs = () => all("SELECT question, answer FROM faqs WHERE published = 1 AND home = 1 ORDER BY sort, id");
var allFaqs = () => all("SELECT question, answer, topic FROM faqs WHERE published = 1 ORDER BY sort, id");
var testimonials = () => all("SELECT name, role, quote FROM testimonials WHERE published = 1 ORDER BY sort, id");
var hydratePost = (r) => ({
	...r,
	image_size: r.image_size || "21/9",
	image_fit: r.image_fit || "cover",
	author: r.author || "Virnobyte Team",
	related: json(r.related, [])
});
var posts = (limit) => (limit != null ? all("SELECT * FROM posts WHERE published = 1 AND published_at <= date('now') ORDER BY published_at DESC, id DESC LIMIT ?", limit) : all("SELECT * FROM posts WHERE published = 1 AND published_at <= date('now') ORDER BY published_at DESC, id DESC")).map(hydratePost);
var post = (slug, includeUnpublished = false) => {
	const r = get(includeUnpublished ? "SELECT * FROM posts WHERE slug = ?" : "SELECT * FROM posts WHERE slug = ? AND published = 1 AND published_at <= date('now')", slug);
	return r ? hydratePost(r) : void 0;
};
var hydrateProduct = (r) => {
	let images = json(r.images, []);
	if (!images.length && r.image) images = [r.image];
	return {
		...r,
		image: images[0] || r.image || "",
		images,
		rating: r.rating ?? "",
		rating_count: r.rating_count ?? "",
		badge: r.badge ?? "",
		offer_tag: r.offer_tag ?? "",
		wow_deal: r.wow_deal ?? "",
		bank_offer: r.bank_offer ?? "",
		emi_offer: r.emi_offer ?? "",
		partner_offer: r.partner_offer ?? "",
		warranty: r.warranty ?? "",
		replacement_policy: r.replacement_policy ?? "",
		diagnostic_setup: r.diagnostic_setup ?? "",
		delivery_text: r.delivery_text ?? "",
		delivery_sub: r.delivery_sub ?? "",
		inspection_title: r.inspection_title ?? "",
		inspection_note: r.inspection_note ?? ""
	};
};
var products = () => all(`SELECT p.*,
            CASE WHEN p.vendor_source_id IS NOT NULL
              THEN COALESCE(NULLIF(TRIM(s.alias), ''), 'VND-' || printf('%03d', s.id))
              ELSE ''
            END AS vendor_name
     FROM products p
     LEFT JOIN inv_sources s ON s.id = p.vendor_source_id
     WHERE p.published = 1
     ORDER BY p.sort, p.id`).map(hydrateProduct);
var product = (slug) => {
	const r = get(`SELECT p.*,
            CASE WHEN p.vendor_source_id IS NOT NULL
              THEN COALESCE(NULLIF(TRIM(s.alias), ''), 'VND-' || printf('%03d', s.id))
              ELSE ''
            END AS vendor_name
     FROM products p
     LEFT JOIN inv_sources s ON s.id = p.vendor_source_id
     WHERE p.slug = ? AND p.published = 1`, slug);
	return r ? hydrateProduct(r) : void 0;
};
var PORTFOLIO_CATEGORIES = {
	"cctv-projects": {
		name: "CCTV Projects",
		service: "cctv-installation",
		blurb: "Camera installations for homes, shops, offices and industrial sites."
	},
	"networking-projects": {
		name: "Networking Projects",
		service: "networking",
		blurb: "Office LANs, Wi-Fi coverage and structured cabling."
	},
	"office-it-setup": {
		name: "Office IT Setup",
		service: "it-consulting",
		blurb: "Complete IT for new and expanding offices."
	},
	"hardware-installations": {
		name: "Hardware Installations",
		service: "hardware-solutions",
		blurb: "Systems, servers, UPS and peripherals supplied and installed."
	}
};
var projects = (category) => (category ? all("SELECT * FROM projects WHERE published = 1 AND category = ? ORDER BY sort, id DESC", category) : all("SELECT * FROM projects WHERE published = 1 ORDER BY sort, id DESC")).map((r) => ({
	...r,
	scope: json(r.scope, [])
}));
var gallery = () => all("SELECT image, caption FROM gallery WHERE published = 1 ORDER BY sort, id DESC");
var hydrateJob = (r) => ({
	...r,
	duties: json(r.duties, []),
	growth: json(r.growth, []),
	fits: json(r.fits, [])
});
var jobs = () => all("SELECT * FROM jobs WHERE published = 1 AND salary_max > 0 AND (valid_through = '' OR valid_through >= date('now')) ORDER BY posted_at DESC").map(hydrateJob);
var job = (slug) => {
	const r = get("SELECT * FROM jobs WHERE slug = ? AND published = 1 AND salary_max > 0", slug);
	return r ? hydrateJob(r) : void 0;
};
var page = (slug) => {
	const row = get("SELECT * FROM pages WHERE slug = ?", slug);
	if (row) return row;
	const seed = PAGES.find((p) => p.slug === slug);
	return seed ? {
		title: seed.title,
		description: seed.description,
		body: seed.body,
		updated_at: "2026-12-05"
	} : void 0;
};
function saveEnquiry(e) {
	run("INSERT INTO enquiries (kind, name, phone, email, topic, message, area, preferred) VALUES (?,?,?,?,?,?,?,?)", e.kind, e.name, e.phone, e.email ?? "", e.topic ?? "", e.message ?? "", e.area ?? "", e.preferred ?? "");
}
//#endregion
export { saveEnquiry as C, testimonials as E, requestMembership as S, services as T, post as _, coinBalance as a, products as b, gallery as c, job as d, jobs as f, plans as g, planById as h, allFaqs as i, homeFaqs as l, page as m, activateMembership as n, coinHistory as o, nextCardNumber as p, addCoins as r, currentMembership as s, PORTFOLIO_CATEGORIES as t, hydrateProduct as u, posts as v, service as w, projects as x, product as y };
