import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { i as get, n as all } from "./db_CUnyD8sy.mjs";
import { n as getSettings, t as contactInfo } from "./settings_CwuYaOTF.mjs";
import { o as isAdminRole } from "./auth_DY2v847u.mjs";
import { a as coinBalance, o as coinHistory, s as currentMembership } from "./data_CZFhsr8F.mjs";
import { a as inr, r as formatDate, s as num } from "./format_6aaLy6w7.mjs";
import { m as invoiceEligible } from "./invoices_UKUjsg53.mjs";
import { b as shippingSummaries } from "./stock_uxuoNmnF.mjs";
import { r as coinRules } from "./coins_BPLi_n_U.mjs";
import { c as orderItems, l as ordersForUser, o as isOrderCancellable } from "./orders_Brb2a5dJ.mjs";
import { t as $$Icon } from "./Icon_DWch6-YI.mjs";
import { t as $$Base } from "./Base_CXWx4ElV.mjs";
import { t as $$MembershipCard } from "./MembershipCard_BYLhaLcg.mjs";
import { a as orderStepIndex, i as orderStatusTone, n as isOrderActive, o as paymentLabel, r as orderStatusLabel, t as ORDER_STEPS } from "./order-status_DVASIrMS.mjs";
//#region src/pages/account/index.astro
var account_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Index = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Index;
	const user = Astro.locals.user;
	if (isAdminRole(user.role)) return Astro.redirect("/admin");
	const s = getSettings();
	const c = contactInfo(s);
	const rules = coinRules();
	const m = currentMembership(user.id);
	const balance = coinBalance(user.id);
	const history = coinHistory(user.id, 100);
	const coinTotals = get("SELECT COALESCE(SUM(CASE WHEN delta > 0 THEN delta END), 0) AS earned, COALESCE(-SUM(CASE WHEN delta < 0 THEN delta END), 0) AS used FROM coin_ledger WHERE user_id = ?", user.id) ?? {
		earned: 0,
		used: 0
	};
	const myOrders = ordersForUser(user.id, 50);
	const items = new Map(myOrders.map((o) => [o.id, orderItems(o.id)]));
	const shipping = shippingSummaries(myOrders.map((o) => o.id));
	const liveSlugs = new Set(all(`SELECT slug FROM products WHERE published = 1`).map((r) => r.slug));
	const group = (status) => status === "CANCELLED" ? "cancelled" : status === "DELIVERED" ? "delivered" : "active";
	const counts = {
		all: myOrders.length,
		active: myOrders.filter((o) => isOrderActive(o.order_status)).length,
		delivered: myOrders.filter((o) => o.order_status === "DELIVERED").length,
		cancelled: myOrders.filter((o) => o.order_status === "CANCELLED").length
	};
	const TONE_ICON = {
		wait: "clock",
		info: "box",
		go: "truck",
		good: "check",
		bad: "close"
	};
	const visitsLeft = m ? Math.max(0, m.plan.doorstep_visits - m.visits_used) : 0;
	const requested = Astro.url.searchParams.get("requested");
	const MEMBER_STATUS = {
		pending: "Awaiting activation",
		active: "Active",
		expired: "Expired",
		cancelled: "Cancelled"
	};
	const initials = user.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "V";
	const firstName = user.name.split(" ")[0] || "there";
	const COINS_SHOWN = 8;
	return renderTemplate`${renderComponent($$result, "Base", $$Base, {
		"title": "My account | Virnobyte",
		"description": "Your Virnobyte orders, invoices, Virno Coins and membership card.",
		"noindex": true,
		"data-astro-cid-6hujh7qn": true
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<section class="acct-page" data-astro-cid-6hujh7qn> <div class="wrap acct" data-astro-cid-6hujh7qn> ${requested && renderTemplate`<p class="alert alert--ok" role="status" data-astro-cid-6hujh7qn>Your card request has been sent. We will call you on ${user.phone || "your number"} to confirm and activate it.</p>`} <div class="acct-layout" data-astro-cid-6hujh7qn> <aside class="acct-side" data-astro-cid-6hujh7qn> <div class="profile" data-astro-cid-6hujh7qn> <span class="avatar" aria-hidden="true" data-astro-cid-6hujh7qn>${initials}</span> <div class="profile-txt" data-astro-cid-6hujh7qn> <p class="hello" data-astro-cid-6hujh7qn>Hello,</p> <h1 data-astro-cid-6hujh7qn>${firstName}</h1> <p class="profile-meta" data-astro-cid-6hujh7qn>${user.email}${user.phone && renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`<br data-astro-cid-6hujh7qn>+91 ${user.phone}` })}`}</p> </div> <form method="post" action="/account/logout" class="profile-out" data-astro-cid-6hujh7qn> <button class="btn btn--ghost btn--sm" type="submit" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "logout",
		"size": 16,
		"data-astro-cid-6hujh7qn": true
	})} Sign out</button> </form> </div> <nav class="acct-nav" aria-label="My account" data-astro-cid-6hujh7qn> <a href="#orders" data-nav="orders" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "box",
		"size": 18,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn>My orders</span>${counts.all > 0 && renderTemplate`<em data-astro-cid-6hujh7qn>${counts.all}</em>`}</a> <a href="#coins" data-nav="coins" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "coin",
		"size": 18,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn>${rules.name}</span><em data-astro-cid-6hujh7qn>${num(balance)}</em></a> <a href="#membership" data-nav="membership" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "shield",
		"size": 18,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn>Membership</span></a> <a href="#help" data-nav="help" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "message",
		"size": 18,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn>Help &amp; support</span></a> </nav> </aside> <div class="acct-main" data-astro-cid-6hujh7qn> <div class="tiles" data-astro-cid-6hujh7qn> <a class="tile" href="#orders" data-astro-cid-6hujh7qn> <span class="tile-ic tile-ic--blue" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "truck",
		"size": 20,
		"data-astro-cid-6hujh7qn": true
	})}</span> <span class="tile-n" data-astro-cid-6hujh7qn>${counts.active}</span> <span class="tile-l" data-astro-cid-6hujh7qn>Active order${counts.active === 1 ? "" : "s"}</span> </a> <a class="tile" href="#coins" data-astro-cid-6hujh7qn> <span class="tile-ic tile-ic--gold" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "coin",
		"size": 20,
		"data-astro-cid-6hujh7qn": true
	})}</span> <span class="tile-n" data-astro-cid-6hujh7qn>${num(balance)}</span> <span class="tile-l" data-astro-cid-6hujh7qn>${rules.name} · ₹${num(balance * rules.valueInr)}</span> </a> <a class="tile" href="#membership" data-astro-cid-6hujh7qn> <span class="tile-ic tile-ic--green" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "shield",
		"size": 20,
		"data-astro-cid-6hujh7qn": true
	})}</span> <span class="tile-n tile-n--sm" data-astro-cid-6hujh7qn>${m ? MEMBER_STATUS[m.status] : "No card"}</span> <span class="tile-l" data-astro-cid-6hujh7qn>${m ? m.plan.name : "Membership"}</span> </a> <a class="tile" href="#orders" data-astro-cid-6hujh7qn> <span class="tile-ic tile-ic--slate" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "receipt",
		"size": 20,
		"data-astro-cid-6hujh7qn": true
	})}</span> <span class="tile-n" data-astro-cid-6hujh7qn>${counts.delivered}</span> <span class="tile-l" data-astro-cid-6hujh7qn>Delivered</span> </a> </div>  <section id="orders" class="panel" aria-labelledby="orders-h" data-section data-astro-cid-6hujh7qn> <div class="panel-head" data-astro-cid-6hujh7qn> <h2 id="orders-h" data-astro-cid-6hujh7qn>My orders</h2> ${myOrders.length > 0 && renderTemplate`<div class="filters" role="group" aria-label="Show orders" data-astro-cid-6hujh7qn> <button type="button" class="chip-f" aria-pressed="true" data-filter="all" data-astro-cid-6hujh7qn>All <span data-astro-cid-6hujh7qn>${counts.all}</span></button> <button type="button" class="chip-f" aria-pressed="false" data-filter="active" data-astro-cid-6hujh7qn>Active <span data-astro-cid-6hujh7qn>${counts.active}</span></button> <button type="button" class="chip-f" aria-pressed="false" data-filter="delivered" data-astro-cid-6hujh7qn>Delivered <span data-astro-cid-6hujh7qn>${counts.delivered}</span></button> <button type="button" class="chip-f" aria-pressed="false" data-filter="cancelled" data-astro-cid-6hujh7qn>Cancelled <span data-astro-cid-6hujh7qn>${counts.cancelled}</span></button> </div>`} </div> ${myOrders.length ? renderTemplate`<div class="orders" data-astro-cid-6hujh7qn> ${myOrders.map((o) => {
		const lines = items.get(o.id) ?? [];
		const tone = orderStatusTone(o.order_status);
		const step = orderStepIndex(o.order_status);
		const ship = shipping.get(o.id);
		const isMembership = o.kind === "membership";
		const again = lines.find((l) => liveSlugs.has(l.product_slug));
		const help = c.whatsappUrl(`Hi, I need help with my order ${o.order_id}.`);
		return renderTemplate`<article class="ord"${addAttribute(group(o.order_status), "data-group")} data-astro-cid-6hujh7qn> <header class="ord-head" data-astro-cid-6hujh7qn> <div class="ord-ref" data-astro-cid-6hujh7qn> <span class="ord-date" data-astro-cid-6hujh7qn>Placed on ${formatDate(o.created_at)}</span> <span class="ord-id" data-astro-cid-6hujh7qn>Order ${o.order_id}</span> </div> <span${addAttribute(`ord-status tone-${tone}`, "class")} data-astro-cid-6hujh7qn> ${renderComponent($$result, "Icon", $$Icon, {
			"name": TONE_ICON[tone],
			"size": 15,
			"data-astro-cid-6hujh7qn": true
		})} ${orderStatusLabel(o.order_status)} </span> </header> ${!isMembership && step >= 0 && renderTemplate`<ol class="track"${addAttribute(`Progress: ${orderStatusLabel(o.order_status)}`, "aria-label")} data-astro-cid-6hujh7qn> ${ORDER_STEPS.map((label, i) => renderTemplate`<li${addAttribute([{
			done: i <= step,
			now: i === step
		}], "class:list")}${addAttribute(i === step ? "step" : void 0, "aria-current")} data-astro-cid-6hujh7qn> <span class="dot" data-astro-cid-6hujh7qn>${i <= step && renderTemplate`${renderComponent($$result, "Icon", $$Icon, {
			"name": "check",
			"size": 11,
			"data-astro-cid-6hujh7qn": true
		})}`}</span> <span class="lbl" data-astro-cid-6hujh7qn>${label}</span> </li>`)} </ol>`} ${o.order_status === "CANCELLED" && renderTemplate`<p class="ord-note ord-note--bad" data-astro-cid-6hujh7qn>
This order was cancelled.${o.coins_used > 0 && ` ${num(o.coins_used)} ${rules.name} went back to your balance.`} </p>`} ${o.order_status === "PENDING_PAYMENT" && renderTemplate`<p class="ord-note" data-astro-cid-6hujh7qn>Payment not received yet. Unpaid orders are cancelled automatically after 24 hours.</p>`} ${ship && ship.detail && o.order_status !== "CANCELLED" && renderTemplate`<p class="ord-note ord-note--ship" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
			"name": "truck",
			"size": 16,
			"data-astro-cid-6hujh7qn": true
		})} ${ship.label}: ${ship.detail}</p>`} <ul class="ord-items" data-astro-cid-6hujh7qn> ${lines.length ? lines.map((l) => renderTemplate`<li data-astro-cid-6hujh7qn> <span class="thumb" data-astro-cid-6hujh7qn> ${l.image ? renderTemplate`<img${addAttribute(l.image, "src")} alt="" loading="lazy" decoding="async" width="64" height="64" data-astro-cid-6hujh7qn>` : renderTemplate`${renderComponent($$result, "Icon", $$Icon, {
			"name": "box",
			"size": 22,
			"data-astro-cid-6hujh7qn": true
		})}`} </span> <span class="it-txt" data-astro-cid-6hujh7qn> ${liveSlugs.has(l.product_slug) ? renderTemplate`<a${addAttribute(`/products/${l.product_slug}`, "href")} data-astro-cid-6hujh7qn>${l.product_name}</a>` : renderTemplate`<span data-astro-cid-6hujh7qn>${l.product_name}</span>`} <small data-astro-cid-6hujh7qn>Qty ${l.quantity} · ${inr(l.unit_price)} each</small> </span> <span class="it-amt" data-astro-cid-6hujh7qn>${inr(l.line_total)}</span> </li>`) : renderTemplate`<li data-astro-cid-6hujh7qn> <span class="thumb" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
			"name": isMembership ? "shield" : "box",
			"size": 22,
			"data-astro-cid-6hujh7qn": true
		})}</span> <span class="it-txt" data-astro-cid-6hujh7qn><span data-astro-cid-6hujh7qn>${o.product_name}</span>${isMembership && renderTemplate`<small data-astro-cid-6hujh7qn>Membership card</small>`}</span> <span class="it-amt" data-astro-cid-6hujh7qn>${inr(o.total_amount)}</span> </li>`} </ul> <footer class="ord-foot" data-astro-cid-6hujh7qn> <div class="ord-total" data-astro-cid-6hujh7qn> <span data-astro-cid-6hujh7qn>Order total</span> <strong data-astro-cid-6hujh7qn>${inr(o.total_amount)}</strong> <small data-astro-cid-6hujh7qn>${paymentLabel(o)}${o.coins_used > 0 && ` · ${num(o.coins_used)} coins used`}</small> </div> <div class="ord-actions" data-astro-cid-6hujh7qn> <a class="act"${addAttribute(`/order-success?order_id=${encodeURIComponent(o.order_id)}`, "href")} data-astro-cid-6hujh7qn>View details</a> ${(o.invoice_no || invoiceEligible(o)) && renderTemplate`<a class="act"${addAttribute(`/account/invoice/${encodeURIComponent(o.order_id)}`, "href")} target="_blank" rel="noopener" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
			"name": "receipt",
			"size": 15,
			"data-astro-cid-6hujh7qn": true
		})} Invoice</a>`} ${again && !isOrderActive(o.order_status) && renderTemplate`<a class="act"${addAttribute(`/products/${again.product_slug}`, "href")} data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
			"name": "rotate",
			"size": 15,
			"data-astro-cid-6hujh7qn": true
		})} Buy again</a>`} <a class="act act--quiet"${addAttribute(help, "href")} target="_blank" rel="noopener" data-astro-cid-6hujh7qn>Help</a> ${isOrderCancellable(o.order_status) && renderTemplate`<a class="act act--danger"${addAttribute(`/order-cancel?order_id=${encodeURIComponent(o.order_id)}`, "href")} data-astro-cid-6hujh7qn>Cancel order</a>`} </div> </footer> </article>`;
	})} <p class="orders-empty" data-filter-empty hidden data-astro-cid-6hujh7qn>No orders here.</p> </div>` : renderTemplate`<div class="empty" data-astro-cid-6hujh7qn> <span class="empty-ic" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "cart",
		"size": 28,
		"data-astro-cid-6hujh7qn": true
	})}</span> <h3 data-astro-cid-6hujh7qn>No orders yet</h3> <p class="muted" data-astro-cid-6hujh7qn>Tested laptops, desktops, CCTV kits and accessories, delivered across India.</p> <a class="btn" href="/products" data-astro-cid-6hujh7qn>Start shopping</a> </div>`} </section>  <section id="coins" class="panel" aria-labelledby="coins-h" data-section data-astro-cid-6hujh7qn> <div class="panel-head" data-astro-cid-6hujh7qn><h2 id="coins-h" data-astro-cid-6hujh7qn>${rules.name}</h2></div> <div class="wallet" data-astro-cid-6hujh7qn> <div class="wallet-bal" data-astro-cid-6hujh7qn> <span class="wallet-coin" aria-hidden="true" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "coin",
		"size": 26,
		"data-astro-cid-6hujh7qn": true
	})}</span> <div data-astro-cid-6hujh7qn> <p class="wallet-l" data-astro-cid-6hujh7qn>Your balance</p> <p class="wallet-n" data-astro-cid-6hujh7qn>${num(balance)} <span data-astro-cid-6hujh7qn>coins</span></p> <p class="wallet-v" data-astro-cid-6hujh7qn>Worth ${inr(balance * rules.valueInr)} on your next order</p> </div> </div> <dl class="wallet-sum" data-astro-cid-6hujh7qn> <div data-astro-cid-6hujh7qn><dt data-astro-cid-6hujh7qn>Earned</dt><dd class="plus" data-astro-cid-6hujh7qn>+${num(coinTotals.earned)}</dd></div> <div data-astro-cid-6hujh7qn><dt data-astro-cid-6hujh7qn>Used</dt><dd data-astro-cid-6hujh7qn>−${num(coinTotals.used)}</dd></div> </dl> ${balance > 0 && rules.enabled && renderTemplate`<a class="btn btn--sm wallet-cta" href="/products" data-astro-cid-6hujh7qn>Shop &amp; use coins</a>`} </div> <ul class="how" data-astro-cid-6hujh7qn> <li data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "shield",
		"size": 18,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn><strong data-astro-cid-6hujh7qn>Get coins</strong> with a Virnobyte membership card${m ? "" : renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` — <a href="/membership" data-astro-cid-6hujh7qn>see plans</a>` })}`}.</span></li> <li data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "cart",
		"size": 18,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn><strong data-astro-cid-6hujh7qn>Use them at checkout</strong>${rules.maxPercent > 0 ? ` for up to ${rules.maxPercent}% of an order` : ""}${rules.minOrder > 0 ? ` over ${inr(rules.minOrder)}` : ""}.</span></li> <li data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "coin",
		"size": 18,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn><strong data-astro-cid-6hujh7qn>1 coin = ${inr(rules.valueInr)}</strong>. Coins from a cancelled order come back to you.</span></li> </ul> ${history.length ? renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` <h3 class="sub-h" data-astro-cid-6hujh7qn>Coin history</h3> <ol class="coin-list" data-astro-cid-6hujh7qn> ${history.map((h, i) => renderTemplate`<li${addAttribute([{ more: i >= COINS_SHOWN }], "class:list")} data-astro-cid-6hujh7qn> <span${addAttribute(["coin-ic", h.delta > 0 ? "in" : "out"], "class:list")} aria-hidden="true" data-astro-cid-6hujh7qn>${h.delta > 0 ? "+" : "−"}</span> <span class="coin-txt" data-astro-cid-6hujh7qn> <span data-astro-cid-6hujh7qn>${h.reason}</span> <small data-astro-cid-6hujh7qn>${formatDate(h.created_at)}</small> </span> <span${addAttribute(["coin-amt", h.delta > 0 ? "plus" : "minus"], "class:list")} data-astro-cid-6hujh7qn>${h.delta > 0 ? "+" : "−"}${num(Math.abs(h.delta))}</span> </li>`)} </ol> ${history.length > COINS_SHOWN && renderTemplate`<button type="button" class="more-btn" data-more-coins data-astro-cid-6hujh7qn>Show all ${history.length} entries</button>`} ` })}` : renderTemplate`<p class="muted small" data-astro-cid-6hujh7qn>No coin activity yet. Coins show up here once your card is active.</p>`} </section>  <section id="membership" class="panel" aria-labelledby="mem-h" data-section data-astro-cid-6hujh7qn> <div class="panel-head" data-astro-cid-6hujh7qn><h2 id="mem-h" data-astro-cid-6hujh7qn>Membership</h2></div> ${m ? renderTemplate`<div class="mem" data-astro-cid-6hujh7qn> <div class="mem-card" data-astro-cid-6hujh7qn> ${renderComponent($$result, "MembershipCard", $$MembershipCard, {
		"planName": m.plan.name,
		"from": m.plan.card_from,
		"to": m.plan.card_to,
		"text": m.plan.card_text,
		"pattern": m.plan.card_pattern,
		"holder": user.name,
		"number": m.card_number,
		"validThru": m.end_date,
		"coins": balance,
		"status": m.status,
		"data-astro-cid-6hujh7qn": true
	})} <p class="small muted" data-astro-cid-6hujh7qn>${s.card.terms}</p> </div> <dl class="mem-stats" data-astro-cid-6hujh7qn> <div data-astro-cid-6hujh7qn><dt data-astro-cid-6hujh7qn>Status</dt><dd data-astro-cid-6hujh7qn>${MEMBER_STATUS[m.status]}</dd>${m.end_date && renderTemplate`<small data-astro-cid-6hujh7qn>${m.status === "expired" ? "Expired" : "Valid until"} ${formatDate(m.end_date)}</small>`}</div> <div data-astro-cid-6hujh7qn><dt data-astro-cid-6hujh7qn>Doorstep visits left</dt><dd data-astro-cid-6hujh7qn>${m.status === "active" ? `${visitsLeft} of ${m.plan.doorstep_visits}` : "—"}</dd></div> <div data-astro-cid-6hujh7qn><dt data-astro-cid-6hujh7qn>Plan</dt><dd data-astro-cid-6hujh7qn>${m.plan.name}</dd><a class="small" href="/membership" data-astro-cid-6hujh7qn>See plan benefits</a></div> </dl> </div>` : renderTemplate`<div class="empty empty--row" data-astro-cid-6hujh7qn> <span class="empty-ic" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "shield",
		"size": 26,
		"data-astro-cid-6hujh7qn": true
	})}</span> <div data-astro-cid-6hujh7qn> <h3 data-astro-cid-6hujh7qn>No membership card yet</h3> <p class="muted" data-astro-cid-6hujh7qn>Members get a year of free service labour, repair discounts, doorstep visits and ${rules.name} on their card.</p> </div> <a class="btn" href="/membership" data-astro-cid-6hujh7qn>Choose a plan</a> </div>`} </section>  <section id="help" class="panel" aria-labelledby="help-h" data-section data-astro-cid-6hujh7qn> <div class="panel-head" data-astro-cid-6hujh7qn><h2 id="help-h" data-astro-cid-6hujh7qn>Help &amp; support</h2></div> <div class="help" data-astro-cid-6hujh7qn> <a class="help-tile" href="/contact#book" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "wrench",
		"size": 20,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn><strong data-astro-cid-6hujh7qn>Book a technician</strong><small data-astro-cid-6hujh7qn>Doorstep visit or ${c.locality} workshop</small></span></a> <a class="help-tile"${addAttribute(c.whatsappUrl(m ? `Hi, I'm a member (card ${m.card_number}). I need help with` : void 0), "href")} target="_blank" rel="noopener" data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "whatsapp",
		"size": 20,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn><strong data-astro-cid-6hujh7qn>Chat on WhatsApp</strong><small data-astro-cid-6hujh7qn>Quick answers about orders</small></span></a> <a class="help-tile"${addAttribute(c.tel, "href")} data-astro-cid-6hujh7qn>${renderComponent($$result, "Icon", $$Icon, {
		"name": "phone",
		"size": 20,
		"data-astro-cid-6hujh7qn": true
	})}<span data-astro-cid-6hujh7qn><strong data-astro-cid-6hujh7qn>Call us</strong><small data-astro-cid-6hujh7qn>${c.phone}</small></span></a> </div> </section> </div> </div> </div> </section> ` })}${renderScript($$result, "C:/Programming section/virnobyte/src/pages/account/index.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Programming section/virnobyte/src/pages/account/index.astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/account/index.astro";
var $$url = "/account.html";
//#endregion
//#region \0virtual:astro:page:src/pages/account/index@_@astro
var page = () => account_exports;
//#endregion
export { page };
