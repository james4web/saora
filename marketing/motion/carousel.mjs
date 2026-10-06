// "Six things you'll never do again": square Instagram carousel (1080×1080), rendered from HTML.
//   node carousel.mjs → ~/Desktop/saora-instagram/posts/05-never-again-0N.jpg
import fs from 'node:fs';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
const sharp = createRequire('/Users/jamesdoran/Desktop/claude-webflow/saora/engine/')('sharp');

const HERE = new URL('.', import.meta.url).pathname;
const OUT = '/Users/jamesdoran/Desktop/saora-instagram/posts/';
const F = 'file://' + HERE + '../../site-redesign/fonts/';
const A = (f) => 'file://' + HERE + 'assets/' + f;
const CROP = 'file:///Users/jamesdoran/Desktop/claude-design-workflow/1-photograph-and-straighten.png';

const css = `
@font-face{font-family:Playfair;font-weight:500 700;src:url(${F}playfair-display-500-600-700.woff2)}
@font-face{font-family:Lato;font-weight:400;src:url(${F}lato-400.woff2)}@font-face{font-family:Lato;font-weight:700;src:url(${F}lato-700.woff2)}
@font-face{font-family:Corm;font-weight:500;src:url(${F}cormorant-garamond-500.woff2)}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1080px;background:#0f0f0e;color:#f5f3ee;font-family:Lato;position:relative;overflow:hidden}
.pad{position:absolute;inset:0;padding:76px 80px 70px;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:baseline}
.mark{font:500 40px/1 Corm}
.n{font:700 22px/1 Lato;letter-spacing:3px;color:#c9a24d}
.never{font:700 22px/1 Lato;letter-spacing:4px;text-transform:uppercase;color:#a9a7a0;margin:40px 0 18px}
h2{font:600 70px/1.08 Playfair;letter-spacing:-.02em;position:relative;display:inline;
   background:linear-gradient(#c9a24d,#c9a24d) no-repeat 0 58%/100% 6px;padding:0 4px;margin-left:-4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.sub{font:400 34px/1.4 Lato;color:#cfcdc6;margin-top:30px;max-width:30ch}
.sub b{color:#f5f3ee;font-weight:700}
.vis{margin-top:auto}
.shadow{box-shadow:0 30px 70px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.1)}
.card{border-radius:16px;overflow:hidden;background:#1a1a17}
`;
const top = (n) => `<div class="top"><span class="mark">Saora</span><span class="n">${n}</span></div>`;
const slide = (n, head, sub, vis) => `<div class="pad">${top(n)}<div class="never">Never again</div><div><h2>${head}</h2></div><p class="sub">${sub}</p><div class="vis">${vis}</div></div>`;

