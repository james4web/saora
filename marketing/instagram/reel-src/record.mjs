// Record the Studio flow for the Instagram reel (demo data, phone size, no captions; they're added later).
import fs from 'node:fs';
import { chromium } from 'playwright';
const HERE = new URL('..', import.meta.url).pathname;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Painting corners in the staged wall photo (same maths as design-shots.mjs).
const W = 1500, H = 2000, TILT = -1.2, PW = 1000, ph = Math.round(1000 * 4185 / 5184);
const b = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await b.newContext({ viewport: { width: 780, height: 1688 }, recordVideo: { dir: HERE + 'reel/raw', size: { width: 780, height: 1688 } } });
await ctx.addInitScript(() => {
  if (location.pathname.startsWith('/studio') && !sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem('saora-studio-lang', 'en'); localStorage.setItem('saora-studio-ui', JSON.stringify({ view: 'grid' })); sessionStorage.setItem('seeded', '1'); }
  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.style.zoom = '2';
    const st = document.createElement('style'); st.textContent = '#spPanel{display:none!important} #tap{position:fixed;z-index:99999;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(201,162,77,.35);border:3px solid #c9a24d;pointer-events:none;opacity:0;transform:scale(.6);transition:opacity .15s,transform .2s} #tap.on{opacity:1;transform:scale(1)}';
    document.head.appendChild(st); const t = document.createElement('div'); t.id = 'tap'; document.documentElement.appendChild(t);
  });
});
const page = await ctx.newPage();
const t0 = Date.now(); const marks = {}; const mark = (k) => { marks[k] = (Date.now() - t0) / 1000; };
const ring = (x, y, on) => page.evaluate(([x, y, on]) => { const t = document.getElementById('tap'); if (!t) return; t.style.left = x / 2 + 'px'; t.style.top = y / 2 + 'px'; t.classList.toggle('on', on); }, [x, y, on]);
async function tap(sel, after = 500) {
  const el = page.locator(sel).locator('visible=true').first(); await el.scrollIntoViewIfNeeded();
  const bb = await el.boundingBox(), x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  await ring(x, y, true); await sleep(300); await page.mouse.click(x, y); await sleep(120); await ring(x, y, false); await sleep(after);
}
async function drag(i, tx, ty) {
  const h = await page.locator('.crop-h').nth(i).boundingBox(), x = h.x + h.width / 2, y = h.y + h.height / 2;
  await ring(x, y, true); await sleep(160); await page.mouse.move(x, y); await page.mouse.down();
  // html zoom 2 doubles drag distance, so the mouse moves half as far as the handle should.
  for (let s = 1; s <= 12; s++) { const nx = x + ((tx - x) * s) / 12, ny = y + ((ty - y) * s) / 12; await page.mouse.move(x + (nx - x) / 2, y + (ny - y) / 2); await ring(nx, ny, true); await sleep(22); }
  await page.mouse.up(); await ring(tx, ty, false); await sleep(160);
}
await page.goto('http://localhost:3468/studio/#works', { waitUntil: 'networkidle' });
await page.waitForFunction(() => [...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight).every((i) => i.complete && i.naturalWidth), null, { timeout: 30000 });
mark('works'); await sleep(2300);
mark('add'); await tap('a[href="#add"]', 700);
const fc = page.waitForEvent('filechooser'); await tap('#shutter', 0); await (await fc).setFiles(HERE + 'collioure-wall.jpg'); await sleep(900);
mark('crop');
const img = await page.locator('.crop-stage img').boundingBox();
const t = (TILT * Math.PI) / 180, cx = W / 2, cy = H * 0.46;
const C = [[-PW / 2, -ph / 2], [PW / 2, -ph / 2], [PW / 2, ph / 2], [-PW / 2, ph / 2]].map(([x, y]) => [(cx + x * Math.cos(t) - y * Math.sin(t)) / W, (cy + x * Math.sin(t) + y * Math.cos(t)) / H]);
for (let i = 0; i < 4; i++) await drag(i, img.x + C[i][0] * img.width, img.y + C[i][1] * img.height);
await sleep(500); await tap('#aUse', 900);
mark('name');
await tap('#aTitle', 150); await page.keyboard.type('Collioure', { delay: 70 });
await tap('#aPrice', 150); await page.keyboard.type('650', { delay: 110 }); await sleep(600);
await tap('#aSave', 1300);
mark('publish'); await tap('#bPublish', 0);
await page.waitForFunction(() => /Live on your site/i.test(document.body.innerText), null, { timeout: 15000 }); await sleep(1600);
mark('siteStart');
await page.goto('https://saora-collection.netlify.app/work/collioure/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready); await sleep(300);
mark('siteLoaded'); await sleep(1800);
await page.mouse.wheel(0, 700); await sleep(1800);
mark('end');
await ctx.close(); await b.close();
const vid = fs.readdirSync(HERE + 'reel/raw').filter((f) => f.endsWith('.webm')).map((f) => HERE + 'reel/raw/' + f).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
fs.renameSync(vid, HERE + 'reel/rec.webm');
fs.writeFileSync(HERE + 'reel/marks.json', JSON.stringify(marks, null, 1));
console.log(marks);
