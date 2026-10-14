#!/usr/bin/env node
/**
 * Create a real Saora Studio from a local fixture (tools/fixtures/<id>.json), so a demo built locally with
 * tools/serve-fixture.mjs can go live. Uploads every work photo, installation view and the CV, then
 * creates the studio with its works, series intros, words and look in one go. Refuses if the studio exists.
 *
 *   node tools/seed-fixture.mjs --site demo-book [--publish]
 *
 * Run it after the site's settings file exists; then tools/new-site.mjs adds Netlify (it keeps this studio).
 */
import fs from 'node:fs';
import path from 'node:path';
import { args, studio, uploadPhoto, siteFile, REPO } from './lib.mjs';

const a = args();
const id = String(a.site || '');
const fix = path.join(REPO, 'tools/fixtures', `${id}.json`);
if (!id || !fs.existsSync(fix)) { console.error('Need --site <id> with tools/fixtures/<id>.json'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(fix, 'utf8'));
const conf = siteFile(id).read();

try { await studio('GET', '/api/studio', undefined, id); console.error(`✗ ${id} already has a studio. Nothing changed.`); process.exit(1); } catch {}

// The file behind a fixture URL like /api/photo/<id>/<file>: the fixture's own folder, then "_photos".
const fileFor = (u) => {
  const name = u.split('/').pop();
  return [path.join(REPO, 'tools/fixtures', id, name), data._photos && path.join(REPO, data._photos, name)].find((p) => p && fs.existsSync(p));
};

// The artist record first, so the studio knows its site.
await studio('PUT', '/api/admin/site', { id, name: conf.artist.name, url: conf.url || '', lang: conf.language === 'es' ? 'es' : 'en' });

const works = [];
for (const w of data.works) {
  const f = fileFor(w.img);
  if (!f) { console.error(`✗ no photo for ${w.title}`); process.exit(1); }
  const up = await uploadPhoto(id, f);
  works.push({ ...w, img: up.img, orig: up.img, thumb: up.thumb, desc: w.desc || '', draft: false, hidden: false });
  process.stdout.write('.');
}
const about = { ...data.about };
about.installs = [];
for (const v of data.about.installs || []) {
  const up = await uploadPhoto(id, fileFor(v.img));
  about.installs.push({ ...v, img: up.img });
}
if (data.about.cv) {
  const pdf = fs.readFileSync(fileFor(data.about.cv));
  about.cv = (await studio('POST', '/api/photo', pdf, id, 'application/pdf')).url;
}
console.log(`\n• uploaded ${works.length} works, ${about.installs.length} installation view(s)${about.cv ? ', CV' : ''}`);

await studio('PUT', '/api/studio', { init: {
  artist: conf.artist.name.split(' ')[0], artistFull: conf.artist.name, location: conf.artist.location || '',
  ...about,
  seriesMeta: data.series || [],
  works,
  appearance: data.appearance,
} }, id);
console.log(`✓ ${id}: studio created`);
if (a.publish) { const r = await studio('POST', '/api/publish', undefined, id); console.log(`✓ published ${r.publishId} (build hook called: ${r.building})`); }
