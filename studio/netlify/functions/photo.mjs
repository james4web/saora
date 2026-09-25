/* POST /api/photo              → store an uploaded photo (signed in), returns { url }
   GET  /api/photo/<site>/<file> → serve it (public: these photos end up on the artist's site anyway) */
import { randomUUID } from 'node:crypto';
import { store, json, siteFor } from '../lib/core.mjs';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX = 5 * 1024 * 1024;

function looksLike(buf, type) {
  const b = new Uint8Array(buf.slice(0, 12));
  if (type === 'image/jpeg') return b[0] === 0xff && b[1] === 0xd8;
  if (type === 'image/png') return b[0] === 0x89 && b[1] === 0x50;
  if (type === 'image/webp') return String.fromCharCode(...b.slice(8, 12)) === 'WEBP';
  return false;
}

export default async (req) => {
  const photos = store('photos');

  if (req.method === 'GET') {
    const key = new URL(req.url).pathname.replace(/^\/api\/photo\//, '');
    if (!/^[a-z0-9-]+\/[a-z0-9-]+\.(jpg|png|webp)$/.test(key)) return new Response('Not found', { status: 404 });
    const hit = await photos.getWithMetadata(key, { type: 'arrayBuffer' });
    if (!hit) return new Response('Not found', { status: 404 });
    return new Response(hit.data, {
      headers: { 'content-type': hit.metadata?.type || 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' },
    });
  }

  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const site = await siteFor(req);
  if (!site) return json({ error: 'not-signed-in' }, 401);
  const type = (req.headers.get('content-type') || '').split(';')[0].trim();
  const ext = TYPES[type];
  if (!ext) return json({ error: 'photos must be JPEG, PNG or WebP' }, 415);
  const buf = await req.arrayBuffer();
  if (!buf.byteLength) return json({ error: 'empty' }, 400);
  if (buf.byteLength > MAX) return json({ error: 'too-large' }, 413);
  if (!looksLike(buf, type)) return json({ error: 'not-an-image' }, 415);
  const key = `${site}/${randomUUID().replace(/-/g, '').slice(0, 16)}.${ext}`;
  await photos.set(key, buf, { metadata: { type } });
  return json({ url: `/api/photo/${key}` });
};

export const config = { path: ['/api/photo', '/api/photo/*'] };
