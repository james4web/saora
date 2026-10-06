#!/usr/bin/env node
/**
 * Build every artist site locally from the engine and check the pages a visitor lands on. Nothing is published.
 *   node tools/check-all.mjs [--only a,b]
 * Per site: prepare (settings + published Studio content), astro build, then check the home page, About,
 * one page per work, series pages (multi-page layouts), robots, and the version file the Studio polls.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { args, allSites, siteFile, REPO } from './lib.mjs';
import { traitsFor } from '../engine/src/layout-traits.mjs';

const a = args();
const only = a.only ? String(a.only).split(',') : null;
const ENGINE = path.join(REPO, 'engine');
let failed = 0;
for (const id of allSites().filter((x) => !only || only.includes(x))) {
  const conf = siteFile(id).read();
  const multiPage = traitsFor(conf.layout).series;
  const problems = [];
  try {
    execFileSync('npm', ['run', 'build:site'], { cwd: ENGINE, env: { ...process.env, SAORA_SITE: id }, stdio: 'pipe', encoding: 'utf8' });
  } catch (e) {
    console.log(`✗ ${id}: build failed\n${String(e.stdout || '').split('\n').slice(-12).join('\n')}${String(e.stderr || '').split('\n').slice(-8).join('\n')}`);
    failed++; continue;
  }
  const dist = path.join(ENGINE, 'dist');
  const has = (p) => fs.existsSync(path.join(dist, p));
  const works = JSON.parse(fs.readFileSync(path.join(ENGINE, 'src/data/works.json'), 'utf8'));
  const series = JSON.parse(fs.readFileSync(path.join(ENGINE, 'src/data/series.json'), 'utf8'));
  if (!has('index.html')) problems.push('no home page');
  const homeHtml = has('index.html') ? fs.readFileSync(path.join(dist, 'index.html'), 'utf8') : '';
  if (multiPage ? !has('about/index.html') : !homeHtml.includes('id="about"')) problems.push('no About page or section');
  if (!multiPage && (has('about/index.html') || has('series'))) problems.push('one-page layout built stray pages');
  const workPages = has('work') ? fs.readdirSync(path.join(dist, 'work')).length : 0;
  if (workPages !== works.length) problems.push(`${workPages} work pages for ${works.length} works`);
  if (multiPage && series.length && !has('series')) problems.push('no series pages');
  const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
  if ((conf.robots === 'noindex') !== robots.includes('Disallow: /')) problems.push('robots.txt disagrees with the settings');
  if (!has('studio-version.json')) problems.push('no studio-version.json');
  const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  if (!home.includes(conf.artist.name.replace(/&/g, '&amp;'))) problems.push('artist name missing from home page');
  if (problems.length) { failed++; console.log(`✗ ${id}: ${problems.join('; ')}`); }
  else console.log(`✓ ${id}: ${works.length} works, ${conf.layout}, ${workPages} work pages${series.length ? `, ${series.length} series` : ''}`);
}
process.exit(failed ? 1 : 0);
