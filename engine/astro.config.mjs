// @ts-check
import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site's own address comes from its settings (sites/<id>.json → src/data/site.config.json,
// written by scripts/prepare-site.mjs). Canonical URLs, og:url and the sitemap all derive from it.
const cfg = (() => {
  try { return JSON.parse(fs.readFileSync(new URL('./src/data/site.config.json', import.meta.url), 'utf8')); }
  catch { return {}; }
})();

export default defineConfig({
  site: cfg.url || 'https://saora.co',
  integrations: [sitemap()],
});
