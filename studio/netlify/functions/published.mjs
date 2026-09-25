/* GET /api/published/<site> → the snapshot the artist's site builds from (public: it's what the site shows). */
import { store, json } from '../lib/core.mjs';

export default async (req, context) => {
  const site = context.params?.site || '';
  if (!/^[a-z0-9-]{1,60}$/.test(site)) return json({ error: 'not-found' }, 404);
  const data = await store('published').get(site, { type: 'json' });
  return data ? json(data) : json({ error: 'not-published' }, 404);
};

export const config = { path: '/api/published/:site' };
