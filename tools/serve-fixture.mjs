#!/usr/bin/env node
/**
 * A stand-in for Saora Studio's public API, for building a site locally before its studio exists.
 * Serves what the build reads, from files in the repo:
 *
 *   GET /api/published/<id>      tools/fixtures/<id>.json
 *   GET /api/photo/<id>/<file>   tools/fixtures/<id>/<file>, or the folder named in the JSON's "_photos"
 *
 *   node tools/serve-fixture.mjs [--port 8899]
 *
 * A site uses it by setting "studioUrl": "http://localhost:8899" in sites/<id>.json. Nothing here is live.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { args, REPO } from './lib.mjs';

const a = args();
const port = Number(a.port) || 8899;
const FIX = path.join(REPO, 'tools/fixtures');
const TYPES = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.pdf': 'application/pdf' };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let m = /^\/api\/published\/([a-z0-9-]+)$/.exec(url.pathname);
  if (m) {
    const f = path.join(FIX, `${m[1]}.json`);
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(fs.readFileSync(f));
  }
  m = /^\/api\/photo\/([a-z0-9-]+)\/([a-z0-9.-]+)$/.exec(url.pathname);
  if (m) {
    const spec = JSON.parse(fs.readFileSync(path.join(FIX, `${m[1]}.json`), 'utf8'));
    const dirs = [path.join(FIX, m[1]), spec._photos ? path.join(REPO, spec._photos) : null].filter(Boolean);
    const f = dirs.map((d) => path.join(d, m[2])).find((p) => fs.existsSync(p));
    if (!f) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    return fs.createReadStream(f).pipe(res);
  }
  res.writeHead(404); res.end();
}).listen(port, () => console.log(`Fixture studio on http://localhost:${port}`));