const slides = {
  '01': `<img src="${A('oconor-corn.jpg')}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 35%">
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,15,14,.15) 0%,rgba(15,15,14,.35) 40%,rgba(15,15,14,.94) 78%)"></div>
    <div class="pad"><div class="top"><span class="mark">Saora</span><span></span></div>
      <div style="margin-top:auto"><div style="font:600 104px/1.02 Playfair;letter-spacing:-.025em">Six things you’ll<br><span style="color:#c9a24d">never do again.</span></div>
      <div style="font:700 24px/1 Lato;letter-spacing:3px;color:#c9a24d;margin-top:40px">SWIPE →</div></div></div>`,

  '02': slide('01 / 06', 'Resize photos<br>for the web.', 'Every image is <b>optimised automatically.</b> Sharp, and fast on every phone.',
    `<div style="display:flex;align-items:baseline;gap:30px;font:600 120px/1 Playfair;letter-spacing:-.03em">
       <span style="color:#6f6d67;text-decoration:line-through;text-decoration-thickness:6px;text-decoration-color:#6f6d67">8.4<small style="font-size:56px"> MB</small></span>
       <span style="font:400 64px/1 Lato;color:#c9a24d">→</span>
       <span>0.18<small style="font-size:56px;color:#a9a7a0"> MB</small></span></div>`),

  '03': slide('02 / 06', 'Wrestle with SEO.', 'Every painting gets <b>its own page, ready for Google.</b> Titles, descriptions and share previews, done for you.',
    `<div class="card shadow" style="background:#f7f7f5;color:#202124;padding:30px 34px;font-family:Arial,Helvetica,sans-serif;border-radius:14px">
       <div style="display:flex;align-items:center;gap:14px;margin-bottom:12px"><span style="width:34px;height:34px;border-radius:50%;background:#16140F;color:#f5f3ee;display:flex;align-items:center;justify-content:center;font:500 22px/1 Corm">S</span>
       <span style="font-size:20px;line-height:1.3">Maren Holt<br><span style="color:#4d5156;font-size:17px">your-name.com › work › collioure</span></span></div>
       <div style="font-size:30px;color:#1a0dab;margin-bottom:8px">Collioure, 2023 – Maren Holt</div>
       <div style="font-size:19px;color:#4d5156;line-height:1.5">Watercolour on paper, 36 × 45 cm. From the series Ports &amp; Harbours. Available, €650.</div></div>`),

  '04': slide('03 / 06', 'Edit photos<br>on a laptop.', 'Photograph the painting. <b>Saora Studio straightens and crops it</b> for you.',
    `<div style="height:370px;overflow:hidden;display:flex;justify-content:center"><img class="shadow" src="${CROP}" style="width:330px;border-radius:30px;object-fit:cover;object-position:top;height:720px;margin-top:-40px"></div>`),

  '05': slide('04 / 06', 'Wait for a developer<br>to make a change.', 'Add new work, change a price, mark it sold. <b>From your phone, any time.</b>',
    `<div style="height:340px;overflow:hidden;display:flex;justify-content:center"><img class="shadow" src="${A('phone.jpg')}" style="width:330px;border-radius:30px;object-fit:cover;object-position:top;height:720px"></div>`),

  '06': slide('05 / 06', 'Build a website<br>from scratch.', 'A <b>beautiful template, ready to go,</b> personalised to your taste.',
    `<div style="position:relative;height:330px">
       <img class="shadow" src="${A('editorial.jpg')}" style="position:absolute;left:0;top:30px;width:430px;border-radius:12px;transform:rotate(-3deg)">
       <img class="shadow" src="${A('gallery.jpg')}" style="position:absolute;right:0;top:20px;width:430px;border-radius:12px;transform:rotate(3deg)">
       <img class="shadow" src="${A('collection.jpg')}" style="position:absolute;left:230px;top:80px;width:460px;border-radius:12px">
     </div>`),

  '07': slide('06 / 06', 'Pay commission<br>on a sale.', 'Buyers enquire with you directly. <b>Saora never takes a cut.</b>',
    `<div style="font:600 230px/0.9 Playfair;letter-spacing:-.04em;color:#c9a24d">0%</div>`),

  '08': `<div class="pad" style="align-items:center;justify-content:center;text-align:center">
      <div style="width:150px;height:150px;border-radius:50%;background:#16140F;border:2px solid rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font:500 104px/1 Corm;padding-bottom:10px;margin-bottom:50px">S</div>
      <div style="font:600 100px/1.04 Playfair;letter-spacing:-.025em">Make art,<br><span style="color:#c9a24d">not websites.</span></div>
      <div style="font:400 34px/1.5 Lato;color:#cfcdc6;margin-top:44px">€200 a year · No commission</div>
      <div style="font:700 24px/1 Lato;letter-spacing:3px;color:#c9a24d;margin-top:40px">FREE PREVIEW WITH YOUR OWN WORK</div>
      <div style="font:700 44px/1 Lato;margin-top:22px">saora.co</div>
      <div style="font:400 28px/1 Lato;color:#a9a7a0;margin-top:14px">@hello.saora</div></div>`,
};

const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await (await b.newContext({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 })).newPage();
for (const [k, body] of Object.entries(slides)) {
  const f = HERE + `frames/carousel-${k}.html`;
  fs.mkdirSync(HERE + 'frames', { recursive: true });
  fs.writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
  await p.goto('file://' + f);
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  await sharp(await p.screenshot()).resize(1080, 1080, { kernel: 'lanczos3' }).jpeg({ quality: 92, mozjpeg: true }).toFile(OUT + `05-never-again-${k}.jpg`);
}
await b.close();
console.log('ok');
