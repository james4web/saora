#!/usr/bin/env node
/**
 * The demo's installation view: the real painting, pixel for pixel, hung on an empty gallery wall.
 * The wall (gallery-wall.webp) is an AI-generated empty room from ChatGPT (James, Oct 2026); the
 * artwork is never generated, only placed. Credited on the site as an illustration for the demo.
 *
 *   node tools/fixtures/demo-book/composite-install.mjs
 *
 * Scale: the skirting line (y = 721 of 941 in the source) is the floor and the visible wall is
 * taken as about 2.9 m high, so the 140 × 110 cm canvas is hung at true size, centred 150 cm up.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const { chromium } = createRequire(path.join(REPO, 'marketing/motion/package.json'))('playwright');
const sharp = createRequire(path.join(REPO, 'engine/package.json'))('sharp');

const PAINTING = path.join(REPO, '..', 'art-assets', 'Schiele, Egon (1890-1918)', 'Schiele, Egon (1890-1918) - Krumau Landscape 1916.jpg');
const WALL = path.join(HERE, 'gallery-wall.webp');
const OUT = path.join(HERE, 'install-krumau.webp');

const W = 2400, H = 1351;                 // the wall, upscaled from 1672 × 941
const k = W / 1672;
const floorY = Math.round(721 * k);
const pxPerCm = (721 / 290) * k;          // visible wall ≈ 2.9 m
const pw = Math.round(140 * pxPerCm), ph = Math.round(110 * pxPerCm);
const cx = W / 2, cy = floorY - 150 * pxPerCm;

const wall = await sharp(WALL).resize(W, H, { kernel: 'lanczos3' }).png().toBuffer();
const art = await sharp(PAINTING).resize(pw * 2, ph * 2, { fit: 'cover' }).jpeg({ quality: 95 }).toBuffer();
const data = (buf, type) => `data:${type};base64,${buf.toString('base64')}`;

const html = `<!doctype html><html><head><style>
  html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; }
  .wall { position: absolute; inset: 0; background: url('${data(wall, 'image/png')}') 0 0 / 100% 100%; }
  /* The canvas: a soft key shadow down and right from the track light above, plus a tight contact shadow. */
  .art { position: absolute; left: ${cx - pw / 2}px; top: ${cy - ph / 2}px; width: ${pw}px; height: ${ph}px;
    background: url('${data(art, 'image/jpeg')}') center / cover;
    box-shadow: 0 0 0 1px rgba(0,0,0,.12), 4px 10px 12px -2px rgba(0,0,0,.34), 18px 36px 52px -16px rgba(0,0,0,.28); }
  /* Match the room: a touch of the wall's warm light on the upper canvas, slightly less at the foot. */
  .art::after { content: ''; position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(255,246,232,.07), rgba(0,0,0,.05)); mix-blend-mode: normal; }
</style></head><body><div class="wall"></div><div class="art"></div></body></html>`;

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.setContent(html, { waitUntil: 'load' });
await page.waitForTimeout(300);
const shot = await page.screenshot();
await browser.close();
await sharp(shot).webp({ quality: 86 }).toFile(OUT);

console.log(`✓ ${path.relative(REPO, OUT)}: painting ${pw}×${ph}px at ${Math.round(cx)},${Math.round(cy)}`);
