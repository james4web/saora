// Compose post 4 from frames/style/rec.webm: full page + title close-up, captions, labels, end card.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import FF from 'ffmpeg-static';

const HERE = new URL('.', import.meta.url).pathname, W = HERE + 'frames/style/';
const marks = JSON.parse(fs.readFileSync(W + 'marks.json', 'utf8'));
const OFF = -1.87;                        // video time = recorder clock + OFF (measured from palette switches)
const at = (label, n = 0) => marks.filter((m) => m.label === label)[n].t + OFF + 0.05;
const S = marks[0].t + OFF + 0.05, E = marks[marks.length - 1].t + OFF + 2.0;   // trim
const o = (t) => +(t - S).toFixed(3);       // output time
const T = o(E);

// Layout (1080×1920): headline 170–330, full page window, close-up window. All inside Instagram's safe zone.
const FULL = { x: 80, y: 380, w: 920, h: 575 }, ZOOM = { x: 80, y: 1010, w: 920, h: 522 }, BAR = 30, R = 22;
const CROP = { x: 880, y: 125, w: 520, h: 295 };

const FONTS = 'file://' + HERE + '../../site-redesign/fonts/';
const css = `@font-face{font-family:Playfair;font-weight:500 700;src:url(${FONTS}playfair-display-500-600-700.woff2)}
@font-face{font-family:Lato;font-weight:400;src:url(${FONTS}lato-400.woff2)}@font-face{font-family:Lato;font-weight:700;src:url(${FONTS}lato-700.woff2)}
@font-face{font-family:Corm;font-weight:500;src:url(${FONTS}cormorant-garamond-500.woff2)}*{margin:0;box-sizing:border-box}body{background:transparent}`;
const win = (r) => `<div style="position:absolute;left:${r.x}px;top:${r.y - BAR}px;width:${r.w}px;height:${r.h + BAR}px;border-radius:${R}px;box-shadow:0 30px 70px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.1);background:#23221e"><div style="height:${BAR}px;display:flex;align-items:center;gap:9px;padding:0 16px">${'<i style="width:10px;height:10px;border-radius:50%;background:#4a4944;display:block"></i>'.repeat(3)}</div></div>`;

const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
const shot = async (html, file, w = 1080, h = 1920) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>${css}</style>${html}`); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: W + file, omitBackground: true }); };

// Background with window chrome (the videos are laid on top of the window areas).
await shot(`<div style="position:absolute;inset:0;background:#0f0f0e"></div>${win(FULL)}${win(ZOOM)}
  <div style="position:absolute;left:${ZOOM.x}px;top:${ZOOM.y - BAR + 7}px;width:${ZOOM.w}px;text-align:center;font:700 15px/1 Lato;letter-spacing:3px;color:#8a8883">CLOSE-UP</div>`, 'bg.png');
// Headlines
const heads = [['Same painting.', 'Four type pairings.'], ['Same painting.', 'Four palettes.'], ['Every look,', 'designed.']];
for (const [i, [a, g]] of heads.entries()) await shot(`<div style="position:absolute;left:80px;top:168px;font:600 76px/1.08 Playfair;color:#f5f3ee;letter-spacing:-.02em">${a}<br><span style="color:#c9a24d">${g}</span></div>`, `head${i}.png`, 1080, 360);
// Labels (current choice), sitting on the close-up window
const labels = [...new Set(marks.slice(1).map((m) => m.label))];
for (const l of labels) {
  const kind = ['Gesso', 'Limestone', 'Umber', 'Porcelain'].includes(l) ? 'Palette' : 'Type';
  await shot(`<div style="position:absolute;left:${ZOOM.x + 24}px;top:${ZOOM.y + ZOOM.h - 84}px;padding:14px 22px;border-radius:40px;background:rgba(15,15,14,.88);color:#f5f3ee;display:flex;gap:14px;align-items:baseline;box-shadow:0 10px 30px rgba(0,0,0,.35)">
    <span style="font:700 18px/1 Lato;letter-spacing:3px;color:#c9a24d;text-transform:uppercase">${kind}</span><span style="font:600 34px/1 Playfair">${l}</span></div>`, `lab-${l.replace(/ /g, '')}.png`);
}
// End card
await shot(`<div style="position:absolute;inset:0;background:#0f0f0e;color:#f5f3ee;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding-bottom:140px">
  <div style="width:200px;height:200px;border-radius:50%;background:#16140F;border:2px solid rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font:500 136px/1 Corm;padding-bottom:12px;margin-bottom:60px">S</div>
  <div style="font:600 70px/1.1 Playfair;letter-spacing:-.02em;margin-bottom:36px">Your free preview comes<br>with a link to try them all.</div>
  <div style="font:700 64px/1 Lato;margin-bottom:22px">saora.co</div><div style="font:400 34px/1 Lato;color:#a9a7a0">@hello.saora</div></div>`, 'end.png');
await b.close();

// Timeline
const hw = [[0, o(at('Gesso'))], [o(at('Gesso')), o(at('Print Room', 1))], [o(at('Print Room', 1)), T]];
const lab = marks.slice(1).map((m, i, a) => [m.label, o(m.t + OFF + 0.05), i + 1 < a.length ? o(a[i + 1].t + OFF + 0.05) : T]);
lab.unshift([marks[1].label, 0, lab[0][1]]); lab[0][0] = null; // nothing before the first click
const inputs = ['-i', W + 'rec.webm', '-i', W + 'bg.png', ...[0, 1, 2].flatMap((i) => ['-i', W + `head${i}.png`])];
const labFiles = lab.filter((x) => x[0]).map((x) => W + `lab-${x[0].replace(/ /g, '')}.png`);
labFiles.forEach((f) => inputs.push('-i', f));
inputs.push('-loop', '1', '-framerate', '30', '-t', '3', '-i', W + 'end.png');
let f = `[0:v]trim=${S}:${E},setpts=PTS-STARTPTS,fps=30,split[a][b];[a]scale=${FULL.w}:${FULL.h}:flags=lanczos[full];[b]crop=${CROP.w}:${CROP.h}:${CROP.x}:${CROP.y},scale=${ZOOM.w}:${ZOOM.h}:flags=lanczos[zoom];`;
f += `[1:v]loop=-1:1:0,trim=0:${T},fps=30,setpts=PTS-STARTPTS[bg];[bg][full]overlay=${FULL.x}:${FULL.y}:shortest=1[v0];[v0][zoom]overlay=${ZOOM.x}:${ZOOM.y}[v1];`;
let v = 'v1', k = 2;
hw.forEach(([a, c], i) => { f += `[${v}][${2 + i}:v]overlay=0:0:enable='between(t,${a},${c - 0.001})'[v${k}];`; v = 'v' + k++; });
lab.filter((x) => x[0]).forEach(([, a, c], i) => { f += `[${v}][${5 + i}:v]overlay=0:0:enable='between(t,${a},${c - 0.001})'[v${k}];`; v = 'v' + k++; });
const endIdx = 5 + labFiles.length;
f += `[${endIdx}:v]scale=1080:1920,fps=30,format=rgba[e];[${v}]format=rgba[m];[m][e]concat=n=2:v=1,format=yuv420p[out]`;
fs.writeFileSync(W + 'filter.txt', f);
execFileSync(FF, ['-loglevel', 'error', '-y', ...inputs, '-filter_complex_script', W + 'filter.txt', '-map', '[out]', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-r', '30', '-movflags', '+faststart', '-an', HERE + 'style-reel.mp4']);
console.log('style-reel.mp4', (T + 3).toFixed(1) + 's');
