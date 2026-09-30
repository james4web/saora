// Render saora-mg.html to video, frame by frame (deterministic, 30fps, 1080×1920).
//   node render.mjs                  → saora-motion.mp4
//   STILLS=1,3.5,7 node render.mjs   → frames/still-<t>.jpg for review
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import FF from 'ffmpeg-static';

const HERE = new URL('.', import.meta.url).pathname;
const FPS = 30, OUT = HERE + 'saora-motion.mp4';
const stills = process.env.STILLS ? process.env.STILLS.split(',').map(Number) : null;

const b = await chromium.launch({ channel: 'chrome', headless: true });
const page = await (await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 })).newPage();
await page.goto('file://' + HERE + 'saora-mg.html');
await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
const duration = await page.evaluate(() => window.DURATION);

if (stills) {
  fs.mkdirSync(HERE + 'frames', { recursive: true });
  for (const t of stills) {
    await page.evaluate((t) => renderAt(t), t);
    await page.screenshot({ path: `${HERE}frames/still-${t}.jpg`, type: 'jpeg', quality: 85 });
  }
  console.log('stills:', stills.join(', '));
} else {
  const ff = spawn(FF, ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'slow', '-movflags', '+faststart', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(duration * FPS);
  for (let f = 0; f < n; f++) {
    await page.evaluate((t) => renderAt(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(`${n} frames → ${OUT}`);
}
await b.close();
