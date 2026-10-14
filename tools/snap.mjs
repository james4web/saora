#!/usr/bin/env node
/**
 * Regression snapshots: build each site locally and screenshot the pages a visitor sees,
 * so an engine change can be proved not to touch sites it shouldn't. Nothing is published.
 *
 *   node tools/snap.mjs --label before [--only adele,demo-folio]
 *   node tools/snap.mjs --label after
 *   node tools/snap.mjs --diff before after       compares the two sets, page by page
 *
 * Shots go to .snaps/<label>/<site>/<page>-<width>.png (git-ignored). Pages: home, the first
 * work page, and for multi-page layouts About and the first series page. Desktop and phone.
 * Motion is reduced so reveals don't vary between runs.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { args, allSites, siteFile, REPO } from './lib.mjs';
import { traitsFor } from '../engine/src/layout-traits.mjs';

const a = args();
const SNAPS = path.join(REPO, '.snaps');
const ENGINE = path.join(REPO, 'engine');
const sharp = createRequire(path.join(ENGINE, 'package.json'))('sharp');

if (a.diff) {
  const [x, y] = [a.diff, process.argv[process.argv.indexOf('--diff') + 2]];
  if (!y) { console.error('Usage: --diff <labelA> <labelB>'); process.exit(1); }
  let changed = 0;
  for (const site of fs.readdirSync(path.join(SNAPS, x))) {
    for (const f of fs.readdirSync(path.join(SNAPS, x, site))) {
      const A = path.join(SNAPS, x, site, f), B = path.join(SNAPS, y, site, f);
      if (!fs.existsSync(B)) { console.log(`? ${site}/${f}: missing in ${y}`); changed++; continue; }
      const [ia, ib] = await Promise.all([sharp(A).raw().toBuffer({ resolveWithObject: true }), sharp(B).raw().toBuffer({ resolveWithObject: true })]);
      if (ia.info.width !== ib.info.width || ia.info.height !== ib.info.height) {
        console.log(`✗ ${site}/${f}: size ${ia.info.width}×${ia.info.height} → ${ib.info.width}×${ib.info.height}`); changed++; continue;
      }
      let diff = 0;
      for (let i = 0; i < ia.data.length; i += ia.info.channels) {
        if (Math.abs(ia.data[i] - ib.data[i]) + Math.abs(ia.data[i + 1] - ib.data[i + 1]) + Math.abs(ia.data[i + 2] - ib.data[i + 2]) > 24) diff++;
      }
      const pct = (100 * diff) / (ia.info.width * ia.info.height);
      if (pct > 0.01) { console.log(`✗ ${site}/${f}: ${pct.toFixed(2)}% of pixels differ`); changed++; }
      else console.log(`✓ ${site}/${f}: identical`);
    }
  }
  console.log(changed ? `\n${changed} page(s) changed.` : '\nNo visual changes.');
  process.exit(changed ? 1 : 0);
}

if (!a.label) { console.error('Need --label <name> (or --diff a b)'); process.exit(1); }
const only = a.only ? String(a.only).split(',') : null;
const { chromium } = createRequire(path.join(REPO, 'marketing/motion/package.json'))('playwright');

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.pdf': 'application/pdf' };
function serve(dir) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let f = path.join(dir, p);
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, () => resolve(srv));
  });
}

const browser = await chromium.launch({ channel: 'chrome' });
for (const id of allSites().filter((x) => !only || only.includes(x))) {
  const conf = siteFile(id).read();
  const multi = traitsFor(conf.layout).series;
  try {
    execFileSync('npm', ['run', 'build:site'], { cwd: ENGINE, env: { ...process.env, SAORA_SITE: id }, stdio: 'pipe' });
  } catch (e) { console.log(`✗ ${id}: build failed\n${String(e.stdout || '').slice(-800)}`); continue; }
  const dist = path.join(ENGINE, 'dist');
  const works = fs.readdirSync(path.join(dist, 'work')).sort();
  const pages = { home: '/', work: `/work/${works[0]}/` };
  if (multi) {
    pages.about = '/about/';
    if (fs.existsSync(path.join(dist, 'series'))) pages.series = `/series/${fs.readdirSync(path.join(dist, 'series')).sort()[0]}/`;
  }
  const srv = await serve(dist);
  const port = srv.address().port;
  const out = path.join(SNAPS, a.label, id);
  fs.mkdirSync(out, { recursive: true });
  for (const [vpName, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const [name, url] of Object.entries(pages)) {
      await page.goto(`http://localhost:${port}${url}`, { waitUntil: 'load' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        // Lazy images only load near the viewport: make them eager, walk down the page, then wait
        // (capped, so one stuck image can't hang the run) and return to the top.
        document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
        for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
        const loaded = Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
        await Promise.race([loaded, new Promise((r) => setTimeout(r, 8000))]);
        scrollTo(0, 0);
      });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(out, `${name}-${vpName}.png`), fullPage: true });
    }
    await ctx.close();
  }
  srv.close();
  console.log(`✓ ${id}: ${Object.keys(pages).join(', ')}`);
}
await browser.close();
