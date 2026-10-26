/* Saora Studio back end — shared helpers for the functions in ../functions.
   Storage is Netlify Blobs (no external accounts):
     studios   <site>                → the artist's working studio (draft), JSON
     photos    <site>/<id>.<ext>     → uploaded photos (binary, metadata.type = mime)
     published <site>                → the last published snapshot the site builds from, JSON
     history   <site>/<publishId>    → every published snapshot, kept (restore = copy one back)
     backups   <site>/<iso time>     → the working studio as it was, at most one copy an hour
     sites     <site>                → { name, url, hook, email } — the artist record
     keys      <sha256 of key>       → { site, kind: 'link' | 'session', created, expires? }
     logins    <sha256 of token>     → one-time email sign-in tokens, 20 minutes
   Access: "Authorization: Bearer <key>". Only hashes are stored. Legacy env vars STUDIO_KEYS / STUDIO_SITES are
   still read as a fallback. Saora's own tools use the admin key (hash in ADMIN_KEY_HASH) plus "X-Saora-Site". */
import { getStore } from '@netlify/blobs';
import { createHash, randomBytes } from 'node:crypto';

export const PAIRS = ['white-cube', 'print-room', 'reading-room', 'catalogue'];
export const PALS = ['gesso', 'limestone', 'umber', 'porcelain'];

export const store = (name) => getStore({ name, consistency: 'strong' });

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

function env(name) {
  try { return JSON.parse(process.env[name] || '{}'); } catch { return {}; }
}

export const SITE_ID = /^[a-z0-9-]{1,60}$/;
export const sha = (v) => createHash('sha256').update(v).digest('hex');
export const newToken = () => randomBytes(32).toString('base64url');
const bearer = (req) => (req.headers.get('authorization') || '').match(/^Bearer\s+([A-Za-z0-9_-]{20,200})$/)?.[1] || null;

/** True when the request carries Saora's admin key. */
export function isAdmin(req) {
  const k = bearer(req), want = process.env.ADMIN_KEY_HASH;
  return !!(k && want && sha(k) === want);
}

/** The site this request may act on. Artist keys map to one site; the admin key may name any site. null = not signed in. */
export async function siteFor(req) {
  const k = bearer(req);
  if (!k) return null;
  const hash = sha(k);
  if (process.env.ADMIN_KEY_HASH && hash === process.env.ADMIN_KEY_HASH) {
    const s = req.headers.get('x-saora-site') || '';
    return SITE_ID.test(s) ? s : null;
  }
  let site = env('STUDIO_KEYS')[hash];
  if (!site) {
    const rec = await store('keys').get(hash, { type: 'json' });
    if (rec && (!rec.expires || Date.parse(rec.expires) > Date.now())) site = rec.site;
  }
  return typeof site === 'string' && SITE_ID.test(site) ? site : null;
}

/** The artist record: stored, with the legacy env var as a fallback. */
export async function siteSettings(site) {
  const rec = await store('sites').get(site, { type: 'json' });
  return { ...(env('STUDIO_SITES')[site] || {}), ...(rec || {}) };
}

/* ---------- validation: the client can only ever send works + appearance ---------- */
const str = (v, n) => String(v ?? '').slice(0, n);

