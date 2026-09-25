/* Shared helpers for Saora's command-line tools (run on James's Mac, from the repo root).
   - Studio admin calls use the admin key in ~/.saora/admin.json (never in the repo).
   - Netlify calls go through the Netlify CLI you're already signed in to (`netlify api …`). */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ACCOUNT_SLUG = 'jdoran90';
export const ACCOUNT_ID = '6a036ec1a653819452a6d9f5';
export const REPO_SSH = 'git@github.com:james4web/saora.git';
export const DEPLOY_KEY_ID = '6ab63b050776411df6f2b25f'; // read-only key already added to the GitHub repo

export function args() {
  const out = {}, a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) continue;
    const k = a[i].slice(2), v = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true;
    out[k] = v;
  }
  return out;
}

export function admin() {
  const p = path.join(os.homedir(), '.saora', 'admin.json');
  if (!fs.existsSync(p)) throw new Error(`No admin key at ${p}. It holds { studioUrl, adminKey }.`);
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  return { url: (process.env.STUDIO_URL || j.studioUrl).replace(/\/$/, ''), key: j.adminKey };
}

/** Call the Studio as Saora (admin), optionally acting on one artist's studio. */
export async function studio(method, p, body, site, type = 'application/json') {
  const { url, key } = admin();
  const headers = { Authorization: `Bearer ${key}` };
  if (site) headers['X-Saora-Site'] = site;
  if (body !== undefined) headers['Content-Type'] = type;
  const r = await fetch(url + p, { method, headers, body: body === undefined ? undefined : type === 'application/json' ? JSON.stringify(body) : body });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  if (!r.ok) throw new Error(`${method} ${p} → ${r.status} ${typeof data === 'string' ? data : JSON.stringify(data)}`);
  return data;
}

/** Netlify API through the signed-in CLI. */
export function netlify(method, data) {
  const out = execFileSync('netlify', ['api', method, '--data', JSON.stringify(data)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  try { return JSON.parse(out); } catch { return out; }
}

export function siteFile(id) {
  const p = path.join(REPO, 'sites', `${id}.json`);
  return { path: p, exists: fs.existsSync(p), read: () => JSON.parse(fs.readFileSync(p, 'utf8')) };
}
export const allSites = () => fs.readdirSync(path.join(REPO, 'sites')).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));

/** sharp, borrowed from the engine's install. */
export const sharp = () => createRequire(path.join(REPO, 'engine', 'package.json'))('sharp');

/** Upload one image (resized for the site) plus a small thumbnail; returns { img, thumb }. */
export async function uploadPhoto(site, file) {
  const S = sharp();
  const img = await S(file).rotate().resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  const thumb = await S(img).resize({ width: 640, height: 640, fit: 'inside' }).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  const a = await studio('POST', '/api/photo', img, site, 'image/jpeg');
  const b = await studio('POST', '/api/photo', thumb, site, 'image/jpeg');
  return { img: a.url, thumb: b.url, meta: await S(img).metadata() };
}

export const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
