/**
 * Installation views: real photos of the artist's work hanging in a show. Written by
 * scripts/prepare-site.mjs from the Studio (About tab). They are never works: no price,
 * no series, no work page. Each carries a ready-made caption.
 */
import type { ImageMetadata } from 'astro';
import installsData from './installs.json';

export interface Install {
  filename: string;
  exhibition: string;
  credit: string;
  caption: string;
  image: ImageMetadata;
}

const modules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/installs/*.{webp,jpg,jpeg,png,avif,JPG,JPEG,PNG,AVIF,WEBP}',
  { eager: true }
);
const byName: Record<string, ImageMetadata> = {};
for (const [p, mod] of Object.entries(modules)) byName[p.split('/').pop()!] = mod.default;

export const INSTALLS: Install[] = (installsData as Omit<Install, 'image'>[])
  .filter((v) => byName[v.filename])
  .map((v) => ({ ...v, image: byName[v.filename]! }));
