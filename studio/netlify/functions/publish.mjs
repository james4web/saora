/* POST /api/publish → drafts go live, the published snapshot is written, and the site's
   Netlify build hook is called. The site build reads /api/published/<site>. */
import { store, json, siteFor, siteSettings, snapshot, publicShape } from '../lib/core.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const site = siteFor(req);
  if (!site) return json({ error: 'not-signed-in' }, 401);
  const docs = store('studios');
  const doc = await docs.get(site, { type: 'json' });
  if (!doc) return json({ error: 'no-studio' }, 404);

  for (const w of doc.works) w.draft = false;
  doc.publishId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  doc.publishedAt = new Date().toISOString();
  doc.live = snapshot(doc);
  await docs.setJSON(site, doc);
  await store('published').setJSON(site, publicShape(doc));

  let building = false;
  const { hook } = siteSettings(site);
  if (hook) {
    try {
      const r = await fetch(`${hook}?trigger_title=${encodeURIComponent('Publish from Saora Studio')}`, { method: 'POST' });
      building = r.ok;
    } catch { building = false; }
  }
  return json({ doc, publishId: doc.publishId, building });
};

export const config = { path: '/api/publish' };
