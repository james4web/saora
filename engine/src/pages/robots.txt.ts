import type { APIRoute } from 'astro';
import config from '../data/site.config.json';

// Test and preview sites stay out of search engines (robots: "noindex" in sites/<id>.json).
export const GET: APIRoute = ({ site }) => {
  if ((config as { robots?: string }).robots === 'noindex') {
    return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });
  }
  const sitemap = site ? new URL('sitemap-index.xml', site).href : '/sitemap-index.xml';
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, { headers: { 'Content-Type': 'text/plain' } });
};
