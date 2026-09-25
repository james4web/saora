#!/usr/bin/env node
/**
 * Saora Studio → site data. Runs before every build (npm run build:ci).
 * Reads what the artist last PUBLISHED in the Studio and writes:
 *   src/assets/artwork/<work id>.<ext>   (photos, downloaded fresh)
 *   src/data/works.json                  (hanging order = Studio order; hidden works never arrive)
 *   src/data/series.json
 *   src/data/site.config.json            → theme (Appearance) + the artist's words and exhibitions (About tab)
 *   public/studio-version.json           (the Studio polls this to know the site is live)
 * Any failure exits non-zero, so Netlify keeps the last good deploy.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ART = path.join(ROOT, 'src/assets/artwork');
const DATA = path.join(ROOT, 'src/data');
const cfg = JSON.parse(await fs.readFile(path.join(ROOT, 'scripts/studio.json'), 'utf8'));
const STUDIO = (process.env.STUDIO_URL || cfg.studioUrl).replace(/\/$/, '');
const SITE = process.env.STUDIO_SITE || cfg.site;

const die = (m) => { console.error(`\n✗ Studio pull failed: ${m}\n  The live site stays as it is.\n`); process.exit(1); };

// The same curated palettes the template's style panel and the Studio use.
const PAL = {
  gesso: { paper: '#F6F1E7', 'paper-raised': '#EFE7D8', ink: '#1C1814', 'ink-muted': '#6E675C', line: 'rgba(28,24,20,.12)', accent: '#B0502B', scheme: 'light' },
  limestone: { paper: '#EFEFED', 'paper-raised': '#E6E6E3', ink: '#141414', 'ink-muted': '#6E6E6E', line: 'rgba(20,20,20,.11)', accent: '#46605E', scheme: 'light' },
  umber: { paper: '#14120F', 'paper-raised': '#1D1A16', ink: '#E9E2D6', 'ink-muted': '#9B968D', line: 'rgba(233,226,214,.14)', accent: '#BE9057', scheme: 'dark' },
  porcelain: { paper: '#FFFFFF', 'paper-raised': '#F4F4F3', ink: '#101010', 'ink-muted': '#6E6E6E', line: 'rgba(16,16,16,.10)', accent: '#2F4A8C', scheme: 'light' },
};
const PAIRS = ['white-cube', 'print-room', 'reading-room', 'catalogue'];

const slugify = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const euro = (n) => (n > 0 ? `€${n.toLocaleString('en-US')}` : '');

/* 1. The published snapshot */
let data;
try {
  const r = await fetch(`${STUDIO}/api/published/${SITE}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
  data = await r.json();
} catch (e) {
  die(`couldn't read ${STUDIO}/api/published/${SITE} (${e.message})`);
}
if (!Array.isArray(data.works)) die('the published data has no works list');

/* 2. Photos: download into a fresh folder, then swap it in */
const TMP = ART + '.incoming';
await fs.rm(TMP, { recursive: true, force: true });
await fs.mkdir(TMP, { recursive: true });
const fileFor = {};
const queue = data.works.filter((w) => w.img);
async function worker() {
  for (let w = queue.shift(); w; w = queue.shift()) {
    const url = new URL(w.img, STUDIO + '/').href;
    const r = await fetch(url);
    if (!r.ok) die(`couldn't download the photo for "${w.title}" (${r.status})`);
    const ext = { 'image/png': 'png', 'image/webp': 'webp' }[r.headers.get('content-type')] || 'jpg';
    const name = `${w.id}.${ext}`;
    await fs.writeFile(path.join(TMP, name), Buffer.from(await r.arrayBuffer()));
    fileFor[w.id] = name;
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
await fs.writeFile(path.join(TMP, '.gitkeep'), '');
await fs.rm(ART, { recursive: true, force: true });
await fs.rename(TMP, ART);

/* 3. Works + series in the template's shape */
const works = data.works
  .filter((w) => fileFor[w.id])
  .map((w) => ({
    title: w.title,
    year: w.year ?? null,
    medium: w.medium || '',
    dimensions: w.size || '',
    price: w.sold ? '' : euro(w.price),
    status: w.sold ? 'sold' : w.price > 0 ? 'available' : 'poa',
    filename: fileFor[w.id],
    description: w.desc || '',
    series: w.series || '',
    seriesSlug: w.series ? slugify(w.series) : '',
  }));
const series = (data.series || []).map((s) => ({
  slug: slugify(s.title),
  title: s.title,
  intro: s.intro || '',
  ...(s.cover && fileFor[s.cover] ? { cover: fileFor[s.cover] } : {}),
}));

/* 4. Appearance → theme (curated values only) */
const cfgPath = path.join(DATA, 'site.config.json');
const site = JSON.parse(await fs.readFile(cfgPath, 'utf8'));
const pair = PAIRS.includes(data.appearance?.pair) ? data.appearance.pair : site.theme.fontPairing;
const custom = data.appearance?.pal === 'custom' && data.custom
  ? { paper: data.custom.bg, 'paper-raised': data.custom.bg, ink: data.custom.ink, 'ink-muted': data.custom.muted, line: 'rgba(127,127,127,.18)', accent: data.custom.accent, scheme: data.custom.scheme || 'dark' }
  : null;
const pal = custom || PAL[data.appearance?.pal] || PAL.umber;
const { accent, scheme, ...colors } = pal;
site.theme = { ...site.theme, fontPairing: pair, accent, scheme, colors };

/* 5. About tab → the artist's words. Name, tagline and location stay as Saora set them. */
const about = data.about;
if (about) {
  const a = site.artist;
  if (about.statement) a.statement = about.statement; // never blank the homepage line
  const paras = String(about.bio || '').split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
  if (paras.length) { a.aboutLong = paras; a.bio = paras[0]; }
  a.availability = about.availability || '';
  if (about.email) a.email = about.email;
  a.social = [
    ...(about.instagram ? [{ label: 'Instagram', url: `https://instagram.com/${about.instagram}` }] : []),
    ...(a.email ? [{ label: 'Email', url: `mailto:${a.email}` }] : []),
  ];
  site.exhibitions = (about.exhibitions || [])
    .filter((e) => e.title)
    .sort((x, y) => (y.year || 0) - (x.year || 0))
    .map(({ year, title, venue, city, type }) => ({ year, title, venue, city, type }));
}

const json = (v) => JSON.stringify(v, null, 2) + '\n';
await fs.writeFile(path.join(DATA, 'works.json'), json(works));
await fs.writeFile(path.join(DATA, 'series.json'), json(series));
await fs.writeFile(cfgPath, json(site));
await fs.mkdir(path.join(ROOT, 'public'), { recursive: true });
await fs.writeFile(path.join(ROOT, 'public/studio-version.json'), json({ publishId: data.publishId, publishedAt: data.publishedAt }));

console.log(`✓ Pulled from Saora Studio: ${works.length} works, ${series.length} series, ${pair} on ${data.appearance?.pal} (publish ${data.publishId}).`);
