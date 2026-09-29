import fs from 'node:fs';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
const sharp = createRequire('/Users/jamesdoran/Desktop/claude-webflow/saora/engine/')('sharp');
const HERE = new URL('..', import.meta.url).pathname;
const FONTS = 'file:///Users/jamesdoran/Desktop/claude-webflow/saora/site-redesign/fonts/';
const FACES = `@font-face{font-family:Playfair;font-weight:500 700;src:url(${FONTS}playfair-display-500-600-700.woff2)}
@font-face{font-family:Lato;font-weight:400;src:url(${FONTS}lato-400.woff2)}@font-face{font-family:Lato;font-weight:700;src:url(${FONTS}lato-700.woff2)}
@font-face{font-family:Corm;font-weight:500;src:url(${FONTS}cormorant-garamond-500.woff2)}*{margin:0;box-sizing:border-box}`;
// Phone window: where the recording sits (inside Instagram's safe zone).
const X = 249, Y = 300, WW = 582, WH = 1260, R = 40;
const frame = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">
  <path fill="#0f0f0e" fill-rule="evenodd" d="M0 0H1080V1920H0Z M${X + R} ${Y}H${X + WW - R}A${R} ${R} 0 0 1 ${X + WW} ${Y + R}V${Y + WH - R}A${R} ${R} 0 0 1 ${X + WW - R} ${Y + WH}H${X + R}A${R} ${R} 0 0 1 ${X} ${Y + WH - R}V${Y + R}A${R} ${R} 0 0 1 ${X + R} ${Y}Z"/>
  <rect x="${X - 1.5}" y="${Y - 1.5}" width="${WW + 3}" height="${WH + 3}" rx="${R + 1.5}" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="3"/></svg>`;
await sharp(Buffer.from(frame)).png().toFile(HERE + 'reel/frame.png');

const caps = ['Your art website.<br>Updated from your phone.', 'Photograph the painting.', 'Straighten it in seconds.', 'Name it. Price it.', 'Press Publish.', 'It’s on your site.'];
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await (await b.newContext({ viewport: { width: 1080, height: 300 } })).newPage();
for (const [i, c] of caps.entries()) {
  await p.setContent(`<style>${FACES}body{width:1080px;height:300px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:34px;background:transparent}
    h1{font:600 60px/1.12 Playfair;color:#f5f3ee;text-align:center;letter-spacing:-.01em}</style><h1>${c}</h1>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: HERE + `reel/cap${i + 1}.png`, omitBackground: true });
}
await p.setViewportSize({ width: 1080, height: 1920 });
await p.setContent(`<style>${FACES}body{width:1080px;height:1920px;background:#0f0f0e;color:#f5f3ee;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:Lato;padding-bottom:120px}
  .s{width:220px;height:220px;border-radius:50%;background:#16140F;border:2px solid rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font:500 150px/1 Corm;padding-bottom:14px;margin-bottom:64px}
  h1{font:600 76px/1.08 Playfair;letter-spacing:-.02em;margin-bottom:34px}
  .g{font:700 30px/1 Lato;letter-spacing:3px;text-transform:uppercase;color:#c9a24d;margin-bottom:26px}
  .h{font:400 34px/1 Lato;color:#a9a7a0}</style>
  <div class="s">S</div><h1>Portfolio websites<br>for artists.</h1><div class="g">Free preview at saora.co</div><div class="h">@hello.saora</div>`);
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: HERE + 'reel/end.png' });
await b.close();
console.log('ok');
