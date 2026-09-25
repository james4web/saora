#!/usr/bin/env node
/**
 * One-off: create the "studio-test" artist in Saora Studio from the Collection template's sample
 * works (Charles Rennie Mackintosh watercolours, public domain), then publish once so the test
 * site gets its first build.
 *
 *   STUDIO_KEY=<the test artist's private key> node studio/scripts/seed-test-site.mjs
 *   (optional) STUDIO_URL=https://<draft>--saora-studio.netlify.app  SKIP_PUBLISH=1
 *
 * Refuses to run if the studio already exists (the API only accepts `init` for a new site).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TPL = path.resolve(HERE, '../../templates/collection');
const sharp = createRequire(path.join(TPL, 'package.json'))('sharp');
const STUDIO = (process.env.STUDIO_URL || 'https://saora-studio.netlify.app').replace(/\/$/, '');
const KEY = process.env.STUDIO_KEY;
if (!KEY) { console.error('Set STUDIO_KEY'); process.exit(1); }
const auth = { Authorization: `Bearer ${KEY}` };

async function api(method, p, body, type = 'application/json') {
  const r = await fetch(STUDIO + p, { method, headers: { ...auth, ...(body ? { 'Content-Type': type } : {}) }, body });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${p} → ${r.status} ${text}`);
  return JSON.parse(text);
}

// Series + which work belongs where, read from the template's series.ts.
const seriesSrc = await fs.readFile(path.join(TPL, 'src/data/series.ts'), 'utf8');
const SERIES = [...seriesSrc.matchAll(/slug:\s*'([^']+)',\s*title:\s*'([^']+)',\s*intro:\s*'([^']+)',\s*cover:\s*'([^']+)'/g)]
  .map(([, slug, title, intro, cover]) => ({ slug, title, intro, cover }));
const WORK_SERIES = Object.fromEntries([...seriesSrc.matchAll(/'([a-z0-9-]+\.jpg)':\s*'([a-z0-9-]+)'/g)].map(([, f, s]) => [f, s]));

const SMALL = new Set(['the', 'of', 'in', 'a', 'an', 'and', 'at', 'on', 'de', 'du', 'la', 'le', 'sur', 'through']);
function titleFrom(file) {
  const base = file.replace(/\.jpg$/, '');
  const year = +(base.match(/(18|19|20)\d{2}$/)?.[0] || 0) || null;
  const words = base.replace(/-?(18|19|20)\d{2}$/, '').split('-').filter(Boolean);
  const title = words.map((w, i) => (i && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ');
  return { title, year };
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const PRICES = [480, 650, 720, 850, 920, 1100, 1250, 1400, 1650, 1800];

const files = (await fs.readdir(path.join(TPL, 'src/assets/artwork'))).filter((f) => f.endsWith('.jpg'));
// Hang them series by series, the way an artist would.
files.sort((a, b) => {
  const ia = SERIES.findIndex((s) => s.slug === WORK_SERIES[a]), ib = SERIES.findIndex((s) => s.slug === WORK_SERIES[b]);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
});

const works = [];
const coverId = {};
for (const [i, file] of files.entries()) {
  const src = path.join(TPL, 'src/assets/artwork', file);
  const img = sharp(src).rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true });
  const buf = await img.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  const meta = await sharp(buf).metadata();
  const { url } = await api('POST', '/api/photo', buf, 'image/jpeg');
  const { title, year } = titleFrom(file);
  const ratio = meta.width / meta.height;
  const h = ratio > 1.2 ? 36 : 52;
  const series = SERIES.find((s) => s.slug === WORK_SERIES[file]);
  const id = slug(title) + (works.some((w) => w.id === slug(title)) ? `-${i}` : '');
  works.push({
    id, title, img: url, year,
    medium: i % 3 === 2 ? 'Watercolour and gouache on paper' : 'Watercolour on paper',
    size: `${h} × ${Math.round((h * ratio) / 5) * 5} cm`,
    price: PRICES[i % PRICES.length],
    series: series?.title || '',
    desc: '',
    sold: i % 6 === 2,
    hidden: false,
    draft: false,
  });
  if (series && series.cover === file) coverId[series.slug] = id;
  process.stdout.write(`  ↑ ${title}\n`);
}

const cfg = JSON.parse(await fs.readFile(path.join(TPL, 'src/data/site.config.json'), 'utf8'));
await api('PUT', '/api/studio', JSON.stringify({
  init: {
    artist: 'Maren',
    artistFull: cfg.artist.name,
    location: 'Watercolourist · Copenhagen',
    statement: cfg.artist.statement,
    bio: cfg.artist.bio,
    siteUrl: 'https://saora-studio-test.netlify.app',
    appearance: { pair: 'reading-room', pal: 'umber' },
    seriesMeta: SERIES.map((s) => ({ title: s.title, intro: s.intro, cover: coverId[s.slug] || '' })),
    works,
  },
}));
console.log(`✓ Studio created with ${works.length} works.`);

if (!process.env.SKIP_PUBLISH) {
  const r = await api('POST', '/api/publish');
  console.log(`✓ Published ${r.publishId}. Build hook called: ${r.building}`);
}
