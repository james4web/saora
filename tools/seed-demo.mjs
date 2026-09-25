#!/usr/bin/env node
/**
 * (Used once, Sep 2026, to move the three demos onto the engine; the old template folders it read are gone.
 *  Kept as the recipe for seeding a demo studio from a folder of public-domain images.)
 * Fill a demo artist's studio with the sample works the old templates showed, so the demos look the same
 * on the engine. The images are public domain (Mackintosh, Schiele). Refuses if the studio already exists.
 *
 *   node tools/seed-demo.mjs --site demo-collection --kind collection --images <folder> --config <site.config.json>
 *   node tools/seed-demo.mjs --site demo-sidebar    --kind watercolour --images templates/sidebar/src/assets/artwork --config templates/sidebar/src/data/site.config.json
 *   node tools/seed-demo.mjs --site demo-editorial  --kind oil         --images templates/editorial/src/assets/artwork --config templates/editorial/src/data/site.config.json
 *   (add --publish to publish straight away)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { args, studio, uploadPhoto, slug, sharp, REPO } from './lib.mjs';

const a = args();
if (!a.site || !a.kind || !a.images || !a.config) { console.error('Need --site --kind --images --config'); process.exit(1); }
const cfg = JSON.parse(fs.readFileSync(path.resolve(REPO, a.config), 'utf8'));

// The old collection template's series (Mackintosh), read from git history.
function collectionSeries() {
  const src = execFileSync('git', ['-C', REPO, 'show', '0fa0703:templates/collection/src/data/series.ts'], { encoding: 'utf8' });
  const SERIES = [...src.matchAll(/slug:\s*'([^']+)',\s*title:\s*'([^']+)',\s*intro:\s*'([^']+)',\s*cover:\s*'([^']+)'/g)].map(([, s, title, intro, cover]) => ({ slug: s, title, intro, cover }));
  const MAP = Object.fromEntries([...src.matchAll(/'([a-z0-9-]+\.jpg)':\s*'([a-z0-9-]+)'/g)].map(([, f, s]) => [f, s]));
  return { SERIES, MAP };
}

// Port of the templates' filename → title/year parsing and placeholder data.
const SMALL = new Set(['the', 'of', 'in', 'as', 'a', 'an', 'and', 'after', 'at', 'on', 'da', 'de', 'du', 'la', 'le', 'sur', 'through']);
function parse(file) {
  let base = file.replace(/\.(webp|jpe?g|png|avif)$/i, '').replace(/_/g, '-');
  let year = null;
  base = base.replace(/\b((?:18|19|20)\d{2})\b/, (_m, y) => { year = +y; return ''; });
  base = base.replace(/\b(schiele|egon|mackintosh|charles)\b/gi, '');
  const words = base.split('-').map((w) => w.trim()).filter(Boolean);
  const title = words.map((w, i) => (/^[ivx]+$/i.test(w) && w.length <= 3 && w !== 'in' ? w.toUpperCase() : i && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join(' ');
  return { title: title || 'Untitled', year };
}
const KIND = {
  collection: { mediums: ['Watercolour on paper', 'Watercolour on paper', 'Watercolour and gouache on paper'], h: [36, 52], price: (i) => [480, 650, 720, 850, 920, 1100, 1250, 1400, 1650, 1800][i % 10] },
  watercolour: { mediums: ['Watercolour on paper', 'Watercolour and gouache on paper', 'Ink and watercolour on paper'], h: [36, 52], price: (i) => 900 + (i % 6) * 260 },
  oil: { mediums: ['Oil on linen', 'Oil on canvas', 'Oil on panel'], h: [90, 130], price: (i) => 4800 + (i % 6) * 900 },
}[a.kind];
const STATUS = ['available', 'available', 'sold', 'available', 'poa', 'available', 'sold', 'available'];

const dir = path.resolve(REPO, a.images);
let items = fs.readdirSync(dir).filter((f) => /\.(jpe?g|webp|png)$/i.test(f)).sort().map((file) => ({ file, ...parse(file) }));
for (const it of items) { const m = await sharp()(path.join(dir, it.file)).metadata(); it.ratio = m.width / m.height; }
const series = a.kind === 'collection' ? collectionSeries() : null;
if (series) {
  // Hang series by series, as an artist would.
  const pos = (f) => { const i = series.SERIES.findIndex((s) => s.slug === series.MAP[f]); return i < 0 ? 99 : i; };
  items.sort((x, y) => pos(x.file) - pos(y.file) || x.file.localeCompare(y.file));
} else {
  // The one-page demos' hanging order: a wide work as a breather after every five portrait-format ones.
  const talls = items.filter((e) => e.ratio <= 1.4), wides = items.filter((e) => e.ratio > 1.4), out = [];
  let w = 0;
  talls.forEach((t, i) => { out.push(t); if ((i + 1) % 5 === 0 && w < wides.length) out.push(wides[w++]); });
  while (w < wides.length) out.push(wides[w++]);
  items = out;
}
// The demo personas are living artists: move the filename years into the recent past.
const known = items.map((e) => e.year).filter(Boolean);
const shift = known.length ? Math.max(0, 2026 - Math.max(...known)) : 0;

const works = [], coverId = {}, ids = new Set();
for (const [i, it] of items.entries()) {
  const up = await uploadPhoto(a.site, path.join(dir, it.file));
  const h = it.ratio > 1.2 ? KIND.h[0] : KIND.h[1];
  let id = slug(it.title); while (ids.has(id)) id += '-2'; ids.add(id);
  const status = a.kind === 'collection' ? (i % 6 === 2 ? 'sold' : 'available') : STATUS[i % STATUS.length];
  const s = series ? series.SERIES.find((x) => x.slug === series.MAP[it.file]) : null;
  works.push({
    id, title: it.title, img: up.img, orig: up.img, thumb: up.thumb, crop: { mode: 'whole' },
    year: it.year ? it.year + shift : null,
    medium: KIND.mediums[i % KIND.mediums.length], size: `${h} × ${Math.round((h * it.ratio) / 5) * 5} cm`,
    price: status === 'poa' ? 0 : KIND.price(i), sold: status === 'sold', series: s ? s.title : '', desc: '', hidden: false, draft: false,
  });
  if (s && s.cover === it.file) coverId[s.slug] = id;
  process.stdout.write(`  ↑ ${it.title}\n`);
}

const A = cfg.artist;
await studio('PUT', '/api/studio', {
  init: {
    artist: A.name.split(' ')[0], artistFull: A.name, location: A.location,
    statement: A.statement, bio: (A.aboutLong || [A.bio]).join('\n\n'), availability: A.availability || '', email: A.email || '', instagram: '',
    exhibitions: cfg.exhibitions || [],
    appearance: { collection: { pair: 'reading-room', pal: 'umber' }, watercolour: { pair: 'white-cube', pal: 'porcelain' }, oil: { pair: 'print-room', pal: 'gesso' } }[a.kind],
    seriesMeta: series ? series.SERIES.map((s) => ({ title: s.title, intro: s.intro, cover: coverId[s.slug] || '' })) : [],
    works,
  },
}, a.site);
console.log(`✓ ${a.site}: studio created with ${works.length} works.`);
if (a.publish) { const r = await studio('POST', '/api/publish', undefined, a.site); console.log(`✓ published ${r.publishId} (build hook called: ${r.building})`); }
