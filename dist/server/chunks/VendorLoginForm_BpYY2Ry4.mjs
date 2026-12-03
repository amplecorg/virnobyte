import { A as renderTemplate, N as addAttribute, V as createAstro, j as maybeRenderHead } from "./sequence_BTIhAKFo.mjs";
import { t as createComponent } from "./compiler_B6nf2Usq.mjs";
//#region src/components/vendor/VendorLoginForm.astro
createAstro("https://virnobyte.com");
var $$VendorLoginForm = createComponent(($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$VendorLoginForm;
	const { vendorName, vendorSlug, defaultIdentifier = "", hasPassword = true, error = "" } = Astro.props;
	return renderTemplate`${maybeRenderHead($$result)}<section class="sh-card sh-signin" style="max-width:440px;margin:32px auto;padding:28px"> <div style="margin-bottom:18px"> <span style="display:inline-block;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#0284c7;background:#e0f2fe;padding:3px 9px;border-radius:999px;margin-bottom:10px">
Vendor Portal Login
</span> <h1 style="font-size:1.35rem;margin:0 0 6px">${vendorName ? `Sign in · ${vendorName}` : "Seller Hub Sign In"}</h1> <p class="small muted" style="margin:0">
Enter your vendor credentials to manage stock, confirm inventory, and ship orders.
</p> </div> ${error && renderTemplate`<p class="alert alert--error" role="alert" style="margin-bottom:14px">${error}</p>`} ${!hasPassword && vendorSlug && renderTemplate`<p class="alert" style="margin-bottom:14px;background:#fffbeb;border-color:#fde68a;color:#92400e">
Password has not been set for <strong>${vendorName}</strong> yet. Please ask Virnobyte admin to set a Seller Hub password in Admin → Vendors.
</p>`} <form method="post" style="display:grid;gap:14px"> <div> <label for="v-id" style="display:block;font-size:13px;font-weight:600;margin-bottom:5px">
Vendor ID or Email
</label> <input id="v-id" name="identifier" type="text" required autocomplete="username"${addAttribute(defaultIdentifier, "value")}${addAttribute(vendorSlug ? `${vendorSlug} or vendor@email.com` : "e.g. examplevendor01 or email", "placeholder")} style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;box-sizing:border-box"> </div> <div> <label for="v-pw" style="display:block;font-size:13px;font-weight:600;margin-bottom:5px">
Password
</label> <input id="v-pw" name="password" type="password" required autocomplete="current-password" placeholder="Enter your Seller Hub password" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;box-sizing:border-box"> </div> <button class="btn btn--block" type="submit" style="margin-top:4px">
Sign in to Seller Hub →
</button> </form> <p class="small muted" style="margin-top:16px;text-align:center">
Forgot your password? Contact Virnobyte support to reset your vendor credentials.
</p> <p class="small" style="margin-top:8px;text-align:center;border-top:1px solid #e2e8f0;padding-top:14px">
New to Virnobyte? <a href="/vendor/register"><b>Become a seller →</b></a> </p> </section>`;
}, "C:/Programming section/virnobyte/src/components/vendor/VendorLoginForm.astro", void 0);
//#endregion
export { $$VendorLoginForm as t };
