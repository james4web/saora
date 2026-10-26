#!/usr/bin/env node
/**
 * Get the engine ready to build ONE artist's site. Runs before every build.
 *
 *   SAORA_SITE=<id> node scripts/prepare-site.mjs      (Netlify sets SAORA_SITE per site)
 *   node scripts/prepare-site.mjs --site <id>
 *
 * 1. Reads the artist's settings file: ../sites/<id>.json (Saora-owned: name, tagline, location, layout,
 *    language, address, bespoke palette, credit, press, whether search engines may index it).
 * 2. Reads what the artist last PUBLISHED in Saora Studio: <studioUrl>/api/published/<studio id>
 *    (works, series, their words, exhibitions, type + palette).
 * 3. Writes, all git-ignored:
 *      src/assets/artwork/<work id>.<ext>    photos, downloaded fresh
 *      src/data/works.json, series.json      hanging order = Studio order; hidden works never arrive
 *      src/data/site.config.json             everything the pages read
 *      public/studio-version.json            the Studio polls this to know the site is live
 *      public/_headers                       noindex for test sites; lets the Studio read studio-version.json
 * Any failure exits non-zero, so Netlify keeps the last good deploy.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LAYOUTS } from '../src/layout-traits.mjs';
import { formatSize, SIZE_MODES } from './dims.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(ROOT, '..');
const ART = path.join(ROOT, 'src/assets/artwork');
const INSTALLS = path.join(ROOT, 'src/assets/installs');
const VIEWS = path.join(ROOT, 'src/assets/views');
const DATA = path.join(ROOT, 'src/data');
const PUB = path.join(ROOT, 'public');
const argSite = (() => { const i = process.argv.indexOf('--site'); return i > -1 ? process.argv[i + 1] : undefined; })();
const SITE = argSite || process.env.SAORA_SITE || 'studio-test';

const die = (m) => { console.error(`\n✗ Can't prepare "${SITE}": ${m}\n  Nothing was published. The live site stays as it is.\n`); process.exit(1); };

// The curated palettes (same values as the Studio's and the templates' style panel).
const PAL = {
  gesso: { paper: '#F6F1E7', 'paper-raised': '#EFE7D8', ink: '#1C1814', 'ink-muted': '#6E675C', line: 'rgba(28,24,20,.12)', accent: '#B0502B', scheme: 'light' },
  limestone: { paper: '#EFEFED', 'paper-raised': '#E6E6E3', ink: '#141414', 'ink-muted': '#666666', line: 'rgba(20,20,20,.11)', accent: '#46605E', scheme: 'light' },
  umber: { paper: '#14120F', 'paper-raised': '#1D1A16', ink: '#E9E2D6', 'ink-muted': '#9B968D', line: 'rgba(233,226,214,.14)', accent: '#BE9057', scheme: 'dark' },
  porcelain: { paper: '#FFFFFF', 'paper-raised': '#F4F4F3', ink: '#101010', 'ink-muted': '#6E6E6E', line: 'rgba(16,16,16,.10)', accent: '#2F4A8C', scheme: 'light' },
};
const PAIRS = ['white-cube', 'print-room', 'reading-room', 'catalogue'];

const slugify = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
// The currency an artist prices in (per site; euros unless the settings file says otherwise).
const SYMBOL = { EUR: '€', GBP: '£', USD: '$' };
let symbol = '€';
const euro = (n) => (n > 0 ? `${symbol}${n.toLocaleString('en-US')}` : '');
const json = (v) => JSON.stringify(v, null, 2) + '\n';

/* 1. Settings */
let conf;
try { conf = JSON.parse(await fs.readFile(path.join(REPO, 'sites', `${SITE}.json`), 'utf8')); }
catch (e) { die(`no settings file sites/${SITE}.json (${e.message})`); }
const studioUrl = (process.env.STUDIO_URL || conf.studioUrl || 'https://saora-studio.netlify.app').replace(/\/$/, '');
const studioId = conf.studio || SITE;
if (!LAYOUTS.includes(conf.layout)) die(`layout must be one of ${LAYOUTS.join(', ')}`);
// Saora-owned conventions per site. Defaults change nothing, so a site only looks different when asked to.
const sizeMode = conf.dimensions || 'as-typed';
if (!SIZE_MODES.includes(sizeMode)) die(`dimensions must be one of ${SIZE_MODES.join(', ')}`);
const enquireOnly = conf.prices === 'enquire'; // gallery-represented artists often show no prices
const lang = conf.language === 'es' ? 'es' : 'en';
const currency = conf.currency || 'EUR';
if (!SYMBOL[currency]) die(`currency must be one of ${Object.keys(SYMBOL).join(', ')}`);
symbol = SYMBOL[currency];

