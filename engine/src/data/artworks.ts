/**
 * Artwork data — Saora Studio test site.
 *
 * `works.json` (and the photos in src/assets/artwork) are written by
 * scripts/pull-studio.mjs from what the artist last published in Saora Studio
 * (order = their hanging order). This module only joins each entry with its
 * image file and derives the slug. Netlify runs the pull on every build.
 */
import type { ImageMetadata } from 'astro';
import worksData from './works.json';

export type ArtworkStatus = 'available' | 'sold' | 'poa' | 'nfs';

export interface Artwork {
  slug: string;
  filename: string;
  title: string;
  year: number | null;
  medium: string;
  dimensions: string;
  /** Prints and casts: "Edition of 25". Empty for unique works. */
  edition: string;
  /** Display price, verbatim from the sheet. Blank + status 'available' renders as "Price on application". */
  price: string;
  status: ArtworkStatus;
  series: string;
  seriesSlug: string;
  description: string;
  order: number;
  image: ImageMetadata;
  /** Other views of the same work (detail, side, back, installed). Empty for most works. */
  views: { image: ImageMetadata; label: string }[];
}

interface RawWork {
  title: string;
  year: number | null;
  medium: string;
  dimensions: string;
  edition?: string;
  price: string;
  status: string;
  filename: string;
  description: string;
  series: string;
  seriesSlug: string;
  views?: { filename: string; label: string }[];
}

const modules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/artwork/*.{webp,jpg,jpeg,png,avif,JPG,JPEG,PNG,AVIF,WEBP}',
  { eager: true }
);

const viewModules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/views/*.{webp,jpg,jpeg,png,avif,JPG,JPEG,PNG,AVIF,WEBP}',
  { eager: true }
);
const viewByName: Record<string, ImageMetadata> = {};
for (const [path, mod] of Object.entries(viewModules)) viewByName[path.split('/').pop()!] = mod.default;

const imageByName: Record<string, ImageMetadata> = {};
for (const [path, mod] of Object.entries(modules)) {
  imageByName[path.split('/').pop()!] = mod.default;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

let cache: Artwork[] | null = null;

export async function getArtworks(): Promise<Artwork[]> {
  if (cache) return cache;
  const slugs = new Set<string>();
  cache = [];
  for (const w of worksData as RawWork[]) {
    const image = imageByName[w.filename];
    // A row whose photo hasn't arrived yet is left off the site, not a failed build.
    if (!image) {
      console.warn(`[artworks] skipping "${w.title}": no image file "${w.filename}"`);
      continue;
    }
    let slug = slugify(w.title);
    while (slugs.has(slug)) slug = `${slug}-2`;
    slugs.add(slug);
    cache.push({
      ...w,
      status: w.status as ArtworkStatus,
      edition: w.edition || '',
      year: w.year,
      slug,
      order: cache.length,
      image,
      views: (w.views ?? []).flatMap((v) => (viewByName[v.filename] ? [{ image: viewByName[v.filename]!, label: v.label }] : [])),
    });
  }
  return cache;
}

export async function getArtwork(slug: string): Promise<Artwork | undefined> {
  return (await getArtworks()).find((a) => a.slug === slug);
}
