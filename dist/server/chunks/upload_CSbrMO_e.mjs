import { t as __exportAll } from "./rolldown-runtime_8H4AJuhK.mjs";
import { v as vendorFromCookies } from "./vendor_B1PRzamD.mjs";
import { c as saveVideoUpload, s as saveUpload } from "./forms_Cv_PjYv9.mjs";
//#region src/pages/vendor/api/upload.ts
var upload_exports = /* @__PURE__ */ __exportAll({ POST: () => POST });
var VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;
var POST = async ({ request, cookies }) => {
	const vendor = vendorFromCookies(cookies);
	if (!vendor) return new Response(JSON.stringify({
		ok: false,
		error: "Unauthorized"
	}), {
		status: 401,
		headers: { "Content-Type": "application/json" }
	});
	try {
		const formData = await request.formData();
		const kind = String(formData.get("kind") || "image");
		const hint = String(formData.get("hint") || formData.get("name") || `vendor-${vendor.id}`);
		if (kind === "video") {
			const vid = formData.get("video");
			if (!(vid instanceof File) || vid.size === 0) return new Response(JSON.stringify({
				ok: false,
				error: "No video selected"
			}), {
				status: 400,
				headers: { "Content-Type": "application/json" }
			});
			const url = await saveVideoUpload(vid, hint);
			return new Response(JSON.stringify({
				ok: true,
				url
			}), {
				status: 200,
				headers: { "Content-Type": "application/json" }
			});
		}
		const files = [];
		for (const key of [
			"files",
			"file",
			"images__upload",
			"photos"
		]) for (const item of formData.getAll(key)) if (item instanceof File && item.size > 0) files.push(item);
		if (!files.length) return new Response(JSON.stringify({
			ok: false,
			error: "No files selected"
		}), {
			status: 400,
			headers: { "Content-Type": "application/json" }
		});
		const urls = [];
		for (const f of files) {
			const isVid = f.type.startsWith("video/") || VIDEO_EXT.test(f.name);
			urls.push(isVid ? await saveVideoUpload(f, hint) : await saveUpload(f, hint));
		}
		return new Response(JSON.stringify({
			ok: true,
			urls
		}), {
			status: 200,
			headers: { "Content-Type": "application/json" }
		});
	} catch (err) {
		return new Response(JSON.stringify({
			ok: false,
			error: err?.message || "Upload failed"
		}), {
			status: 500,
			headers: { "Content-Type": "application/json" }
		});
	}
};
//#endregion
//#region \0virtual:astro:page:src/pages/vendor/api/upload@_@ts
var page = () => upload_exports;
//#endregion
export { page };
