/* Saora's own admin API (admin key only; used by tools/*.mjs, never by the artist app).
   GET  /api/admin/sites                  → every artist record, with how many sign-in keys each has
   PUT  /api/admin/site   {id, name, url, hook, email, lang, currency}  → create or update an artist record (lang = the site's language, currency = what works are priced in)
   POST /api/admin/key    {site, label}   → a new private sign-in link key (shown once, only its hash is kept)
   POST /api/admin/revoke {site}          → switch off every link and session for that artist
   GET  /api/admin/history?site=<id>      → published versions and hourly backups kept for that artist
   POST /api/admin/restore {site, from}   → put a kept version back as the working studio (from = a key from history) */
import { store, json, isAdmin, sha, newToken, SITE_ID } from '../lib/core.mjs';

const str = (v, n) => String(v ?? '').trim().slice(0, n);

async function keysFor(site) {
  const out = [];
  const { blobs } = await store('keys').list();
  for (const b of blobs) {
    const rec = await store('keys').get(b.key, { type: 'json' });
    if (rec && rec.site === site) out.push({ hash: b.key, ...rec });
  }
  return out;
}

export default async (req) => {
  if (!isAdmin(req)) return json({ error: 'not-admin' }, 401);
  const url = new URL(req.url);
  const action = url.pathname.replace(/^\/api\/admin\/?/, '');
  const body = req.method === 'GET' ? {} : await req.json().catch(() => ({}));

  if (action === 'sites' && req.method === 'GET') {
    const { blobs } = await store('sites').list();
    const sites = [];
    for (const b of blobs) sites.push({ id: b.key, ...(await store('sites').get(b.key, { type: 'json' })), keys: (await keysFor(b.key)).length });
    return json({ sites });
  }

  if (action === 'site' && req.method === 'PUT') {
    const id = str(body.id, 60);
    if (!SITE_ID.test(id)) return json({ error: 'id must be lowercase letters, numbers and dashes' }, 400);
    const prev = (await store('sites').get(id, { type: 'json' })) || {};
    const email = str(body.email ?? prev.email, 200).toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'email looks wrong' }, 400);
    const rec = {
      name: str(body.name ?? prev.name, 120),
      url: str(body.url ?? prev.url, 300),
      hook: str(body.hook ?? prev.hook, 300),
      email,
      lang: (body.lang ?? prev.lang) === 'es' ? 'es' : 'en', // the site's language
      currency: ['EUR', 'GBP', 'USD'].includes(body.currency ?? prev.currency) ? (body.currency ?? prev.currency) : 'EUR',
      updatedAt: new Date().toISOString(),
    };
    await store('sites').setJSON(id, rec);
    return json({ ok: true, id, ...rec });
  }

  if (action === 'key' && req.method === 'POST') {
    const site = str(body.site, 60);
    if (!SITE_ID.test(site) || !(await store('sites').get(site))) return json({ error: 'unknown site' }, 404);
    const key = newToken();
    await store('keys').setJSON(sha(key), { site, kind: 'link', label: str(body.label, 80), created: new Date().toISOString() });
    return json({ ok: true, site, key });
  }

  if (action === 'revoke' && req.method === 'POST') {
    const site = str(body.site, 60);
    const ks = await keysFor(site);
    for (const k of ks) await store('keys').delete(k.hash);
    return json({ ok: true, revoked: ks.length });
  }

  if (action === 'history' && req.method === 'GET') {
    const site = url.searchParams.get('site') || '';
    if (!SITE_ID.test(site)) return json({ error: 'site?' }, 400);
    const published = (await store('history').list({ prefix: `${site}/` })).blobs.map((b) => b.key);
    const backups = (await store('backups').list({ prefix: `${site}/` })).blobs.map((b) => b.key);
    return json({ published, backups });
  }

  if (action === 'restore' && req.method === 'POST') {
    const site = str(body.site, 60), from = str(body.from, 200);
    if (!SITE_ID.test(site) || !from.startsWith(`${site}/`)) return json({ error: 'site/from?' }, 400);
    const docs = store('studios');
    const cur = await docs.get(site, { type: 'json' });
    const old = await store('backups').get(from, { type: 'json' });
    if (!old) return json({ error: 'no such backup (published versions restore through their works list by hand)' }, 404);
    if (cur) await store('backups').setJSON(`${site}/${new Date().toISOString()}-before-restore`, cur);
    old.rev = ((cur && cur.rev) || 1) + 1;
    await docs.setJSON(site, old);
    return json({ ok: true, restored: from });
  }

  return json({ error: 'unknown action' }, 404);
};

export const config = { path: '/api/admin/*' };
