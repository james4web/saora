// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static output (default). Image optimization via astro:assets + sharp.
// `site` = this deployment's public URL — swap to Adele's custom domain
// at launch (canonical URLs, og:url, sitemap all derive from it).
export default defineConfig({
  site: 'https://saora-adele.netlify.app',
  integrations: [sitemap()],
});