export function cleanWorks(list, site) {
  if (!Array.isArray(list) || list.length > 500) throw new Error('works must be a list (max 500)');
  const seen = new Set();
  return list.map((w) => {
    const id = str(w?.id, 80).toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!id || seen.has(id)) throw new Error('every work needs a unique id');
    seen.add(id);
    const img = str(w.img, 300);
    const orig = str(w.orig, 300);
    const thumb = str(w.thumb, 300);
    for (const u of [img, orig, thumb]) if (u && !u.startsWith(`/api/photo/${site}/`)) throw new Error('photos must be uploaded to this studio');
    // Other views of the same work (detail, side, back, installed): up to four, each its own uploaded photo.
    const views = (Array.isArray(w.views) ? w.views : []).slice(0, 4).map((v) => ({
      img: str(v?.img, 300),
      label: ['detail', 'side', 'back', 'installed'].includes(v?.label) ? v.label : '',
    })).filter((v) => v.img);
    for (const v of views) if (!v.img.startsWith(`/api/photo/${site}/`)) throw new Error('photos must be uploaded to this studio');
    const y = w.year === '' || w.year == null ? null : parseInt(w.year, 10);
    return {
      id,
      title: str(w.title, 200).trim() || 'Untitled',
      img,
      orig: orig || img,
      thumb,
      crop: cleanCrop(w.crop),
      views,
      year: Number.isFinite(y) ? y : null,
      medium: str(w.medium, 200),
      size: str(w.size, 100),
      price: Math.max(0, Math.round(Number(w.price) || 0)),
      series: str(w.series, 100).trim(),
      desc: str(w.desc, 4000),
      edition: str(w.edition, 120).trim(), // prints and casts: "Edition of 25"
      sold: !!w.sold,
      nfs: !!w.nfs && !w.sold, // not for sale (e.g. a commission or a family portrait)
      hidden: !!w.hidden,
      draft: !!w.draft,
    };
  });
}

/** The artist's crop: 'whole', or four corners (0–1 across the original photo). */
function cleanCrop(c) {
  if (!c || typeof c !== 'object' || (c.mode !== 'crop' && c.mode !== 'whole')) return null;
  const pts = Array.isArray(c.pts) && c.pts.length === 4
    ? c.pts.map((p) => (Array.isArray(p) ? p.slice(0, 2).map((v) => Math.round(Math.max(0, Math.min(1, Number(v) || 0)) * 10000) / 10000) : null))
    : null;
  const ok = pts && pts.every((p) => p && p.length === 2);
  if (c.mode === 'whole') return ok ? { mode: 'whole', pts } : { mode: 'whole' }; // keeps the last corners for next time
  return ok ? { mode: 'crop', pts } : null;
}

/** The About tab: the artist's own words. Name, design and anything structural stay Saora-owned.
    The art-world conventions (born and based, representation, CV, installation views, texts) are all
    optional; the site leaves out whatever is empty. */
export const ABOUT = ['statement', 'bio', 'availability', 'email', 'instagram', 'exhibitions',
  'born', 'based', 'representation', 'courtesy', 'cv', 'installs', 'texts', 'signup', 'signupLink'];
