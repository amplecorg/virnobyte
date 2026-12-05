import type { APIRoute } from 'astro';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { Readable } from 'node:stream';
import { UPLOAD_DIR } from '@/lib/db';

const TYPES: Record<string, string> = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  avif: 'image/avif',
  pdf: 'application/pdf',
  txt: 'text/plain; charset=utf-8',
  md: 'text/markdown; charset=utf-8',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  m4v: 'video/x-m4v',
};

export const GET: APIRoute = ({ params, request }) => {
  const root = resolve(UPLOAD_DIR);
  const file = resolve(join(root, params.path ?? ''));
  if (!file.startsWith(root + sep) || !existsSync(file)) {
    return new Response('Not found', { status: 404 });
  }
  const st = statSync(file);
  if (!st.isFile()) return new Response('Not found', { status: 404 });
  const type = TYPES[file.split('.').pop()!.toLowerCase()];
  if (!type) return new Response('Not found', { status: 404 });

  if (type.startsWith('video/')) {
    const size = st.size;
    const range = request.headers.get('range');
    if (range) {
      const m = /^bytes=(\d+)-(\d*)$/.exec(range);
      if (m) {
        const start = Number(m[1]);
        const end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
        if (start < size && start <= end) {
          const stream = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
          return new Response(stream, {
            status: 206,
            headers: {
              'Content-Type': type,
              'Content-Range': `bytes ${start}-${end}/${size}`,
              'Accept-Ranges': 'bytes',
              'Content-Length': String(end - start + 1),
              'Cache-Control': 'public, max-age=31536000, immutable',
            },
          });
        }
      }
    }
    const stream = Readable.toWeb(createReadStream(file)) as ReadableStream;
    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': type,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(size),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }

  return new Response(readFileSync(file), {
    headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
