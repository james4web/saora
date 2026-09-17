/**
 * Artists + categories — the two taxonomies of the gallery.
 * Both come from their own spreadsheet tabs (artists.json / categories.json);
 * portraits + category covers are joined by filename like the artworks.
 */
import type { ImageMetadata } from 'astro';
import artistRows from './artists.json';
import categoryRows from './categories.json';
import type { Artwork } from './artworks';

export function slugify(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface Artist {
  name: string;
  slug: string;
  bio: string;
  /** Bio split into paragraphs (blank lines in the sheet cell) */
  paragraphs: string[];
  portrait?: ImageMetadata;
  website: string;
  hidden: boolean;
  seoTitle: string;
  seoDescription: string;
}

export interface Category {
  name: string;
  slug: string;
  order: number;
  /** Optional blurb from the sheet's Description column */
  description: string;
  image?: ImageMetadata;
}

const portraits = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/artists/*.{webp,jpg,jpeg,png,avif}',
  { eager: true }
);
const covers = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/categories/*.{webp,jpg,jpeg,png,avif}',
  { eager: true }
);
const byName = (mods: Record<string, { default: ImageMetadata }>) =>
  new Map(Object.entries(mods).map(([p, m]) => [p.split('/').pop()!, m.default]));
const portraitByName = byName(portraits);
const coverByName = byName(covers);

interface ArtistRow {
  name: string;
  slug?: string;
  bio?: string;
  portrait?: string;
  website?: string;
  hidden?: boolean | string;
  seoTitle?: string;
  seoDescription?: string;
}
interface CategoryRow {
  name: string;
  slug?: string;
  order?: number;
  description?: string;
  image?: string;
}

const yes = (v: unknown) =>
  v === true || ['yes', 'y', 'true', '1', 'sí', 'si', 'x'].includes(String(v ?? '').trim().toLowerCase());

export const ARTISTS: Artist[] = (artistRows as ArtistRow[])
  .map((r) => {
    const bio = (r.bio ?? '').trim();
    return {
      name: r.name.trim(),
      slug: (r.slug || slugify(r.name)).trim(),
      bio,
      paragraphs: bio.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
      portrait: r.portrait ? portraitByName.get(r.portrait) : undefined,
      website: (r.website ?? '').trim(),
      hidden: yes(r.hidden),
      seoTitle: (r.seoTitle ?? '').trim(),
      seoDescription: (r.seoDescription ?? '').trim(),
    };
  })
  .filter((a) => !a.hidden);

export const CATEGORIES: Category[] = (categoryRows as CategoryRow[])
  .map((r) => ({
    name: r.name.trim(),
    slug: (r.slug || slugify(r.name)).trim(),
    order: r.order ?? 999,
    description: (r.description ?? '').trim(),
    image: r.image ? coverByName.get(r.image) : undefined,
  }))
  .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

export function artistBySlug(slug: string): Artist | undefined {
  return ARTISTS.find((a) => a.slug === slug);
}

export function categoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function worksByArtist(all: Artwork[], slug: string): Artwork[] {
  return all.filter((w) => w.artistSlug === slug);
}

export function worksInCategory(all: Artwork[], slug: string): Artwork[] {
  return all.filter((w) => w.categorySlugs.includes(slug));
}

/** Category cover: the sheet's image, else the first work in it */
export function categoryCover(all: Artwork[], c: Category): ImageMetadata | undefined {
  return c.image ?? worksInCategory(all, c.slug)[0]?.image;
}

/** Artists in nav/menu order (sheet order), only those with at least one work or a bio */
export function listedArtists(all: Artwork[]): Artist[] {
  return ARTISTS.filter((a) => a.bio || worksByArtist(all, a.slug).length);
}
