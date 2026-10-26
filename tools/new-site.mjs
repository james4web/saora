#!/usr/bin/env node
/**
 * Set up a new artist site in one go (or adopt an existing Netlify site onto the engine).
 *
 *   node tools/new-site.mjs --id jane-doe --name "Jane Doe" --email jane@example.com \
 *        [--layout collection|editorial|grid|sidebar] (see engine/src/layout-traits.mjs) [--language en|es] [--dimensions cm-in|in-cm|cm|in|as-typed] [--currency EUR|GBP|USD] [--tagline "…"] [--location "…"] \
 *        [--url https://janedoe.com] [--robots noindex] [--netlify <existing site id>] [--no-link]
 *
 * What it does (each step is skipped if already done, so it's safe to run again):
 *   1. sites/<id>.json         the artist's settings (commit it afterwards)
 *   2. Netlify site            created as saora-<id>, or --netlify to adopt one
 *   3. Build from the engine   repo link (read-only deploy key), base engine/, SAORA_SITE=<id>   [skipped with --no-link]
 *   4. Contact form            form detection on; enquiries emailed to --email
 *   5. Build hook              the Studio's Publish button calls it
 *   6. Studio                  artist record + an empty studio + a private sign-in link (printed once)
 * Note: linking the repository makes Netlify build once straight away. Until the artist has published
 * something that build fails harmlessly (nothing goes live).
 */
import fs from 'node:fs';
import { args, studio, netlify, siteFile, admin, ACCOUNT_SLUG, ACCOUNT_ID, REPO_SSH, DEPLOY_KEY_ID } from './lib.mjs';

const a = args();
const id = String(a.id || '');
if (!/^[a-z0-9-]{2,60}$/.test(id)) { console.error('--id is required: lowercase letters, numbers and dashes'); process.exit(1); }
const step = (m) => console.log(`• ${m}`);

// 1. Settings file
const sf = siteFile(id);
let conf = sf.exists ? sf.read() : null;
if (!conf) {
  if (!a.name) { console.error('--name is required for a new site'); process.exit(1); }
  conf = {
    studio: id,
    url: a.url || '',
    netlify: a.netlify || '',
    layout: a.layout || 'collection',
    language: a.language || 'en',
    // New sites write sizes the gallery way: 160 × 130 cm (63 × 51 ⅛ in.). US artists: --dimensions in-cm.
    dimensions: ['as-typed', 'cm', 'cm-in', 'in-cm', 'in'].includes(a.dimensions) ? a.dimensions : 'cm-in',
    currency: ['EUR', 'GBP', 'USD'].includes(a.currency) ? a.currency : 'EUR',
    robots: a.robots === 'noindex' ? 'noindex' : 'index',
    artist: { name: a.name, tagline: a.tagline || '', location: a.location || '' },
    credit: { show: true, label: 'Made with Saora', url: 'https://saora.co' },
  };
  step(`settings: sites/${id}.json created`);
} else step(`settings: sites/${id}.json exists`);

// 2. Netlify site
if (a.netlify) conf.netlify = a.netlify;
if (!conf.netlify) {
  const s = netlify('createSiteInTeam', { account_slug: ACCOUNT_SLUG, body: { name: `saora-${id}` } });
  conf.netlify = s.id;
  if (!conf.url) conf.url = s.ssl_url || s.url;
  step(`Netlify: created ${s.name} (${conf.url})`);
} else {
  const s = netlify('getSite', { site_id: conf.netlify });
  if (!conf.url) conf.url = s.custom_domain ? `https://${s.custom_domain}` : s.ssl_url;
  step(`Netlify: using ${s.name}`);
}
fs.writeFileSync(sf.path, JSON.stringify(conf, null, 2) + '\n');

// 3. Build from the engine
if (!a['no-link']) {
  netlify('updateSite', { site_id: conf.netlify, body: {
    repo: { provider: 'manual', repo_path: REPO_SSH, repo_branch: 'master', deploy_key_id: DEPLOY_KEY_ID, base: 'engine', cmd: 'npm run build:site', dir: 'engine/dist' },
    processing_settings: { ignore_html_forms: false },
  } });
  try {
    netlify('createEnvVars', { account_id: ACCOUNT_ID, site_id: conf.netlify, body: [{ key: 'SAORA_SITE', values: [{ context: 'all', value: id }] }] });
  } catch {
    netlify('setEnvVarValue', { account_id: ACCOUNT_ID, site_id: conf.netlify, key: 'SAORA_SITE', body: { context: 'all', value: id } });
  }
  step('Netlify: builds from engine/ with SAORA_SITE=' + id + ', form detection on');
} else step('Netlify: build settings left alone (--no-link)');

// 4. Enquiries by email
const email = String(a.email || '').toLowerCase();
if (email) {
  const hooks = netlify('listHooksBySiteId', { site_id: conf.netlify });
  if (!hooks.some((h) => h.type === 'email' && h.data?.email === email)) {
    netlify('createHookBySiteId', { site_id: conf.netlify, body: { type: 'email', event: 'submission_created', data: { email } } });
    step(`contact form: enquiries emailed to ${email}`);
  } else step('contact form: email already set up');
}

// 5. Build hook for Publish
let hook = netlify('listSiteBuildHooks', { site_id: conf.netlify }).find((h) => h.title === 'Saora Studio publish');
if (!hook) hook = netlify('createSiteBuildHook', { site_id: conf.netlify, body: { title: 'Saora Studio publish', branch: 'master' } });
step('build hook ready');

// 6. Studio
await studio('PUT', '/api/admin/site', { id: conf.studio || id, name: conf.artist.name, url: conf.url, hook: hook.url, lang: conf.language, currency: conf.currency || 'EUR', ...(email ? { email } : {}) });
let exists = true;
try { await studio('GET', '/api/studio', undefined, conf.studio || id); } catch { exists = false; }
if (!exists) {
  await studio('PUT', '/api/studio', { init: {
    artist: conf.artist.name.split(' ')[0], artistFull: conf.artist.name, location: conf.artist.location,
    appearance: { pair: 'reading-room', pal: 'gesso' }, works: [], email,
  } }, conf.studio || id);
  step('studio: created, empty');
} else step('studio: already exists');
const { key } = await studio('POST', '/api/admin/key', { site: conf.studio || id, label: 'new-site' });
const studioUrl = admin().url;

console.log(`\n✓ ${conf.artist.name} is set up.\n  Site:     ${conf.url}\n  Settings: sites/${id}.json  (commit this)\n  Studio sign-in link (send privately, shown once):\n  ${studioUrl}/?key=${key}\n`);
console.log('Next: the artist adds works and presses Publish. For a custom domain, add it in Netlify and set "url" in the settings file.');