/* 2. What the artist published */
let data;
try {
  const r = await fetch(`${studioUrl}/api/published/${studioId}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
  data = await r.json();
} catch (e) {
  die(`couldn't read ${studioUrl}/api/published/${studioId} (${e.message}). Has the artist published yet?`);
}
if (!Array.isArray(data.works)) die('the published data has no works list');

/* 3a. Photos: download into a fresh folder, then swap it in */
const TMP = ART + '.incoming';
await fs.rm(TMP, { recursive: true, force: true });
await fs.mkdir(TMP, { recursive: true });
const fileFor = {};
const queue = data.works.filter((w) => w.img);
async function worker() {
  for (let w = queue.shift(); w; w = queue.shift()) {
    const r = await fetch(new URL(w.img, studioUrl + '/').href);
    if (!r.ok) die(`couldn't download the photo for "${w.title}" (${r.status})`);
    const ext = { 'image/png': 'png', 'image/webp': 'webp' }[r.headers.get('content-type')] || 'jpg';
    fileFor[w.id] = `${w.id}.${ext}`;
    await fs.writeFile(path.join(TMP, fileFor[w.id]), Buffer.from(await r.arrayBuffer()));
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
await fs.writeFile(path.join(TMP, '.gitkeep'), '');
await fs.rm(ART, { recursive: true, force: true });
await fs.rename(TMP, ART);

// Other views of a work (detail, side, back, installed): their own folder, so they are never counted as works.
await fs.rm(VIEWS, { recursive: true, force: true });
await fs.mkdir(VIEWS, { recursive: true });
await fs.writeFile(path.join(VIEWS, '.gitkeep'), '');
const viewsFor = {};
const vqueue = data.works.filter((w) => fileFor[w.id] && Array.isArray(w.views)).flatMap((w) => w.views.filter((v) => v && v.img).slice(0, 4).map((v, i) => ({ w, v, i })));
async function vworker() {
  for (let j = vqueue.shift(); j; j = vqueue.shift()) {
    const r = await fetch(new URL(j.v.img, studioUrl + '/').href);
    if (!r.ok) die(`couldn't download a view of "${j.w.title}" (${r.status})`);
    const ext = { 'image/png': 'png', 'image/webp': 'webp' }[r.headers.get('content-type')] || 'jpg';
    const filename = `${j.w.id}-${j.i + 1}.${ext}`;
    await fs.writeFile(path.join(VIEWS, filename), Buffer.from(await r.arrayBuffer()));
    (viewsFor[j.w.id] ||= [])[j.i] = { filename, label: j.v.label || '' };
  }
}
await Promise.all(Array.from({ length: 6 }, vworker));

/* 3b. Works + series in the engine's shape */
const works = data.works.filter((w) => fileFor[w.id]).map((w) => ({
  title: w.title,
  year: w.year ?? null,
  medium: w.medium || '',
  dimensions: formatSize(w.size || '', sizeMode, lang),
  edition: w.edition || '',
  price: w.sold || w.nfs || enquireOnly ? '' : euro(w.price),
  status: w.sold ? 'sold' : w.nfs ? 'nfs' : w.price > 0 && !enquireOnly ? 'available' : 'poa',
  filename: fileFor[w.id],
  description: w.desc || '',
  series: w.series || '',
  seriesSlug: w.series ? slugify(w.series) : '',
  ...(viewsFor[w.id] ? { views: viewsFor[w.id].filter(Boolean) } : {}),
}));
const series = (data.series || []).map((s) => ({
  slug: slugify(s.title),
  title: s.title,
  intro: s.intro || '',
  ...(s.cover && fileFor[s.cover] ? { cover: fileFor[s.cover] } : {}),
}));

/* 3c. The site config: Saora's settings + the artist's words + their chosen look */
const about = data.about || {};

/* The art-world extras. All optional; whatever is empty, the site leaves out. */
const exhibitionsList = (about.exhibitions || [])
  .filter((e) => e.title)
  .sort((x, y) => (y.year || 0) - (x.year || 0))
  .map(({ year, title, venue, city, type, start, end, link, selected }) => ({
    year, title, venue, city, type: type || 'group', start: start || '', end: end || '', link: link || '', selected: !!selected,
  }));
// Installation views: real photos of a real show, never counted as works.
await fs.rm(INSTALLS, { recursive: true, force: true });
await fs.mkdir(INSTALLS, { recursive: true });
await fs.writeFile(path.join(INSTALLS, '.gitkeep'), '');
const installs = [];
for (const v of about.installs || []) {
  const r = await fetch(new URL(v.img, studioUrl + '/').href);
  if (!r.ok) die(`couldn't download an installation view (${r.status})`);
  const ext = { 'image/png': 'png', 'image/webp': 'webp' }[r.headers.get('content-type')] || 'jpg';
  const filename = `${v.id}.${ext}`;
  await fs.writeFile(path.join(INSTALLS, filename), Buffer.from(await r.arrayBuffer()));
  const show = exhibitionsList.find((e) => e.title === v.exhibition);
  const where = show ? [show.venue, show.city, show.year].filter(Boolean).join(', ') : '';
  const caption = lang === 'es'
    ? `Vista de la exposición${show ? ` ${show.title}, ${where}` : ''}.${v.credit ? ` ${v.credit}.` : ''}`
    : `Installation view${show ? `, ${show.title}, ${where}` : ''}.${v.credit ? ` ${v.credit}.` : ''}`;
  installs.push({ filename, exhibition: v.exhibition || '', credit: v.credit || '', caption: caption.replace(/\.\./g, '.') });
}
// The CV: the artist's own PDF, served from the site so the link never depends on the Studio.
const CV = path.join(PUB, 'cv.pdf');
await fs.rm(CV, { force: true });
let cv = '';
if (about.cv) {
  const r = await fetch(new URL(about.cv, studioUrl + '/').href);
  if (!r.ok) die(`couldn't download the CV (${r.status})`);
  await fs.mkdir(PUB, { recursive: true });
  await fs.writeFile(CV, Buffer.from(await r.arrayBuffer()));
  cv = '/cv.pdf';
}
// Texts: the artist's own list, or Saora-owned press from the settings file for sites set up before.
const texts = (about.texts && about.texts.length ? about.texts : (conf.press || []).map((p) => ({ title: p.title, publication: p.outlet, year: p.year, link: p.url || '' })))
  .map(({ title, author, publication, year, link }) => ({ title, author: author || '', publication: publication || '', year: year ?? null, link: link || '' }))
  .sort((x, y) => (y.year || 0) - (x.year || 0));
const representation = (about.representation || []).filter((g) => g.gallery);
const born = about.born || '', based = about.based || '';
const identity = lang === 'es'
  ? [born && `n. ${born}.`, based && `Vive y trabaja en ${based}.`].filter(Boolean).join(' ')
  : [born && `Born ${born}.`, based && `Lives and works in ${based}.`].filter(Boolean).join(' ');
const courtesy = about.courtesy && representation.length
  ? (lang === 'es' ? `Cortesía de ${representation[0].gallery}.` : `Courtesy the artist and ${representation[0].gallery}.`)
  : '';
const pair = PAIRS.includes(data.appearance?.pair) ? data.appearance.pair : conf.defaultPairing || 'reading-room';
// A bespoke palette is designed by Saora, so it lives in the settings file, not the Studio.
const bespoke = data.appearance?.pal === 'custom' && conf.customPalette ? conf.customPalette : null;
const pal = bespoke || PAL[data.appearance?.pal] || PAL[conf.defaultPalette] || PAL.umber;
const { accent, scheme, ...colors } = pal;
const paras = String(about.bio || '').split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
const email = about.email || conf.artist?.email || '';
const site = {
  url: conf.url,
  robots: conf.robots === 'noindex' ? 'noindex' : 'index',
  language: conf.language === 'es' ? 'es' : 'en',
  artist: {
    name: conf.artist.name,
    tagline: conf.artist.tagline || '',
    location: conf.artist.location || '',
    statement: about.statement || conf.artist.statement || '',
    availability: about.availability || '',
    email,
    bio: paras[0] || conf.artist.bio || '',
    aboutLong: paras.length ? paras : conf.artist.bio ? [conf.artist.bio] : [],
    social: [
      ...(about.instagram ? [{ label: 'Instagram', url: `https://instagram.com/${about.instagram}` }] : []),
      ...(email ? [{ label: 'Email', url: `mailto:${email}` }] : []),
    ],
  },
  theme: { accent, fontPairing: pair, layout: conf.layout, scheme, colors, ...(conf.demoPanel ? { demoPanel: true } : {}) },
  credit: conf.credit || { show: true, label: 'Made with Saora', url: 'https://saora.co' },
  exhibitions: exhibitionsList,
  ...(conf.press ? { press: conf.press } : {}),
  identity,
  representation,
  courtesy,
  cv,
  // Mailing list: the artist's own tool's sign-up page, or the Studio keeps the list.
  ...(about.signup ? { signup: about.signupLink ? { link: about.signupLink } : { endpoint: `${studioUrl}/api/signup`, site: studioId } } : {}),
  texts,
  textsByArtist: !!(about.texts && about.texts.length),
};

await fs.writeFile(path.join(DATA, 'works.json'), json(works));
await fs.writeFile(path.join(DATA, 'series.json'), json(series));
await fs.writeFile(path.join(DATA, 'installs.json'), json(installs));
await fs.writeFile(path.join(DATA, 'site.config.json'), json(site));
await fs.mkdir(PUB, { recursive: true });
await fs.writeFile(path.join(PUB, 'studio-version.json'), json({ publishId: data.publishId, publishedAt: data.publishedAt }));
await fs.writeFile(path.join(PUB, '_headers'), [
  ...(site.robots === 'noindex' ? ['/*', '  X-Robots-Tag: noindex, nofollow', ''] : []),
  '# Saora Studio polls this after Publish to know when the new version is live.',
  '/studio-version.json',
  '  Access-Control-Allow-Origin: *',
  '  Cache-Control: no-cache',
  '',
].join('\n'));

console.log(`✓ ${SITE}: ${works.length} works, ${series.length} series, ${conf.layout} layout, ${pair} on ${data.appearance?.pal} (publish ${data.publishId}).`);
