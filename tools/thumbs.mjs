#!/usr/bin/env node
/**
 * Give every work in an artist's studio a small thumbnail (for studios made before thumbnails existed).
 *   node tools/thumbs.mjs --site studio-test
 */
import { args, studio, admin, sharp } from './lib.mjs';

const a = args();
if (!a.site) { console.error('--site ?'); process.exit(1); }
const doc = await studio('GET', '/api/studio', undefined, a.site);
let made = 0;
for (const w of doc.works) {
  if (w.thumb || !w.img) continue;
  const r = await fetch(admin().url + w.img);
  const small = await sharp()(Buffer.from(await r.arrayBuffer())).resize({ width: 640, height: 640, fit: 'inside' }).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  w.thumb = (await studio('POST', '/api/photo', small, a.site, 'image/jpeg')).url;
  made++;
}
if (made) await studio('PUT', '/api/studio', { rev: doc.rev, works: doc.works, appearance: doc.appearance }, a.site);
console.log(`✓ ${a.site}: ${made} thumbnails made (${doc.works.length - made} already had one).`);
