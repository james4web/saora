import type { APIRoute } from 'astro';

// Test site: keep it out of search engines.
export const GET: APIRoute = () =>
  new Response(`User-agent: *\nDisallow: /\n`, { headers: { 'Content-Type': 'text/plain' } });
