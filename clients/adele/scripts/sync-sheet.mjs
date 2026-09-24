#!/usr/bin/env node
/**
 * Sheet → site data. Reads the artist's spreadsheet and rewrites:
 *   src/data/works.json        (Works tab, row order = display order)
 *   src/data/series.json       (Series tab)
 *   src/data/site.config.json  → `exhibitions` key only (Exhibitions tab)
 * Optionally pulls new images from the artist's Drive images folder.
 *
 * The About tab is deliberately NOT synced: identity, bio and colours are set up by Saora.
 *
 *   node scripts/sync-sheet.mjs                 # fetch the sheet named in scripts/sheet.json
 *   node scripts/sync-sheet.mjs --file x.xlsx   # use a local copy (testing)
 *   node scripts/sync-sheet.mjs --dry           # print what would change, write nothing
 *
 * Safety: any failure (can't fetch, missing tab, zero works) exits non-zero, so a Netlify
 * build stops and the last good deploy stays live.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as XLSX from 'xlsx';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'src/data');
const ART = path.join(ROOT, 'src/assets/artwork');
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i > -1 ? args[i + 1] : undefined; };
const DRY = flag('--dry');

const warnings = [];
const warn = (m) => { warnings.push(m); console.warn('  ! ' + m); };
const die = (m) => { console.error('\n✗ Sheet sync failed: ' + m + '\n  Nothing was changed. The live site stays as it is.\n'); process.exit(1); };

const cfg = JSON.parse(await fs.readFile(path.join(ROOT, 'scripts/sheet.json'), 'utf8'));
const SHEET_ID = process.env.SHEET_ID || cfg.sheetId;

/* ---------- 1. Get the workbook ---------- */
async function fetchBuf(url) {
  const r = await fetch(url, { redirect: 'follow' });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
  const buf = Buffer.from(await r.arrayBuffer());
  // A private file answers with a Google sign-in HTML page, not a zip.
  if (buf.subarray(0, 2).toString() !== 'PK') throw new Error('not a spreadsheet (is the sheet shared "Anyone with the link"?)');
  return buf;
}
async function loadWorkbook() {
  const file = opt('--file');
  if (file) return XLSX.read(await fs.readFile(path.resolve(file)));
  if (!SHEET_ID) die('no sheetId in scripts/sheet.json');
  const tries = [
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=xlsx`, // native Google Sheet
    `https://drive.google.com/uc?export=download&id=${SHEET_ID}`,            // uploaded .xlsx
  ];
  const errs = [];
  for (const url of tries) {
    try { return XLSX.read(await fetchBuf(url)); } catch (e) { errs.push(e.message); }
  }
  die('could not download the sheet — ' + errs.join(' / '));
}

