import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { A as renderTemplate, N as addAttribute, T as Fragment, V as createAstro, j as maybeRenderHead, w as renderComponent } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
import { t as renderScript } from "./script_BaVSnVKi.mjs";
import { i as get, n as all, s as run } from "./db_DzN22rq5.mjs";
import { n as inr, s as payoutSummary } from "./invoices_CTVTTAiM.mjs";
import { S as syncProducts, c as confirmSourceStock, h as removeStockRow, i as USABLE_SQL, v as setStock } from "./stock_OKH0LyET.mjs";
import { t as $$Field } from "./Field_BsBMBTcF.mjs";
import { a as generateVendorSlug, c as reviewSeller, d as setVendorPassword, l as revokePortal, m as validateVendorSlug, r as enablePortal } from "./vendor_C9adRejy.mjs";
import { t as $$Admin } from "./Admin_BoUFSm4A.mjs";
import { t as $$InventoryNav } from "./InventoryNav_DIQBbrll.mjs";
import { n as when, t as ago } from "./format_DKM6ep4K.mjs";
import { t as mailApplicationDecision } from "./marketplace-mail_m8MZ8ZYQ.mjs";
//#region src/pages/admin/inventory/sources/[id].astro
var _id__exports = /* @__PURE__ */ __exportAll({
	default: () => $$Id,
	file: () => $$file,
	url: () => $$url
});
createAstro("https://virnobyte.com");
var $$Id = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Id;
	const isNew = Astro.params.id === "new";
	const sid = isNew ? 0 : Number(Astro.params.id);
	let src = isNew ? void 0 : get("SELECT * FROM inv_sources WHERE id = ?", sid);
	if (!isNew && !src) return Astro.redirect("/admin/inventory/sources");
	const admin = Astro.locals.user;
	const actor = `Admin: ${admin.name || admin.email}`;
	const origin = String(process.env.PUBLIC_SITE_URL || Astro.site || "https://virnobyte.com").replace(/\/+$/, "");
	const listedProductIds = () => all("SELECT product_id FROM inv_stock WHERE source_id = ?", sid).map((r) => r.product_id);
	let flash = Astro.url.searchParams.get("created") ? "Vendor added with permanent Seller Hub link below — copy or send it to them on WhatsApp." : "";
	let error = "";
	if (Astro.request.method === "POST") {
		const f = await Astro.request.formData();
		const str = (k) => String(f.get(k) ?? "").trim();
		const int = (k, def) => {
			const v = Math.trunc(Number(str(k)));
			return Number.isFinite(v) && str(k) !== "" ? v : def;
		};
		try {
			switch (str("_action")) {
				case "details": {
					const own = src?.kind === "own";
					const name = str("name");
					const email = str("email").toLowerCase();
					const method = own ? "manual" : str("update_method") === "manual" ? "manual" : "portal";
					if (name.length < 2) throw new Error("Enter the vendor name.");
					if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Check the email address.");
					const rawSlug = str("slug");
					const slug = own ? "" : rawSlug ? validateVendorSlug(rawSlug, sid) : src?.slug || generateVendorSlug(name, sid);
					const vals = [
						name,
						str("alias"),
						slug,
						str("contact_name"),
						str("phone"),
						email,
						str("city"),
						own ? 0 : Math.max(1, int("priority", 10)),
						own ? 1 : f.get("active") === "on" ? 1 : 0,
						method,
						own ? 0 : Math.max(0, int("stale_hours", 24)),
						str("notes")
					];
					const cols = "name, alias, slug, contact_name, phone, email, city, priority, active, update_method, stale_hours, notes";
					const portalPw = str("portal_password");
					if (isNew) {
						const res = run(`INSERT INTO inv_sources (kind, ${cols}) VALUES ('vendor', ?,?,?,?,?,?,?,?,?,?,?,?)`, ...vals);
						const newId = Number(res.lastInsertRowid);
						if (portalPw) setVendorPassword(newId, portalPw);
						return Astro.redirect(`/admin/inventory/sources/${newId}?created=1`, 303);
					}
					run(`UPDATE inv_sources SET ${cols.split(", ").map((c) => `${c} = ?`).join(", ")} WHERE id = ?`, ...vals, sid);
					if (portalPw) setVendorPassword(sid, portalPw);
					if (!own && f.get("active") === "on" && src?.status === "pending") run("UPDATE inv_sources SET status = 'approved' WHERE id = ?", sid);
					syncProducts(listedProductIds());
					flash = "Saved.";
					break;
				}
				case "approve":
				case "reject": {
					const approve = str("_action") === "approve";
					const note = str("review_note");
					if (!approve && !note) throw new Error("Add a short reason so the applicant knows what to fix.");
					reviewSeller(sid, approve, note);
					syncProducts(listedProductIds());
					mailApplicationDecision({
						name: src.name,
						email: src.email,
						slug: src.slug
					}, approve, note);
					flash = approve ? "Seller approved and switched on. They have been emailed their login link." : "Application rejected. The applicant has been emailed.";
					break;
				}
				case "kyc": {
					const up = (k) => str(k).toUpperCase().replace(/\s/g, "");
					run("UPDATE inv_sources SET legal_name = ?, gstin = ?, pan = ?, address = ?, state = ?, pincode = ?, bank_name = ?, bank_account = ?, bank_ifsc = ?, upi_id = ? WHERE id = ?", str("legal_name"), up("gstin"), up("pan"), str("address"), str("state"), str("pincode").replace(/\D/g, "").slice(0, 6), str("bank_name"), str("bank_account").replace(/\s/g, ""), up("bank_ifsc"), str("upi_id"), sid);
					flash = "Business, tax and payout details saved.";
					break;
				}
				case "set_password": {
					const pw = str("portal_password");
					setVendorPassword(sid, pw);
					flash = "Seller Hub login password updated.";
					break;
				}
				case "portal_enable":
					enablePortal(sid);
					flash = "Seller Hub access enabled for the permanent link.";
					break;
				case "portal_revoke":
					revokePortal(sid);
					flash = "Seller Hub access paused. The vendor cannot sign in until re-enabled.";
					break;
				case "save_stock": {
					const current = all("SELECT product_id, qty, sku, price FROM inv_stock WHERE source_id = ?", sid);
					let priced = 0;
					for (const c of current) {
						if (!f.has(`price_${c.product_id}`)) continue;
						const raw = str(`price_${c.product_id}`).replace(/[,\s₹]/g, "");
						const price = raw === "" ? null : Math.max(0, Math.round(Number(raw) || 0));
						if (price !== c.price) {
							run("UPDATE inv_stock SET price = ? WHERE source_id = ? AND product_id = ?", price, sid, c.product_id);
							priced++;
						}
					}
					const changed = current.map((c) => {
						const raw = f.get(`qty_${c.product_id}`);
						if (raw == null) return null;
						const qty = Math.max(0, Math.trunc(Number(String(raw).replace(/[,\s]/g, "")) || 0));
						const sku = str(`sku_${c.product_id}`);
						return qty !== c.qty || sku !== c.sku ? {
							productId: c.product_id,
							qty,
							sku
						} : null;
					}).filter((x) => !!x);
					if (changed.length) setStock(sid, changed, "SET", actor, str("note"));
					else confirmSourceStock(sid);
					flash = changed.length || priced ? `${changed.length + priced} change${changed.length + priced === 1 ? "" : "s"} saved.` : "Nothing changed — stock marked as checked.";
					break;
				}
				case "confirm":
					confirmSourceStock(sid);
					flash = "Stock confirmed as current.";
					break;
				case "add_product": {
					const pid = Number(str("product_id"));
					if (!pid) throw new Error("Choose a product.");
					setStock(sid, [{
						productId: pid,
						qty: int("qty", 0),
						sku: str("sku")
					}], "SET", actor, "Added to source");
					flash = "Product added.";
					break;
				}
				case "remove":
					removeStockRow(sid, Number(str("product_id")), actor);
					flash = "Product removed from this vendor.";
					break;
				case "delete": {
					if (src?.kind === "own") throw new Error("Your own stock cannot be deleted.");
					if (get("SELECT 1 FROM inv_allocations WHERE source_id = ? LIMIT 1", sid)) throw new Error("This vendor has order history. Switch it off instead, so past orders keep their records.");
					const ids = listedProductIds();
					run("DELETE FROM inv_sources WHERE id = ?", sid);
					syncProducts(ids);
					return Astro.redirect("/admin/inventory/sources?deleted=1", 303);
				}
			}
		} catch (e) {
			error = e.message;
		}
		if (!isNew) src = get("SELECT * FROM inv_sources WHERE id = ?", sid);
	}
	const s = src ?? {
		kind: "vendor",
		slug: "",
		name: "",
		contact_name: "",
		phone: "",
		email: "",
		city: "",
		priority: 10,
		active: 1,
		update_method: "portal",
		stale_hours: 48,
		portal_token_hash: "",
		password_hash: "",
		notes: ""
	};
	const own = s.kind === "own";
	const portalRevoked = s.portal_token_hash === "REVOKED";
	const hasPassword = Boolean(s.password_hash);
	const portalLink = !isNew && !own && s.slug && s.active && !portalRevoked ? `${origin}/${s.slug}` : "";
	const usable = !isNew && !!get(`SELECT 1 FROM inv_sources s WHERE s.id = ? AND ${USABLE_SQL}`, sid);
	const stock = isNew ? [] : all(`SELECT st.*, p.name, p.slug, p.published, COALESCE(ip.tracked, 0) AS tracked,
         (SELECT COALESCE(SUM(a.qty), 0) FROM inv_allocations a WHERE a.source_id = st.source_id AND a.product_id = st.product_id
            AND (a.status IN ('ASSIGNED','ACCEPTED') OR (a.status = 'HELD' AND a.expires_at > datetime('now')))) AS reserved
       FROM inv_stock st JOIN products p ON p.id = st.product_id LEFT JOIN inv_products ip ON ip.product_id = st.product_id
       WHERE st.source_id = ? ORDER BY p.name`, sid);
	const listed = new Set(stock.map((r) => r.product_id));
	const addable = isNew ? [] : all("SELECT id, name FROM products ORDER BY name").filter((p) => !listed.has(p.id));
	const openLines = isNew ? 0 : get("SELECT COUNT(*) AS n FROM inv_allocations WHERE source_id = ? AND status IN ('ASSIGNED','ACCEPTED')", sid).n;
	const title = isNew ? "Add vendor" : s.name;
	const appStatus = own || isNew ? "approved" : s.status || "approved";
	const payouts = !isNew && !own ? payoutSummary(sid) : null;
	const pendingListings = !isNew && !own ? get("SELECT COUNT(*) AS n FROM inv_listing_requests WHERE source_id = ? AND status = 'PENDING'", sid).n : 0;
	const invite = portalLink ? `Hello ${s.contact_name || s.name}, this is Virnobyte. Sign in to your Seller Hub portal here:\n${portalLink}\n\nLogin ID: ${s.email || s.slug}\nUse the password shared with you by Virnobyte.` : "";
	const digits = String(s.phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
	const waPhone = digits.length === 10 ? `91${digits}` : digits.length >= 11 ? digits : "";
	const waUrl = invite && waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent(invite)}` : "";
	const mailUrl = invite && s.email ? `mailto:${s.email}?subject=${encodeURIComponent("Your Virnobyte Seller Hub link")}&body=${encodeURIComponent(invite)}` : "";
	return renderTemplate`${renderComponent($$result, "Admin", $$Admin, {
		"title": title,
		"active": "vendors"
	}, { "default": ($$result) => renderTemplate` ${maybeRenderHead($$result)}<div class="inv"> <div class="page-head"> <div> <a href="/admin/inventory/sources" class="back-btn">Vendors</a> <h1>${title}</h1> ${!isNew && renderTemplate`<p> ${own ? "Your own stock — always used first." : !s.active ? "Switched off — nothing is sold from this vendor." : !stock.length ? "New vendor — no products yet. Send them their Seller Hub link so they can add what they sell." : usable ? `Stock confirmed ${ago(s.stock_updated_at)} — being sold.` : `Stock last confirmed ${ago(s.stock_updated_at)} — out of date, so it is not being sold until they confirm.`} ${openLines > 0 && renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` · <a${addAttribute(`/admin/inventory/fulfilment?source=${sid}`, "href")}>${openLines} item${openLines === 1 ? "" : "s"} waiting to ship</a>` })}`} </p>`} </div> </div> ${renderComponent($$result, "InventoryNav", $$InventoryNav, { "active": "sources" })} ${flash && renderTemplate`<p class="alert alert--ok" role="status" style="margin-bottom:14px">${flash}</p>`} ${error && renderTemplate`<p class="alert alert--error" role="alert" style="margin-bottom:14px">${error}</p>`} ${appStatus !== "approved" && renderTemplate`<section class="panel"${addAttribute(appStatus === "pending" ? "border-color:#fcd34d;background:#fffbeb" : "border-color:#fca5a5;background:#fef2f2", "style")}> <h2 style="margin-bottom:6px">${appStatus === "pending" ? "Seller application — waiting for your review" : "Application rejected"}</h2> <p class="small" style="margin-bottom:10px">
Applied ${when(s.applied_at)} · ${s.legal_name || s.name} · ${s.gstin ? `GSTIN ${s.gstin}` : `PAN ${s.pan || "—"}`} · ${[
		s.address,
		s.city,
		s.state,
		s.pincode
	].filter(Boolean).join(", ")} ${s.review_note && renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate`<br>Note: ${s.review_note}` })}`} </p> <p class="small muted" style="margin-bottom:12px">Check the GSTIN/PAN on the GST portal and call the contact before approving. Approving switches the seller on and emails their login link.</p> <form method="post" class="inline-form"> <div class="field"> <label for="rv-note">Note to the applicant (required to reject)</label> <input id="rv-note" name="review_note" placeholder="e.g. GSTIN does not match the business name"> </div> <button class="btn" type="submit" name="_action" value="approve">Approve seller</button> <button class="btn btn--ghost" type="submit" name="_action" value="reject">Reject</button> </form> </section>`} ${!isNew && !own && (pendingListings > 0 || payouts && payouts.count > 0) && renderTemplate`<p class="small" style="margin:0 0 14px"> ${pendingListings > 0 && renderTemplate`<a href="/admin/inventory/listings">${pendingListings} new product listing${pendingListings === 1 ? "" : "s"} to review</a>`} ${pendingListings > 0 && payouts?.count ? " · " : ""} ${payouts?.count ? renderTemplate`<a${addAttribute(`/admin/inventory/invoices?source=${sid}`, "href")}>${payouts.count} supply invoice${payouts.count === 1 ? "" : "s"} · ${inr(payouts.unpaid)} unpaid</a>` : null} </p>`} ${portalLink && renderTemplate`<section class="panel" style="border-color:#9fd8bf"> <h2 style="margin-bottom:8px">${s.name}'s Permanent Seller Hub Link</h2> <p class="small muted" style="margin-bottom:12px">Anyone with this permanent link can access ${s.name}'s Seller Hub (orders to ship &amp; stock updates), so share it only with them.</p> <div class="btn-row" style="margin-bottom:12px"> ${waUrl && renderTemplate`<a class="btn"${addAttribute(waUrl, "href")} target="_blank" rel="noopener">Send on WhatsApp</a>`} ${mailUrl && renderTemplate`<a class="btn btn--ghost"${addAttribute(mailUrl, "href")}>Send by email</a>`} </div> <div class="link-box"> <input id="portal-link" readonly${addAttribute(portalLink, "value")} aria-label="Permanent Seller Hub link"> <button class="btn btn--sm btn--ghost" type="button" data-copy="portal-link">Copy link</button> </div> ${!waUrl && renderTemplate`<p class="small muted" style="margin-top:8px">Add the vendor's phone number below to send it on WhatsApp in one click.</p>`} </section>`} <div${addAttribute([!isNew && "split-2"], "class:list")}> <section class="panel"> <h2 style="margin-bottom:12px">${isNew ? "Vendor details" : "Details"}</h2> <form method="post"> <input type="hidden" name="_action" value="details"> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": own ? "Name" : "Vendor / business name (internal)",
		"name": "name",
		"required": true,
		"value": s.name
	})} ${!own && renderTemplate`${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Public alias / Vendor code",
		"name": "alias",
		"value": s.alias,
		"placeholder": "e.g. VND-002",
		"hint": "Displayed to customers on the Products page as Vendor code. Defaults to VND-00ID if blank (never shows vendor name or login slug)."
	})}`} ${!own && renderTemplate`${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Permanent Seller Hub URL slug",
		"name": "slug",
		"value": s.slug,
		"placeholder": "e.g. examplevendor01",
		"hint": `Permanent login URL: ${origin}/${s.slug || "examplevendor01"} (auto-created if blank)`
	})}`} ${isNew && renderTemplate`${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Seller Hub password (min 6 chars)",
		"name": "portal_password",
		"type": "password",
		"placeholder": "Set vendor login password"
	})}`} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Contact person",
		"name": "contact_name",
		"value": s.contact_name
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Phone / WhatsApp",
		"name": "phone",
		"type": "tel",
		"value": s.phone
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Email (order emails go here)",
		"name": "email",
		"type": "email",
		"value": s.email,
		"hint": own ? "Leave blank to use the business email." : "Without an email, order emails come to you instead."
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "City",
		"name": "city",
		"value": s.city
	})} ${!own && renderTemplate`${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Priority (1 = used first)",
		"name": "priority",
		"type": "number",
		"min": 1,
		"step": 1,
		"value": s.priority
	})}`} ${!own && renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result) => renderTemplate` ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "How this vendor updates stock",
		"name": "update_method",
		"type": "select",
		"value": s.update_method,
		"options": [{
			value: "portal",
			label: "Vendor manages it in their Seller Hub"
		}, {
			value: "manual",
			label: "I update it here"
		}]
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Stop selling their stock if not confirmed for (hours)",
		"name": "stale_hours",
		"type": "number",
		"min": 0,
		"step": 1,
		"value": s.stale_hours,
		"hint": "0 = never goes out of date. 24–48 is safe for most vendors."
	})} <label class="switch"><input type="checkbox" name="active"${addAttribute(!!s.active, "checked")}> Active (sell this vendor's stock)</label> ` })}`} ${renderComponent($$result, "Field", $$Field, {
		"label": "Internal notes",
		"name": "notes",
		"type": "textarea",
		"rows": 2,
		"value": s.notes
	})} </div> <button class="btn" type="submit" style="margin-top:14px">${isNew ? "Add vendor" : "Save details"}</button> </form> </section> ${!isNew && renderTemplate`<div> ${!own && renderTemplate`<section class="panel"> <h2 style="margin-bottom:8px">Seller Hub access</h2> <p class="small muted" style="margin-bottom:12px">
The vendor's own dashboard: orders to ship (no prices), their inventory with + / − stock controls, and packing slips. Requires their Vendor ID (${s.email || s.slug || "slug"}) and password.
${portalRevoked ? " Access is currently paused." : !hasPassword ? " No password set yet — set one below." : ` Login active · last used ${ago(s.portal_last_seen)}.`} </p> <form method="post" class="inline-form" style="margin-bottom:14px"> <input type="hidden" name="_action" value="set_password"> <div class="field"> <label for="vendor-pw">${hasPassword ? "Reset Seller Hub password" : "Set Seller Hub password"}</label> <input id="vendor-pw" name="portal_password" type="password"${addAttribute(6, "minlength")} required placeholder="Min 6 characters"> </div> <button class="btn btn--sm" type="submit">${hasPassword ? "Update password" : "Set password"}</button> </form> <div class="btn-row"> ${portalRevoked ? renderTemplate`<form method="post"> <input type="hidden" name="_action" value="portal_enable"> <button class="btn btn--sm" type="submit">Re-enable Seller Hub link</button> </form>` : s.slug ? renderTemplate`<form method="post" data-confirm="Pause Seller Hub access for this vendor?"> <input type="hidden" name="_action" value="portal_revoke"> <button class="btn btn--sm btn--ghost" type="submit">Pause / Remove access</button> </form>` : null} </div> </section>`} ${!own && renderTemplate`<section class="panel"> <h2 style="margin-bottom:8px">Business, tax &amp; payout</h2> <form method="post"> <input type="hidden" name="_action" value="kyc"> <div class="form-grid"> ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Legal name",
		"name": "legal_name",
		"value": s.legal_name
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "GSTIN",
		"name": "gstin",
		"value": s.gstin
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "PAN",
		"name": "pan",
		"value": s.pan
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "State (for CGST/SGST vs IGST)",
		"name": "state",
		"value": s.state
	})} ${renderComponent($$result, "Field", $$Field, {
		"label": "Pickup address",
		"name": "address",
		"value": s.address
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Pincode",
		"name": "pincode",
		"value": s.pincode
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Bank / account holder",
		"name": "bank_name",
		"value": s.bank_name
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "Account number",
		"name": "bank_account",
		"value": s.bank_account
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "IFSC",
		"name": "bank_ifsc",
		"value": s.bank_ifsc
	})} ${renderComponent($$result, "Field", $$Field, {
		"class": "half",
		"label": "UPI ID",
		"name": "upi_id",
		"value": s.upi_id
	})} </div> <button class="btn btn--sm" type="submit" style="margin-top:12px">Save</button> </form> </section>`} </div>`} </div> ${!isNew && renderTemplate`<section class="panel"> <div class="panel-head"> <h2>Products &amp; stock at ${s.name}</h2> <form method="post"> <input type="hidden" name="_action" value="confirm"> <button class="btn btn--sm btn--ghost" type="submit" title="The vendor confirmed every number is still right">Mark stock as checked</button> </form> </div> ${stock.length ? renderTemplate`<form method="post"> <input type="hidden" name="_action" value="save_stock"> <div class="table-wrap"> <table class="tbl"> <thead> <tr> <th scope="col">Product</th> <th scope="col">Vendor SKU / code</th> <th scope="col" class="num" title="Vendor's price per unit, GST-inclusive — used on their supply invoices">Supply price ₹</th> <th scope="col" class="num">On hand</th> <th scope="col" class="num">Reserved</th> <th scope="col">Updated</th> <th scope="col"><span class="sr-only">Remove</span></th> </tr> </thead> <tbody> ${stock.map((r) => renderTemplate`<tr> <td> <a class="row-link"${addAttribute(`/admin/inventory/products/${r.product_id}`, "href")}>${r.name}</a> <div class="small muted">${r.slug}${!r.tracked && " · not tracked"}${!r.published && " · hidden"}</div> </td> <td><input class="sku-in"${addAttribute(`sku_${r.product_id}`, "name")}${addAttribute(r.sku, "value")}${addAttribute(`SKU for ${r.name}`, "aria-label")}></td> <td class="num"><input class="qty-in" type="number" min="0" step="1"${addAttribute(`price_${r.product_id}`, "name")}${addAttribute(r.price ?? "", "value")} placeholder="—"${addAttribute(`Supply price for ${r.name}`, "aria-label")}></td> <td class="num"><input class="qty-in" type="number" min="0" step="1"${addAttribute(`qty_${r.product_id}`, "name")}${addAttribute(r.qty, "value")}${addAttribute(`Units of ${r.name}`, "aria-label")}></td> <td class="num">${r.reserved || ""}</td> <td class="small">${when(r.updated_at)}</td> <td><button class="btn btn--sm btn--ghost" type="submit"${addAttribute(`rm-${r.product_id}`, "form")}>Remove</button></td> </tr>`)} </tbody> </table> </div> <div class="inline-form" style="margin-top:12px"> <div class="field"> <label for="note">Note for the stock log (optional)</label> <input id="note" name="note" placeholder="e.g. Vendor confirmed on call"> </div> <button class="btn" type="submit">Save stock</button> </div> </form>` : renderTemplate`<p class="muted">No products yet. Add them below, or the vendor can add them in their Seller Hub.</p>`} ${stock.map((r) => renderTemplate`<form method="post"${addAttribute(`rm-${r.product_id}`, "id")}${addAttribute(`Remove ${r.name} from ${s.name}?`, "data-confirm")} hidden> <input type="hidden" name="_action" value="remove"> <input type="hidden" name="product_id"${addAttribute(r.product_id, "value")}> </form>`)} ${addable.length > 0 && renderTemplate`<form method="post" class="inline-form" style="margin-top:18px;padding-top:16px;border-top:1px solid var(--line)"> <input type="hidden" name="_action" value="add_product"> <div class="field"> <label for="ap">Add product</label> <select id="ap" name="product_id" required> <option value="">Choose…</option> ${addable.map((p) => renderTemplate`<option${addAttribute(p.id, "value")}>${p.name}</option>`)} </select> </div> <div class="field" style="flex:0 1 120px"> <label for="aq">Units</label> <input id="aq" name="qty" type="number" min="0" step="1" value="0"> </div> <div class="field"> <label for="as">Vendor SKU / code</label> <input id="as" name="sku"> </div> <button class="btn btn--ghost" type="submit">Add</button> </form>`} <p class="small muted" style="margin-top:12px">Adding a product here also starts tracking it, so the site follows live stock.</p> </section>`} ${!isNew && !own && renderTemplate`<form method="post"${addAttribute(`Delete ${s.name}? This cannot be undone.`, "data-confirm")} style="margin-top:8px"> <input type="hidden" name="_action" value="delete"> <button class="btn btn--danger" type="submit">Delete vendor</button> </form>`} </div> ` })}${renderScript($$result, "C:/Programming section/virnobyte/src/pages/admin/inventory/sources/[id].astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Programming section/virnobyte/src/pages/admin/inventory/sources/[id].astro", void 0);
var $$file = "C:/Programming section/virnobyte/src/pages/admin/inventory/sources/[id].astro";
var $$url = "/admin/inventory/sources/[id].html";
//#endregion
//#region \0virtual:astro:page:src/pages/admin/inventory/sources/[id]@_@astro
var page = () => _id__exports;
//#endregion
export { page };
