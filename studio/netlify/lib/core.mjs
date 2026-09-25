/* Saora Studio back end — shared helpers for the functions in ../functions.
   Storage is Netlify Blobs (no external accounts):
     studios   <site>              → the artist's working studio (draft), JSON
     photos    <site>/<id>.<ext>   → uploaded photos (binary, metadata.type = mime)
     published <site>              → the last published snapshot the site builds from, JSON
   Access: a per-artist private key, sent as "Authorization: Bearer <key>". Only its SHA-256 hash
   is stored, in the STUDIO_KEYS env var: {"<sha256 hex>": "<site>"}.
   Per-site settings live in STUDIO_SITES: {"<site>": {"url": "https://…", "hook": "<build hook url>"}}. */
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';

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

/** The site this request may act on, from its private key. null = not signed in. */
export function siteFor(req) {
  const m = (req.headers.get('authorization') || '').match(/^Bearer\s+([A-Za-z0-9_-]{20,200})$/);
  if (!m) return null;
  const hash = createHash('sha256').update(m[1]).digest('hex');
  const site = env('STUDIO_KEYS')[hash];
  return typeof site === 'string' && /^[a-z0-9-]{1,60}$/.test(site) ? site : null;
}

export const siteSettings = (site) => env('STUDIO_SITES')[site] || {};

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
    for (const u of [img, orig]) if (u && !u.startsWith(`/api/photo/${site}/`)) throw new Error('photos must be uploaded to this studio');
    const y = w.year === '' || w.year == null ? null : parseInt(w.year, 10);
    return {
      id,
      title: str(w.title, 200).trim() || 'Untitled',
      img,
      orig: orig || img,
      crop: cleanCrop(w.crop),
      year: Number.isFinite(y) ? y : null,
      medium: str(w.medium, 200),
      size: str(w.size, 100),
      price: Math.max(0, Math.round(Number(w.price) || 0)),
      series: str(w.series, 100).trim(),
      desc: str(w.desc, 4000),
      sold: !!w.sold,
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

/** The About tab: the artist's own words. Name, design and anything structural stay Saora-owned. */
export const ABOUT = ['statement', 'bio', 'availability', 'email', 'instagram', 'exhibitions'];
export function aboutOf(doc) {
  const o = {};
  for (const k of ABOUT) o[k] = k === 'exhibitions' ? (Array.isArray(doc[k]) ? doc[k] : []) : (doc[k] || '');
  return o;
}
export function cleanAbout(a, prev = {}) {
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
        type: e?.type === 'solo' ? 'solo' : 'group',
      };
    }).filter((e) => e.title || e.venue),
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
    works: works.map(({ id, title, img, year, medium, size, price, series, desc, sold }) => ({
      id, title, img, year, medium, size, price, series, desc, sold,
    })),
  };
}
