#!/usr/bin/env node
/**
 * Bring an existing client site (a copied-template folder) into Saora Studio, so it can move onto the engine.
 * Reads the folder's works.json, series.json, site.config.json and images; writes a new studio.
 * Refuses if that artist's studio already exists. Doesn't touch the live site.
 *
 *   node tools/import-site.mjs --site adele --from clients/adele [--email adele@…] [--publish]
 *
 * Mapping: price text "€2,500" → 2500; status sold/nfs/poa kept; series intros and covers kept; the artist's
 * statement, bio (paragraphs), availability, email, Instagram and exhibitions go to the About tab. A bespoke
 * palette (theme.colors) becomes the read-only "Your colours" card; the real values live in sites/<id>.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { args, studio, uploadPhoto, slug, REPO } from './lib.mjs';

const a = args();
if (!a.site || !a.from) { console.error('Need --site and --from'); process.exit(1); }
const dir = path.resolve(REPO, a.from);
const read = (p) => JSON.parse(fs.readFileSync(path.join(dir, p), 'utf8'));
const works = read('src/data/works.json');
const seriesList = fs.existsSync(path.join(dir, 'src/data/series.json')) ? read('src/data/series.json') : [];
const cfg = read('src/data/site.config.json');
const art = path.join(dir, 'src/assets/artwork');

try { await studio('GET', '/api/studio', undefined, a.site); console.error(`✗ ${a.site} already has a studio. Nothing changed.`); process.exit(1); } catch {}

const out = [], idFor = {}, ids = new Set();
for (const w of works) {
  const file = path.join(art, w.filename);
  if (!fs.existsSync(file)) { console.log(`  – skipped "${w.title}": no image ${w.filename}`); continue; }
  const up = await uploadPhoto(a.site, file);
  let id = slug(w.title) || 'work'; while (ids.has(id)) id += '-2'; ids.add(id);
  idFor[w.filename] = id;
  out.push({
    id, title: w.title, img: up.img, orig: up.img, thumb: up.thumb, crop: { mode: 'whole' },
    year: w.year ?? null, medium: w.medium || '', size: w.dimensions || '',
    price: Number(String(w.price || '').replace(/[^\d.]/g, '')) || 0,
    sold: w.status === 'sold', nfs: w.status === 'nfs',
    series: w.series || '', desc: w.description || '', hidden: false, draft: false,
  });
  process.stdout.write(`  ↑ ${w.title}\n`);
}

const A = cfg.artist, T = cfg.theme || {};
const ig = (A.social || []).map((s) => s.url).find((u) => /instagram\.com\//.test(u));
const custom = T.colors ? { name: 'Your colours', desc: 'Designed for you', bg: T.colors.paper, ink: T.colors.ink, muted: T.colors['ink-muted'], accent: T.accent } : null;
const pairFor = { classic: 'reading-room', modern: 'white-cube', editorial: 'print-room' };
await studio('PUT', '/api/admin/site', { id: a.site, name: A.name, url: cfg.url || '', lang: cfg.language === 'es' ? 'es' : 'en', ...(a.email ? { email: a.email } : {}) });
await studio('PUT', '/api/studio', { init: {
  artist: A.name.split(' ')[0], artistFull: A.name, location: A.location || '',
  statement: A.statement || '', bio: (A.aboutLong || [A.bio]).filter(Boolean).join('\n\n'),
  availability: A.availability || '', email: A.email || '', instagram: ig ? ig.replace(/^.*instagram\.com\//, '').replace(/[/?].*$/, '') : '',
  exhibitions: cfg.exhibitions || [],
  custom,
  appearance: { pair: pairFor[T.fontPairing] || (['white-cube', 'print-room', 'reading-room', 'catalogue'].includes(T.fontPairing) ? T.fontPairing : 'reading-room'), pal: custom ? 'custom' : 'gesso' },
  seriesMeta: seriesList.map((s) => ({ title: s.title, intro: s.intro || '', cover: idFor[s.cover] || '' })),
  works: out,
} }, a.site);
console.log(`✓ ${a.site}: studio created with ${out.length} works, ${seriesList.length} series, ${(cfg.exhibitions || []).length} exhibitions.`);
if (a.publish) { const r = await studio('POST', '/api/publish', undefined, a.site); console.log(`✓ published ${r.publishId} (build hook called: ${r.building})`); }
