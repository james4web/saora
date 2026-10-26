/* GET  /api/studio  → the artist's studio (draft + what's live), with its revision number
   PUT  /api/studio  → save works + appearance + about. Everything else is Saora-owned and kept as stored.
                       Sends the revision it was based on; if another device saved in between, the answer is
                       409 with the newer studio, so nothing is silently overwritten.
                       The very first PUT for a site may send { init: {...} } to create it (seeding). */
import { store, json, siteFor, siteSettings, cleanWorks, cleanAppearance, cleanAbout } from '../lib/core.mjs';

const HOUR = 60 * 60 * 1000;

export default async (req) => {
  const site = await siteFor(req);
  if (!site) return json({ error: 'not-signed-in' }, 401);
  const docs = store('studios');
  const doc = await docs.get(site, { type: 'json' });

  if (req.method === 'GET') {
    if (!doc) return json({ error: 'no-studio' }, 404);
    // The artist record is the source of truth for the site's address and language (Saora sets both).
    const { lang, url, currency } = await siteSettings(site);
    return json({ ...doc, rev: doc.rev || 1, siteUrl: url || doc.siteUrl || '', siteLang: lang === 'es' ? 'es' : 'en', siteCurrency: ['EUR', 'GBP', 'USD'].includes(currency) ? currency : 'EUR' });
  }
  if (req.method !== 'PUT') return json({ error: 'method' }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'bad-json' }, 400); }

  try {
    if (!doc) {
      const init = body?.init;
      if (!init) return json({ error: 'no-studio' }, 404);
      const settings = await siteSettings(site);
      const fresh = {
        site,
        artist: String(init.artist || '').slice(0, 80),
        artistFull: String(init.artistFull || '').slice(0, 120),
        location: String(init.location || '').slice(0, 120),
        siteUrl: settings.url || String(init.siteUrl || ''),
        custom: init.custom || null,
        seriesMeta: Array.isArray(init.seriesMeta) ? init.seriesMeta.slice(0, 50) : [],
      };
      Object.assign(fresh, cleanAbout(init, {}, site));
      fresh.works = cleanWorks(init.works, site);
      fresh.appearance = cleanAppearance(init.appearance, fresh);
      fresh.live = { works: {}, order: [], appearance: { ...fresh.appearance } };
      fresh.rev = 1;
      fresh.updatedAt = new Date().toISOString();
      await docs.setJSON(site, fresh);
      return json({ ok: true, created: true, rev: 1 });
    }
    const rev = doc.rev || 1;
    if (body.rev != null && Number(body.rev) !== rev) return json({ error: 'stale', doc: { ...doc, rev } }, 409);

    // A copy of the studio as it was, at most once an hour, before changing it.
    if (!doc.backedUpAt || Date.now() - Date.parse(doc.backedUpAt) > HOUR) {
      await store('backups').setJSON(`${site}/${new Date().toISOString()}`, doc);
      doc.backedUpAt = new Date().toISOString();
    }
    doc.works = cleanWorks(body.works, site);
    doc.appearance = cleanAppearance(body.appearance, doc);
    if (body.about) Object.assign(doc, cleanAbout(body.about, doc, site));
    if (body.uiLang === 'en' || body.uiLang === 'es') doc.uiLang = body.uiLang; // the artist's Studio language
    else if (body.uiLang === null) delete doc.uiLang; // back to "follow the phone"
    doc.rev = rev + 1;
  } catch (e) {
    return json({ error: e.message }, 400);
  }
  doc.updatedAt = new Date().toISOString();
  await docs.setJSON(site, doc);
  return json({ ok: true, updatedAt: doc.updatedAt, rev: doc.rev });
};

export const config = { path: '/api/studio' };