/* ---------- 2. Helpers ---------- */
const clean = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
// Titles and mediums: drop a trailing full stop (but keep "etc.").
const noDot = (s) => s.replace(/(?<!etc)\.+$/i, '').trim();
const tidyQuotes = (s) => s.replace(/[´`]/g, "'").replace(/^["“]+|["”]+$/g, '').trim();
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const singular = (s) => slugify(s).replace(/s$/, '');

/** Rows of a tab as objects keyed by header, matching headers loosely ("Image (filename)" → image). */
function tab(wb, name, required = true) {
  const sheetName = wb.SheetNames.find((n) => n.trim().toLowerCase() === name.toLowerCase());
  if (!sheetName) { if (required) die(`the "${name}" tab is missing`); return null; }
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' });
  const head = (rows[0] || []).map((h) => clean(h).toLowerCase());
  const col = (...keys) => head.findIndex((h) => keys.some((k) => h.startsWith(k)));
  return {
    col,
    rows: rows.slice(1).filter((r) => r.some((c) => clean(c))),
  };
}

function money(v, currency) {
  if (v === '' || v === null || v === undefined) return '';
  if (typeof v === 'number') {
    const sym = { EUR: '€', GBP: '£', USD: '$' }[currency] ?? '';
    return sym ? sym + v.toLocaleString('en-US') : `${v.toLocaleString('en-US')} ${currency}`;
  }
  return clean(v); // "POA", "€1,200 framed" … verbatim
}

function status(v, title) {
  const s = clean(v).toLowerCase();
  if (!s || s === 'available' || s === 'enquire') return 'available';
  if (s === 'sold') return 'sold';
  if (s === 'not for sale' || s === 'nfs') return 'nfs';
  if (s === 'price on application' || s === 'poa') return 'poa';
  if (s === 'reserved') { warn(`"${title}" is Reserved — shown as Not for sale (no Reserved label yet)`); return 'nfs'; }
  warn(`"${title}" has an unknown status "${clean(v)}" — shown as available`);
  return 'available';
}

/* ---------- 3. Parse ---------- */
const wb = await loadWorkbook();

// Currency lives on the About tab (the only field we read from it).
let currency = 'EUR';
const about = tab(wb, 'About', false);
if (about) {
  const row = about.rows.find((r) => clean(r[0]).toLowerCase() === 'currency');
  if (row && clean(row[1])) currency = clean(row[1]).toUpperCase();
}

const S = tab(wb, 'Series', false);
const series = [];
if (S) {
  const [cOrder, cName, cIntro, cCover] = [S.col('order'), S.col('series'), S.col('intro'), S.col('cover')];
  for (const r of S.rows) {
    const title = clean(r[cName]);
    if (!title) continue;
    series.push({
      order: Number(r[cOrder]) || series.length + 1,
      slug: slugify(title),
      title,
      intro: tidyQuotes(clean(r[cIntro])),
      cover: clean(r[cCover]) || undefined,
    });
  }
  series.sort((a, b) => a.order - b.order);
}
// "Portrait" in the Works tab means the "Portraits" series.
function seriesFor(name) {
  const n = clean(name);
  if (!n) return { series: '', seriesSlug: '' };
  const hit = series.find((s) => s.slug === slugify(n)) || series.find((s) => singular(s.title) === singular(n));
  if (hit) return { series: hit.title, seriesSlug: hit.slug };
  warn(`series "${n}" isn't on the Series tab — that work goes under Other works`);
  return { series: '', seriesSlug: '' };
}

const W = tab(wb, 'Works');
const c = {
  title: W.col('title'), year: W.col('year'), medium: W.col('medium'), dims: W.col('dimension', 'size'),
  price: W.col('price'), status: W.col('status'), image: W.col('image', 'filename', 'photo'),
  desc: W.col('description', 'about'), series: W.col('series'),
};
for (const k of ['title', 'image']) if (c[k] < 0) die(`the Works tab has no "${k}" column`);

const works = [];
for (const r of W.rows) {
  const title = noDot(clean(r[c.title]));
  if (!title) continue;
  const yearN = parseInt(clean(r[c.year]), 10);
  works.push({
    title,
    year: Number.isFinite(yearN) ? yearN : null,
    medium: noDot(clean(r[c.medium])),
    dimensions: clean(r[c.dims]),
    price: money(r[c.price], currency),
    status: status(r[c.status], title),
    filename: clean(r[c.image]),
    description: clean(r[c.desc]),
    ...seriesFor(r[c.series]),
  });
}
if (!works.length) die('the Works tab has no works (refusing to publish an empty site)');

const E = tab(wb, 'Exhibitions', false);
let exhibitions = null;
if (E) {
  const [cy, ct, cv, cc, cty] = [E.col('year'), E.col('title'), E.col('venue'), E.col('city'), E.col('type')];
  exhibitions = E.rows
    .filter((r) => clean(r[ct]))
    .map((r) => ({
      year: parseInt(clean(r[cy]), 10) || null,
      title: tidyQuotes(clean(r[ct])),
      venue: tidyQuotes(clean(r[cv])),
      city: clean(r[cc]),
      type: clean(r[cty]).toLowerCase() || 'group',
    }));
}

/* ---------- 4. Images from Drive (optional: needs GOOGLE_API_KEY + imagesFolderId) ---------- */
async function syncImages() {
  const key = process.env.GOOGLE_API_KEY;
  const folder = process.env.IMAGES_FOLDER_ID || cfg.imagesFolderId;
  if (!key || !folder) return;
  const have = new Set(await fs.readdir(ART));
  const need = new Set(works.map((w) => w.filename).filter((f) => f && !have.has(f)));
  if (!need.size) return;
  const q = encodeURIComponent(`'${folder}' in parents and trashed = false`);
  const list = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&pageSize=1000&key=${key}`);
  if (!list.ok) { warn(`couldn't list the Drive images folder (${list.status}) — new images skipped`); return; }
  const { files = [] } = await list.json();
  for (const f of files) {
    if (!need.has(f.name)) continue;
    const r = await fetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media&key=${key}`);
    if (!r.ok) { warn(`couldn't download ${f.name} (${r.status})`); continue; }
    if (!DRY) await fs.writeFile(path.join(ART, f.name), Buffer.from(await r.arrayBuffer()));
    console.log('  + image ' + f.name);
  }
}
await syncImages();

// Works whose photo isn't there are left off the site (with a warning), never a failed build.
const images = new Set(await fs.readdir(ART));
for (const w of works) {
  if (!w.filename) warn(`"${w.title}" has no image filename — left off the site`);
  else if (!images.has(w.filename)) warn(`"${w.title}" → image "${w.filename}" isn't in the images folder — left off the site`);
}

/* ---------- 5. Write ---------- */
const json = (v) => JSON.stringify(v, null, 2) + '\n';
const cfgPath = path.join(DATA, 'site.config.json');
const siteCfg = JSON.parse(await fs.readFile(cfgPath, 'utf8'));
if (exhibitions) siteCfg.exhibitions = exhibitions;

const out = [
  ['works.json', json(works)],
  ['series.json', json(series.map(({ order, ...s }) => s))],
  ['site.config.json', json(siteCfg)],
];
let changed = 0;
for (const [name, body] of out) {
  const p = path.join(DATA, name);
  const before = await fs.readFile(p, 'utf8').catch(() => '');
  if (before === body) continue;
  changed++;
  console.log(`  ~ ${name}`);
  if (!DRY) await fs.writeFile(p, body);
}

const shown = works.filter((w) => w.filename && images.has(w.filename)).length;
console.log(`\n✓ Sheet synced: ${shown} of ${works.length} works on the site, ${series.length} series, ${exhibitions?.length ?? 0} exhibitions.` +
  (changed ? ` ${changed} file(s) ${DRY ? 'would change' : 'updated'}.` : ' No changes.') +
  (warnings.length ? ` ${warnings.length} warning(s) above.` : ''));
