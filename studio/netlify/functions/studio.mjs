/* GET  /api/studio  → the artist's studio (draft + what's live)
   PUT  /api/studio  → save works + appearance + about (the artist's words). Everything else is Saora-owned and kept as stored.
                       The very first PUT for a site may send { init: {...} } to create it (seeding). */
import { store, json, siteFor, siteSettings, cleanWorks, cleanAppearance, cleanAbout } from '../lib/core.mjs';

export default async (req) => {
  const site = siteFor(req);
  if (!site) return json({ error: 'not-signed-in' }, 401);
  const docs = store('studios');
  const doc = await docs.get(site, { type: 'json' });

  if (req.method === 'GET') return doc ? json(doc) : json({ error: 'no-studio' }, 404);
  if (req.method !== 'PUT') return json({ error: 'method' }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'bad-json' }, 400); }

  try {
    if (!doc) {
      const init = body?.init;
      if (!init) return json({ error: 'no-studio' }, 404);
      const fresh = {
        site,
        artist: String(init.artist || '').slice(0, 80),
        artistFull: String(init.artistFull || '').slice(0, 120),
        location: String(init.location || '').slice(0, 120),
        statement: String(init.statement || '').slice(0, 600),
        bio: String(init.bio || '').slice(0, 3000),
        siteUrl: siteSettings(site).url || String(init.siteUrl || ''),
        custom: init.custom || null,
        seriesMeta: Array.isArray(init.seriesMeta) ? init.seriesMeta.slice(0, 50) : [],
      };
      fresh.works = cleanWorks(init.works, site);
      fresh.appearance = cleanAppearance(init.appearance, fresh);
      fresh.live = { works: {}, order: [], appearance: { ...fresh.appearance } };
      fresh.updatedAt = new Date().toISOString();
      await docs.setJSON(site, fresh);
      return json({ ok: true, created: true });
    }
    doc.works = cleanWorks(body.works, site);
    doc.appearance = cleanAppearance(body.appearance, doc);
    if (body.about) Object.assign(doc, cleanAbout(body.about, doc));
  } catch (e) {
    return json({ error: e.message }, 400);
  }
  doc.updatedAt = new Date().toISOString();
  await docs.setJSON(site, doc);
  return json({ ok: true, updatedAt: doc.updatedAt });
};

export const config = { path: '/api/studio' };
