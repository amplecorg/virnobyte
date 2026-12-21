import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { i as get, n as all } from "./db_CUnyD8sy.mjs";
import { s as isSuperAdmin } from "./auth_DY2v847u.mjs";
import { i as groupCardNumber, r as formatDate, s as num } from "./format_6aaLy6w7.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Admin } from "./Admin_CXsa3xcV.mjs";
import { t as $$FilterBar } from "./FilterBar_Z0B8yZID.mjs";
//#region src/pages/admin/members/index.astro
var members_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Index = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const viewerIsSuperAdmin = isSuperAdmin(Astro.locals.user?.role);
	const sp = Astro.url.searchParams;
	const q = sp.get("q")?.trim() ?? "";
	const role = sp.get("role") ?? "all";
	const status = sp.get("status") ?? "";
	const plan = sp.get("plan") ?? "";
	const expiring = sp.get("expiring") ?? "";
	const sort = sp.get("sort") ?? "";
	const isoDate = (v) => v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "";
	const joinedFrom = isoDate(sp.get("joined_from"));
	const joinedTo = isoDate(sp.get("joined_to"));
	const validFrom = isoDate(sp.get("valid_from"));
	const validTo = isoDate(sp.get("valid_to"));
	const coinsFrom = sp.get("coins_from") ?? "";
	const coinsTo = sp.get("coins_to") ?? "";
	const COINS = "COALESCE((SELECT SUM(delta) FROM coin_ledger c WHERE c.user_id = u.id), 0)";
	const ORDERS_COUNT = "(SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id)";
	const ORDERS_TOTAL = "COALESCE((SELECT SUM(total_amount) FROM orders o WHERE o.user_id = u.id AND o.order_status != 'CANCELLED'), 0)";
	const params = [];
	const where = ["1 = 1"];
	if (!viewerIsSuperAdmin) where.push("u.role != 'superadmin'");
	if (role === "customer" || role === "admin") {
		where.push("u.role = ?");
		params.push(role);
	}
	if (q) {
		where.push("(u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ? OR m.card_number LIKE ? OR CAST(u.id AS TEXT) = ?)");
		params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q.replace(/\s/g, "")}%`, q.replace(/^#/, ""));
	}
	if (status === "none") where.push("m.id IS NULL");
	else if (status) {
		where.push("m.status = ?");
		params.push(status);
	}
	if (plan) {
		where.push("m.plan_id = ?");
		params.push(Number(plan));
	}
	if (expiring === "past") where.push("m.end_date IS NOT NULL AND date(m.end_date) < date('now')");
	else if (/^\d+$/.test(expiring)) {
		where.push("m.status = 'active' AND date(m.end_date) BETWEEN date('now') AND date('now', ?)");
		params.push(`+${expiring} days`);
	}
	if (joinedFrom) {
		where.push("date(u.created_at) >= ?");
		params.push(joinedFrom);
	}
	if (joinedTo) {
		where.push("date(u.created_at) <= ?");
		params.push(joinedTo);
	}
	if (validFrom) {
		where.push("date(m.end_date) >= ?");
		params.push(validFrom);
	}
	if (validTo) {
		where.push("date(m.end_date) <= ?");
		params.push(validTo);
	}
	if (coinsFrom !== "" && Number.isFinite(Number(coinsFrom))) {
		where.push(`${COINS} >= ?`);
		params.push(Number(coinsFrom));
	}
	if (coinsTo !== "" && Number.isFinite(Number(coinsTo))) {
		where.push(`${COINS} <= ?`);
		params.push(Number(coinsTo));
	}
	const SORTS = [
		{
			value: "",
			label: "Needs action first",
			sql: "CASE m.status WHEN 'pending' THEN 0 ELSE 1 END, u.id DESC"
		},
		{
			value: "new",
			label: "Newest members",
			sql: "u.id DESC"
		},
		{
			value: "old",
			label: "Oldest members",
			sql: "u.id ASC"
		},
		{
			value: "name",
			label: "Name A–Z",
			sql: "u.name COLLATE NOCASE"
		},
		{
			value: "expiry",
			label: "Expiring soonest",
			sql: "m.end_date IS NULL, m.end_date ASC"
		},
		{
			value: "coins",
			label: "Most coins",
			sql: "coins DESC"
		}
	];
	const orderSql = SORTS.find((x) => x.value === sort)?.sql ?? SORTS[0].sql;
	const FROM = `FROM users u
   LEFT JOIN memberships m ON m.id = (
     SELECT id FROM memberships WHERE user_id = u.id
     ORDER BY CASE status WHEN 'active' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END, id DESC LIMIT 1)
   LEFT JOIN plans p ON p.id = m.plan_id
   WHERE ${where.join(" AND ")}`;
	const rows = all(`SELECT u.id, u.name, u.email, u.phone, u.role, u.google_sub, u.created_at,
          m.card_number, m.status, m.end_date, p.name AS plan,
          ${COINS} AS coins,
          ${ORDERS_COUNT} AS orders_count,
          ${ORDERS_TOTAL} AS orders_total
   ${FROM}
   ORDER BY ${orderSql}
   LIMIT 500`, ...params);
	const summary = get(`SELECT COUNT(*) AS n, COALESCE(SUM(${COINS}), 0) AS coins ${FROM}`, ...params) ?? {
		n: rows.length,
		coins: 0
	};
	const totals = get(viewerIsSuperAdmin ? "SELECT COUNT(*) AS total, SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END) AS customers, SUM(CASE WHEN role IN ('admin','superadmin') THEN 1 ELSE 0 END) AS admins FROM users" : "SELECT COUNT(*) AS total, SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END) AS customers, SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS admins FROM users WHERE role != 'superadmin'") ?? {
		total: 0,
		customers: 0,
		admins: 0
	};
	const FILTERS = [
		{
			type: "select",
			name: "role",
			label: "Role",
			resolvedOptions: [
				{
					value: "all",
					label: "All users"
				},
				{
					value: "customer",
					label: "Customers only"
				},
				{
					value: "admin",
					label: "Admins only"
				}
			]
		},
		{
			type: "select",
			name: "status",
			label: "Card status",
			tabs: true,
			resolvedOptions: [
				{
					value: "pending",
					label: "Awaiting activation"
				},
				{
					value: "active",
					label: "Active"
				},
				{
					value: "expired",
					label: "Expired"
				},
				{
					value: "cancelled",
					label: "Cancelled"
				},
				{
					value: "none",
					label: "No card"
				}
			]
		},
		{
			type: "select",
			name: "plan",
			label: "Plan",
			resolvedOptions: all("SELECT id, name FROM plans ORDER BY sort, id").map((p) => ({
				value: String(p.id),
				label: p.name
			}))
		},
		{
			type: "select",
			name: "expiring",
			label: "Renewal",
			resolvedOptions: [
				{
					value: "7",
					label: "Expiring in 7 days"
				},
				{
					value: "30",
					label: "Expiring in 30 days"
				},
				{
					value: "60",
					label: "Expiring in 60 days"
				},
				{
					value: "past",
					label: "End date passed"
				}
			]
		},
		{
			type: "daterange",
			name: "joined",
			label: "Joined"
		},
		{
			type: "daterange",
			name: "valid",
			label: "Card valid until"
		},
		{
			type: "range",
			name: "coins",
			label: "Coin balance"
		}
	];
	const values = Object.fromEntries([
		"role",
		"status",
		"plan",
		"expiring",
		"joined_from",
		"joined_to",
		"valid_from",
		"valid_to",
		"coins_from",
		"coins_to"
	].map((k) => [k, sp.get(k) ?? ""]).filter(([, v]) => v));
	return renderTemplate`${renderComponent($$result, "Admin", $$Admin, {
		"title": "Users, members & coins",
		"active": "members"
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="page-head"> <div> <h1>Users, members &amp; coins</h1> <p>View all registered user accounts, issue and activate membership cards, adjust coin balances, and track orders.</p> </div> <a class="btn" href="/admin/members/new">${renderComponent($$result, "Icon", $$Icon, { "name": "plus" })} Add member</a> </div> ${renderComponent($$result, "FilterBar", $$FilterBar, {
		"filters": FILTERS,
		"values": values,
		"q": q,
		"searchPlaceholder": "ID, name, phone, email or card number",
		"sorts": SORTS,
		"sort": sort,
		"count": summary.n,
		"shown": Math.min(summary.n, 500),
		"noun": "users",
		"one": "user"
	})} <p class="small muted" style="margin:-6px 0 12px">
Total registered accounts: <strong>${num(totals.total)}</strong> (${num(totals.customers)} customers, ${num(totals.admins)} admin) &middot; Coins held by shown users: <strong>${num(summary.coins)}</strong> </p> <div class="table-wrap"> ${rows.length ? renderTemplate`<table class="tbl"> <thead> <tr> <th scope="col">ID</th> <th scope="col">User</th> <th scope="col">Phone</th> <th scope="col">Sign-in</th> <th scope="col">Joined</th> <th scope="col">Orders</th> <th scope="col">Card / Plan</th> <th scope="col">Status</th> <th scope="col">Valid until</th> <th scope="col" class="num">Coins</th> </tr> </thead> <tbody> ${rows.map((r) => renderTemplate`<tr> <td><code class="small">#${r.id}</code></td> <td> <a class="row-link"${addAttribute(`/admin/members/${r.id}`, "href")}>${r.name}</a> ${r.role === "admin" && renderTemplate`<span class="pill active" style="margin-left:6px;font-size:11px">admin</span>`} <div class="small muted">${r.email}</div> </td> <td>${r.phone || "—"}</td> <td><span class="small">${r.google_sub ? "Google" : "Email / OTP"}</span></td> <td>${formatDate(r.created_at) || "—"}</td> <td> ${r.orders_count > 0 ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <strong>${num(r.orders_count)}</strong> <div class="small muted">₹${num(r.orders_total)}</div> ` })}` : "0"} </td> <td> <code class="small">${r.card_number ? groupCardNumber(r.card_number) : "—"}</code> ${r.plan && renderTemplate`<div class="small muted">${r.plan}</div>`} </td> <td>${r.status ? renderTemplate`<span${addAttribute(["pill", r.status], "class:list")}>${r.status}</span>` : renderTemplate`<span class="pill off">no card</span>`}</td> <td>${formatDate(r.end_date) || "—"}</td> <td class="num">${num(r.coins)}</td> </tr>`)} </tbody> </table>` : renderTemplate`<p class="empty-state">No users match. <a href="/admin/members">Clear filters</a></p>`} </div> ` })}`;
}, "C:/Programming section/virnobyte/src/pages/admin/members/index.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/admin/members/index.astro";
var $$url = "/admin/members.html";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/members/index@_@astro
var page = () => members_exports;
//#endregion
export { page };
