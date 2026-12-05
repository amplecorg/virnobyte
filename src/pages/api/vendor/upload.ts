import type { APIRoute } from 'astro';
import { saveUpload, saveVideoUpload } from '@/lib/admin/forms';
import { vendorFromCookies } from '@/lib/inventory/vendor';

const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;

export const POST: APIRoute = async ({ request, cookies }) => {
  const vendor = vendorFromCookies(cookies);
  if (!vendor) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const formData = await request.formData();
    const kind = String(formData.get('kind') || 'image');
    const hint = String(formData.get('hint') || formData.get('name') || `vendor-${vendor.id}`);

    if (kind === 'video') {
      const vid = formData.get('video');
      if (!(vid instanceof File) || vid.size === 0) {
        return new Response(JSON.stringify({ ok: false, error: 'No video selected' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const url = await saveVideoUpload(vid, hint);
      return new Response(JSON.stringify({ ok: true, url }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const files: File[] = [];
    for (const key of ['files', 'file', 'images__upload', 'photos']) {
      for (const item of formData.getAll(key)) {
        if (item instanceof File && item.size > 0) files.push(item);
      }
    }
    if (!files.length) {
      return new Response(JSON.stringify({ ok: false, error: 'No files selected' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const urls: string[] = [];
    for (const f of files) {
      const isVid = f.type.startsWith('video/') || VIDEO_EXT.test(f.name);
      urls.push(isVid ? await saveVideoUpload(f, hint) : await saveUpload(f, hint));
    }

    return new Response(JSON.stringify({ ok: true, urls }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ ok: false, error: err?.message || 'Upload failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
