/* Email sign-in (magic links).
   POST /api/signin         {email}  → if it belongs to an artist, email them a one-time link (20 minutes).
                                        Always answers the same way, so it never reveals who is a client.
   POST /api/signin/verify  {token}  → swaps a valid link for a long-lived key for this device (120 days).
   Switched on by two environment variables on the saora-studio site:
     RESEND_API_KEY   from resend.com (free tier: 3,000 emails a month)
     SAORA_MAIL_FROM  a sender on a domain verified in Resend, e.g. "Saora Studio <studio@saora.co>"
   Without them, POST /api/signin answers 503 { error: 'email-off' } and the app says so plainly.
   GET /api/signin → { enabled } tells the demo whether to show its Sign in link. */
import { store, json, sha, newToken } from '../lib/core.mjs';

const LINK_MINUTES = 20, SESSION_DAYS = 120, MAX_PER_HOUR = 5;

async function siteByEmail(email) {
  const { blobs } = await store('sites').list();
  for (const b of blobs) {
    const rec = await store('sites').get(b.key, { type: 'json' });
    if (rec && rec.email && rec.email.toLowerCase() === email) return { id: b.key, ...rec };
  }
  return null;
}

const MAIL = {
  en: (first, min) => ({
    subject: 'Your Saora Studio sign-in link', lead: `Hello${first ? ' ' + first : ''},`,
    body: `Here is your link to Saora Studio. It works once, for the next ${min} minutes.`, button: 'Open my studio',
    foot: "If you didn't ask for it, you can ignore this email.",
  }),
  es: (first, min) => ({
    subject: 'Tu enlace para entrar en Saora Studio', lead: `Hola${first ? ' ' + first : ''}:`,
    body: `Aquí tienes tu enlace a Saora Studio. Funciona una vez, durante los próximos ${min} minutos.`, button: 'Abrir mi estudio',
    foot: 'Si no lo has pedido, puedes ignorar este correo.',
  }),
};

async function sendLink(to, name, link, lang) {
  const m = (MAIL[lang] || MAIL.en)(name ? name.split(' ')[0] : '', LINK_MINUTES);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.SAORA_MAIL_FROM,
      to: [to],
      subject: m.subject,
      text: `${m.lead}\n\n${m.body}\n\n${link}\n\n${m.foot}\n\nSaora`,
      html: `<p>${m.lead}</p><p>${m.body}</p><p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#1d1c19;color:#f5f5f5;text-decoration:none;border-radius:2px">${m.button}</a></p><p style="color:#6e685d">${m.foot}</p>`,
    }),
  });
  return r.ok;
}

export default async (req) => {
  if (req.method === 'GET') return json({ enabled: !!(process.env.RESEND_API_KEY && process.env.SAORA_MAIL_FROM) });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const path = new URL(req.url).pathname;
  const body = await req.json().catch(() => ({}));

  if (path.endsWith('/verify')) {
    const token = String(body.token || '');
    if (!/^[A-Za-z0-9_-]{20,200}$/.test(token)) return json({ error: 'invalid' }, 400);
    const logins = store('logins');
    const rec = await logins.get(sha(token), { type: 'json' });
    if (!rec || Date.parse(rec.expires) < Date.now()) return json({ error: 'expired' }, 410);
    await logins.delete(sha(token)); // one use only
    const key = newToken();
    await store('keys').setJSON(sha(key), {
      site: rec.site, kind: 'session', created: new Date().toISOString(),
      expires: new Date(Date.now() + SESSION_DAYS * 864e5).toISOString(),
    });
    return json({ ok: true, key });
  }

  if (!process.env.RESEND_API_KEY || !process.env.SAORA_MAIL_FROM) return json({ error: 'email-off' }, 503);
  const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'email' }, 400);

  // Gentle limit: a handful of links an hour per address.
  const limits = store('logins');
  const lk = `rate/${sha(email)}`;
  const recent = ((await limits.get(lk, { type: 'json' })) || []).filter((t) => Date.now() - t < 36e5);
  if (recent.length >= MAX_PER_HOUR) return json({ ok: true }); // same answer; nothing sent
  await limits.setJSON(lk, [...recent, Date.now()]);

  const site = await siteByEmail(email);
  if (site) {
    const token = newToken();
    await limits.setJSON(sha(token), { site: site.id, expires: new Date(Date.now() + LINK_MINUTES * 6e4).toISOString() });
    const origin = new URL(req.url).origin;
    const doc = await store('studios').get(site.id, { type: 'json' });
    await sendLink(email, site.name, `${origin}/?signin=${token}`, doc?.uiLang || body.lang);
  }
  return json({ ok: true });
};

export const config = { path: ['/api/signin', '/api/signin/verify'] };
