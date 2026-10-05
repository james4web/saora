// Post 4 reel: the demo site's Personalise panel cycling type pairings and palettes around one painting.
//   node style-reel.mjs   → style-reel.mp4 (1080×1920)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import FF from 'ffmpeg-static';

const HERE = new URL('.', import.meta.url).pathname, W = HERE + 'frames/style/';
fs.mkdirSync(W, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1. Record the panel in action (real time, 1440×900).
const steps = [
  ['pairing', 'white-cube', 'White Cube'], ['pairing', 'print-room', 'Print Room'], ['pairing', 'reading-room', 'Reading Room'], ['pairing', 'catalogue', 'Catalogue'],
  ['palette', 'gesso', 'Gesso'], ['palette', 'limestone', 'Limestone'], ['palette', 'umber', 'Umber'], ['palette', 'porcelain', 'Porcelain'],
  ['pairing', 'print-room', 'Print Room'], ['palette', 'gesso', 'Gesso'],
];
const b = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: W + 'raw', size: { width: 1440, height: 900 } } });
const page = await ctx.newPage();
const t0 = Date.now();
await page.goto('https://saora-collection.netlify.app/work/collioure/', { waitUntil: 'networkidle' });
await page.addStyleTag({ content: '#tap{position:fixed;z-index:99999;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(201,162,77,.35);border:3px solid #c9a24d;pointer-events:none;opacity:0;transition:opacity .12s} #tap.on{opacity:1}' });
await page.evaluate(() => { const t = document.createElement('div'); t.id = 'tap'; document.body.appendChild(t); });
// Start from the site's default look, with the panel open.
await page.evaluate(() => { const p = document.getElementById('spPanel'); if (p && p.dataset.collapsed === '1') p.querySelector('.sp-head').click(); });
await page.evaluate(() => document.fonts.ready); await sleep(1500);
const marks = [{ t: (Date.now() - t0) / 1000, label: 'start' }];
for (const [kind, id, label] of steps) {
  const sel = kind === 'pairing' ? `[data-sp-pairing="${id}"]` : `[data-sp-palette="${id}"]`;
  const bb = await page.locator(sel).boundingBox(), x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  await page.evaluate(([x, y]) => { const t = document.getElementById('tap'); t.style.left = x + 'px'; t.style.top = y + 'px'; t.classList.add('on'); }, [x, y]);
  await sleep(220); await page.mouse.click(x, y);
  marks.push({ t: (Date.now() - t0) / 1000, label, kind });
  await sleep(150); await page.evaluate(() => document.getElementById('tap').classList.remove('on'));
  await sleep(kind === 'palette' && id === 'gesso' && marks.length > 9 ? 2200 : 950);
}
await ctx.close(); await b.close();
const raw = fs.readdirSync(W + 'raw').filter((f) => f.endsWith('.webm')).map((f) => W + 'raw/' + f).sort((a, c) => fs.statSync(c).mtimeMs - fs.statSync(a).mtimeMs)[0];
fs.renameSync(raw, W + 'rec.webm');
fs.writeFileSync(W + 'marks.json', JSON.stringify(marks, null, 1));
console.log('recorded', marks.map((m) => m.label + '@' + m.t.toFixed(2)).join(' '));