const LISTS = ['exhibitions', 'representation', 'installs', 'texts'];
export function aboutOf(doc) {
  const o = {};
  for (const k of ABOUT) o[k] = LISTS.includes(k) ? (Array.isArray(doc[k]) ? doc[k] : []) : k === 'courtesy' || k === 'signup' ? !!doc[k] : (doc[k] || '');
  return o;
}
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const url = (v) => { const u = str(v, 400).trim(); return /^https?:\/\//i.test(u) ? u : u ? `https://${u}` : ''; };
const ownFile = (v, site, exts) => { const u = str(v, 300); return u && site && new RegExp(`^/api/photo/${site}/[a-z0-9]+\\.(${exts})$`).test(u) ? u : ''; };
export function cleanAbout(a, prev = {}, site = '') {
  if (!a || typeof a !== 'object') throw new Error('about must be an object');
  let email = str(a.email, 200).trim();
  // A half-typed address never replaces a working one (enquiries go to it).
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) email = prev.email || '';
  const ex = Array.isArray(a.exhibitions) ? a.exhibitions.slice(0, 200) : [];
  return {
    statement: str(a.statement, 400).trim(),
    bio: str(a.bio, 6000).replace(/\r/g, ''),
    availability: str(a.availability, 120).trim(),
    email,
    instagram: str(a.instagram, 60).trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[^A-Za-z0-9._]/g, ''),
    exhibitions: ex.map((e) => {
      const y = parseInt(e?.year, 10);
      return {
        year: Number.isFinite(y) && y > 1800 && y < 2200 ? y : null,
        title: str(e?.title, 200).trim(),
        venue: str(e?.venue, 200).trim(),
        city: str(e?.city, 120).trim(),
        type: ['solo', 'group', 'fair'].includes(e?.type) ? e.type : 'group',
        start: DATE.test(e?.start) ? e.start : '',
        end: DATE.test(e?.end) ? e.end : '',
        link: url(e?.link),
        selected: !!e?.selected,
      };
    }).filter((e) => e.title || e.venue),
    born: str(a.born, 120).trim(),
    based: str(a.based, 120).trim(),
    representation: (Array.isArray(a.representation) ? a.representation.slice(0, 10) : []).map((r) => ({
      gallery: str(r?.gallery, 160).trim(),
      city: str(r?.city, 120).trim(),
      link: url(r?.link),
    })).filter((r) => r.gallery),
    courtesy: !!a.courtesy,
    cv: ownFile(a.cv, site, 'pdf'),
    // Mailing list: show a sign-up on the site, or send visitors to the artist's own tool's sign-up page.
    signup: !!a.signup,
    signupLink: url(a.signupLink),
    installs: (Array.isArray(a.installs) ? a.installs.slice(0, 60) : []).map((v) => ({
      id: str(v?.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, ''),
      img: ownFile(v?.img, site, 'jpg|png|webp'),
      exhibition: str(v?.exhibition, 200).trim(), // the exhibition's title, as on the list above
      credit: str(v?.credit, 160).trim(),
    })).filter((v) => v.id && v.img),
    texts: (Array.isArray(a.texts) ? a.texts.slice(0, 100) : []).map((t) => {
      const y = parseInt(t?.year, 10);
      return {
        title: str(t?.title, 200).trim(),
        author: str(t?.author, 160).trim(),
        publication: str(t?.publication, 160).trim(),
        year: Number.isFinite(y) && y > 1800 && y < 2200 ? y : null,
        link: url(t?.link),
      };
    }).filter((t) => t.title),
  };
}

/** Curated only: a pairing and palette from the menu, or the artist's own Saora-designed palette. */
export function cleanAppearance(a, doc) {
  const pair = PAIRS.includes(a?.pair) ? a.pair : null;
  const pal = PALS.includes(a?.pal) || (a?.pal === 'custom' && doc.custom) ? a.pal : null;
  if (!pair || !pal) throw new Error('appearance must come from the Saora menu');
  return { pair, pal };
}

/** What the site shows right now — same shape the Studio front end diffs against. */
export function snapshot(doc) {
  const works = {};
  const order = [];
  for (const w of doc.works) if (!w.draft) { works[w.id] = { ...w }; order.push(w.id); }
  return { works, order, appearance: { ...doc.appearance }, about: aboutOf(doc) };
}

/** The public build input: only what the site renders (hidden works never leave the studio). */
export function publicShape(doc) {
  const works = doc.works.filter((w) => !w.hidden && !w.draft);
  const meta = Array.isArray(doc.seriesMeta) ? doc.seriesMeta : [];
  const names = [...new Set(works.map((w) => w.series).filter(Boolean))];
  const series = [
    ...meta.filter((s) => names.includes(s.title)),
    ...names.filter((n) => !meta.some((s) => s.title === n)).map((title) => ({ title, intro: '', cover: '' })),
  ];
  return {
    site: doc.site,
    publishId: doc.publishId,
    publishedAt: doc.publishedAt,
    appearance: doc.appearance,
    custom: doc.custom || null,
    about: aboutOf(doc),
    series,
    works: works.map(({ id, title, img, year, medium, size, edition, price, series, desc, sold, nfs, views }) => ({
      id, title, img, year, medium, size, edition: edition || '', price, series, desc, sold, nfs: !!nfs,
      ...(views && views.length ? { views } : {}),
    })),
  };
}
