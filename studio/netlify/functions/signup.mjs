/* POST   /api/signup             → a visitor joins an artist's mailing list (public; called from the artist's site)
                                    form fields: site, email, consent=yes, website (honeypot, must be empty)
   GET    /api/signup             → the signed-in artist's list, newest first: { list: [{ email, at }] }
   GET    /api/signup?format=csv  → the same list as a CSV file, for Mailchimp, Substack, MailerLite and the rest
   DELETE /api/signup?email=…     → remove one address (the artist acting on an unsubscribe request)
   Saora only keeps the list. It never sends email to it: the artist does, from whatever tool they use. */
import { store, json, siteFor, siteSettings, SITE_ID } from '../lib/core.mjs';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const MAX = 5000;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' };

export default async (req) => {
  const lists = store('mailing');

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

  if (req.method === 'POST') {
    let f;
    try { f = new URLSearchParams(await req.text()); } catch { return json({ error: 'bad-form' }, 400, CORS); }
    const site = String(f.get('site') || '');
    const email = String(f.get('email') || '').trim().toLowerCase();
    if (f.get('website')) return json({ ok: true }, 200, CORS); // a bot filled the hidden field: pretend it worked
    if (!SITE_ID.test(site)) return json({ error: 'bad-site' }, 400, CORS);
    if (!EMAIL.test(email)) return json({ error: 'bad-email' }, 400, CORS);
    if (f.get('consent') !== 'yes') return json({ error: 'no-consent' }, 400, CORS);
    const rec = await siteSettings(site);
    if (!rec || !rec.url) return json({ error: 'bad-site' }, 400, CORS);
    const list = (await lists.get(site, { type: 'json' })) || [];
    if (!list.some((x) => x.email === email)) {
      if (list.length >= MAX) return json({ error: 'list-full' }, 507, CORS);
      list.push({ email, at: new Date().toISOString() });
      await lists.setJSON(site, list);
    }
    return json({ ok: true }, 200, CORS);
  }

  const site = await siteFor(req);
  if (!site) return json({ error: 'not-signed-in' }, 401);
  const list = (await lists.get(site, { type: 'json' })) || [];
  const url = new URL(req.url);

  if (req.method === 'GET') {
    const sorted = list.slice().sort((a, b) => (a.at < b.at ? 1 : -1));
    if (url.searchParams.get('format') === 'csv') {
      const rows = ['email,signed_up', ...sorted.map((x) => `${x.email},${x.at.slice(0, 10)}`)];
      return new Response(rows.join('\n') + '\n', {
        headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${site}-mailing-list.csv"`, 'cache-control': 'no-store' },
      });
    }
    return json({ list: sorted });
  }

  if (req.method === 'DELETE') {
    const email = String(url.searchParams.get('email') || '').trim().toLowerCase();
    const next = list.filter((x) => x.email !== email);
    if (next.length !== list.length) await lists.setJSON(site, next);
    return json({ ok: true, removed: list.length - next.length });
  }

  return json({ error: 'method' }, 405);
};

export const config = { path: '/api/signup' };
