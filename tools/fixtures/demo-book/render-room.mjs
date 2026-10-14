import { createRequire } from 'node:module';
const { chromium } = createRequire('/Users/jamesdoran/Desktop/claude-webflow/saora/marketing/motion/')('playwright');
const sharp = createRequire('/Users/jamesdoran/Desktop/claude-webflow/saora/engine/')('sharp');
import fs from 'node:fs';
const IMG = 'data:image/webp;base64,' + fs.readFileSync('/Users/jamesdoran/Desktop/claude-webflow/saora/template-lab/rack/img/krumau-1600.webp').toString('base64');
// A gallery wall seen straight on: the room is ~6.4 m wide in view and ~3.6 m to the ceiling line,
// so the 140 × 110 cm canvas hangs at true scale with its centre at 150 cm, the museum standard.
const W = 2400, H = 1350, PX_PER_CM = W / 520;
const floorY = Math.round(H * 0.84);
const pw = Math.round(140 * PX_PER_CM), ph = Math.round(110 * PX_PER_CM);
const centreY = floorY - Math.round(150 * PX_PER_CM);
const html = `<!doctype html><html><head><style>
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#e9e7e2}
  .wall{position:absolute;inset:0 0 ${H - floorY}px 0;
    background:
      radial-gradient(ellipse 34% 58% at 50% 34%, rgba(255,253,248,.95), rgba(255,253,248,0) 70%),
      radial-gradient(ellipse 80% 90% at 50% 40%, #f3f1ec 0%, #e6e3dd 62%, #d6d2cb 100%);}
  .skirting{position:absolute;left:0;right:0;top:${floorY - 10}px;height:10px;background:linear-gradient(#dcd8d1,#cfcac2)}
  .floor{position:absolute;left:0;right:0;top:${floorY}px;bottom:0;
    background:
      linear-gradient(180deg, rgba(0,0,0,.18), rgba(0,0,0,0) 22%),
      radial-gradient(ellipse 60% 120% at 50% 0%, #b9b4ab, #a39e95 70%, #959087);}
  .floor::after{content:'';position:absolute;inset:0;opacity:.28;
    background-image:repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 2px, transparent 2px 9px),
      repeating-linear-gradient(0deg, rgba(0,0,0,.04) 0 1px, transparent 1px 7px);}
  .reflect{position:absolute;left:${(W - pw) / 2}px;top:${floorY + 6}px;width:${pw}px;height:90px;
    background:radial-gradient(ellipse 50% 100% at 50% 0%, rgba(255,250,240,.10), transparent 70%);filter:blur(6px)}
  .art{position:absolute;left:${(W - pw) / 2}px;top:${centreY - ph / 2}px;width:${pw}px;height:${ph}px;
    background:url('${IMG}') center/cover;
    box-shadow: 0 1px 0 rgba(0,0,0,.25), 6px 14px 18px -6px rgba(0,0,0,.28), 26px 46px 60px -24px rgba(0,0,0,.22);}
  .art::after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);
    background:linear-gradient(180deg, rgba(255,250,240,.08), rgba(0,0,0,.06))}
  .label{position:absolute;left:${(W + pw) / 2 + 70}px;top:${centreY + 20}px;width:64px;height:40px;background:#f7f6f2;
    box-shadow:0 1px 2px rgba(0,0,0,.18)}
  .label::before,.label::after{content:'';position:absolute;left:8px;right:12px;height:3px;background:#b9b5ad;top:11px}
  .label::after{top:21px;right:24px}
  .vignette{position:absolute;inset:0;background:radial-gradient(ellipse 85% 85% at 50% 45%, transparent 55%, rgba(0,0,0,.16));}
</style></head><body><div class="wall"></div><div class="skirting"></div><div class="floor"></div><div class="reflect"></div>
<div class="art"></div><div class="label"></div><div class="vignette"></div></body></html>`;
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: W, height: H } });
await p.setContent(html, { waitUntil: 'load' });
await p.waitForTimeout(500);
const buf = await p.screenshot();
await sharp(buf).webp({ quality: 84 }).toFile('/Users/jamesdoran/Desktop/claude-webflow/saora/tools/fixtures/demo-book/install-krumau.webp');

await b.close();
console.log('ok', pw, ph);
