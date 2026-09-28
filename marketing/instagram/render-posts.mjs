// Instagram posts for @hello.saora, rendered from HTML in Saora's brand. 1080×1350 (4:5).
import fs from 'node:fs';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
const sharp = createRequire('/Users/jamesdoran/Desktop/claude-webflow/saora/engine/')('sharp');
const HERE = new URL('..', import.meta.url).pathname;
const FONTS = 'file:///Users/jamesdoran/Desktop/claude-webflow/saora/site-redesign/fonts/';
const OUT = '/Users/jamesdoran/Desktop/saora-instagram/posts/';
const img = (f) => 'file://' + HERE + f;

const css = `
@font-face{font-family:Playfair;font-weight:500 700;src:url(${FONTS}playfair-display-500-600-700.woff2)}
@font-face{font-family:Lato;font-weight:400;src:url(${FONTS}lato-400.woff2)}
@font-face{font-family:Lato;font-weight:700;src:url(${FONTS}lato-700.woff2)}
@font-face{font-family:Corm;font-weight:500;src:url(${FONTS}cormorant-garamond-500.woff2)}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#0f0f0e;color:#f5f3ee;font-family:Lato;position:relative;overflow:hidden}
.pad{position:absolute;inset:0;padding:84px 84px 76px;display:flex;flex-direction:column}
.mark{font:500 44px/1 Corm;letter-spacing:.01em}
.top{display:flex;justify-content:space-between;align-items:baseline}
.eyebrow{font:700 20px/1 Lato;letter-spacing:3px;text-transform:uppercase;color:#c9a24d}
h1{font:600 76px/1.04 Playfair;letter-spacing:-.02em;margin-bottom:26px}
h2{font:600 64px/1.06 Playfair;letter-spacing:-.02em;margin-bottom:20px}
.sub{font:400 31px/1.45 Lato;color:#cfcdc6;max-width:26ch}
.foot{font:700 22px/1 Lato;letter-spacing:2px;text-transform:uppercase;color:#a9a7a0}
.win{border-radius:14px;overflow:hidden;background:#1a1a17;box-shadow:0 30px 70px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.08)}
.bar{height:34px;background:#23231f;display:flex;align-items:center;gap:9px;padding:0 16px}
.bar i{width:11px;height:11px;border-radius:50%;background:#4a4a44}
.win img{display:block;width:100%}
.n{font:500 26px/1 Lato;color:#c9a24d;letter-spacing:2px;margin-bottom:18px}
.swipe{font:700 22px/1 Lato;letter-spacing:2px;text-transform:uppercase;color:#c9a24d}
`;
const win = (f, w) => `<div class="win" style="width:${w}px"><div class="bar"><i></i><i></i><i></i></div><img src="${img(f)}"></div>`;
const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;

const posts = {
  '01-what-saora-is': page(`<div class="pad">
    <div class="top"><span class="mark">Saora</span><span class="foot">saora.co</span></div>
    <div style="margin:96px -200px 0 0">${win('ig/workpage.png', 1110)}</div>
    <div style="margin-top:auto">
      <h1>Portfolio websites for artists.</h1>
      <p class="sub">You make the work. We build the site and look after it.</p>
    </div></div>`),
  '02a-templates-cover': page(`<div class="pad">
    <div class="top"><span class="mark">Saora</span><span class="eyebrow">Templates</span></div>
    <div style="position:relative;height:640px;margin-top:70px">
      <div style="position:absolute;left:-10px;top:0;transform:rotate(-3deg)">${win('ig/editorial.png', 600)}</div>
      <div style="position:absolute;right:-10px;top:40px;transform:rotate(2.5deg)">${win('ig/sidebar.png', 600)}</div>
      <div style="position:absolute;left:150px;top:230px">${win('ig/collection.png', 620)}</div>
    </div>
    <div style="margin-top:auto">
      <h1>Three ways to hang a show.</h1>
      <p class="sub" style="margin-bottom:34px">Each one designed around the artwork.</p>
      <span class="swipe">Swipe →</span>
    </div></div>`),
};
const tpl = [
  ['02b-editorial', 'ig/editorial.png', '01', 'Editorial', 'Warm, serif, classic. A quiet gallery feel for figurative and traditional work.'],
  ['02c-gallery', 'ig/sidebar.png', '02', 'Gallery', 'Pure white, modern, side navigation. The room disappears, the art stays.'],
  ['02d-collection', 'ig/collection.png', '03', 'Collection', 'Dark, dramatic, organised in series. Made for a career’s worth of work.'],
];
for (const [name, shot, n, title, text] of tpl) posts[name] = page(`<div class="pad">
  <div class="top"><span class="mark">Saora</span><span class="eyebrow">Templates</span></div>
  <div style="margin:96px -200px 0 0">${win(shot, 1110)}</div>
  <div style="margin-top:auto">
    <div class="n">${n} / 03</div>
    <h2>${title}</h2>
    <p class="sub" style="max-width:30ch">${text}</p>
  </div></div>`);

const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await (await b.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 })).newPage();
fs.mkdirSync(OUT, { recursive: true });
for (const [name, html] of Object.entries(posts)) {
  const f = HERE + 'ig/' + name + '.html'; fs.writeFileSync(f, html);
  await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  const buf = await p.screenshot();
  await sharp(buf).resize(1080, 1350, { kernel: 'lanczos3' }).jpeg({ quality: 92, mozjpeg: true }).toFile(OUT + name + '.jpg');
}
await b.close();
console.log(fs.readdirSync(OUT).join('\n'));
