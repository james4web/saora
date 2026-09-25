#!/usr/bin/env node
/**
 * Rebuild every artist site from the engine after a code change (each from what its artist last published).
 *   node tools/rebuild-all.mjs                 all sites in sites/ that build from the engine
 *   node tools/rebuild-all.mjs --only a,b      just these
 * Run tools/check-all.mjs first: it builds every site locally and stops you shipping a broken one.
 */
import { args, netlify, allSites, siteFile } from './lib.mjs';

const a = args();
const only = a.only ? String(a.only).split(',') : null;
const targets = allSites().filter((id) => !only || only.includes(id)).map((id) => ({ id, conf: siteFile(id).read() })).filter((t) => t.conf.netlify);
const started = [];
for (const t of targets) {
  const s = netlify('getSite', { site_id: t.conf.netlify });
  if (s.build_settings?.base !== 'engine') { console.log(`– ${t.id}: not on the engine yet (skipped)`); continue; }
  const hook = netlify('listSiteBuildHooks', { site_id: t.conf.netlify }).find((h) => h.title === 'Saora Studio publish');
  if (!hook) { console.log(`– ${t.id}: no build hook (run tools/new-site.mjs --id ${t.id})`); continue; }
  t.since = Date.now() - 5000; // only a deploy made after this counts as ours
  const r = await fetch(`${hook.url}?trigger_title=${encodeURIComponent('Engine update (rebuild-all)')}`, { method: 'POST' });
  console.log(`${r.ok ? '→' : '✗'} ${t.id}: build ${r.ok ? 'started' : 'refused ' + r.status}`);
  if (r.ok) started.push(t);
}
// Wait for each to finish and report.
const t0 = Date.now();
for (const t of started) {
  let state = 'building';
  while (Date.now() - t0 < 10 * 60e3) {
    await new Promise((res) => setTimeout(res, 8000));
    const d = netlify('listSiteDeploys', { site_id: t.conf.netlify, per_page: 5 }).find((x) => Date.parse(x.created_at) >= t.since && /rebuild-all/.test(x.title || ''));
    if (!d) { state = 'waiting for Netlify to start'; continue; }
    state = d.state;
    if (state === 'ready' || state === 'error') { if (state === 'error') state += ` (${d.error_message || 'see Netlify'})`; break; }
  }
  console.log(`${state.startsWith('ready') ? '✓' : '✗'} ${t.id}: ${state}  ${t.conf.url}`);
}
