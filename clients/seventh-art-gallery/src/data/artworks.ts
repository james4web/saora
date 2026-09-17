/**
 * THE isolated artwork data module (Gallery variant).
 *
 * Works come from works.json — the export of the gallery's spreadsheet
 * ("Works" tab). Images live in src/assets/artwork/ and are joined onto the
 * rows by filename, so the sheet never needs to know about the image
 * pipeline. Artists + categories are second tables (see gallery.ts).
 *
 * Publish flow: sheet → works.json → build. No component reads the JSON
 * directly; everything goes through getArtworks().
 */
import type { ImageMetadata } from 'astro';
import rows from './works.json';
import { ARTISTS, CATEGORIES, slugify } from './gallery';

export type ArtworkStatus = 'available' | 'sold' | 'poa' | 'nfs';

export interface Artwork {
  slug: string;
  filename: string;
  title: string;
  /** Represented artist (blank for historic / non-represented works) */
  artist: string;
  artistSlug: string;
  /** Free-text credit for works with no represented artist ("Anonymous, c. 1900") */
  attribution: string;
  medium: string;
  dimensions: string;
  /** Display price, e.g. "€650". Blank + status 'poa' renders "Price on application". */
  price: string;
  status: ArtworkStatus;
  categories: string[];
  categorySlugs: string[];
  featured: boolean;
  prints: boolean;
  description: string;
  order: number;
  image: ImageMetadata;
}

interface Row {
  title: string;
  slug?: string;
  artist?: string;
  artistSlug?: string;
  attribution?: string;
  price?: string;
  status?: string;
  medium?: string;
  dimensions?: string;
  categories?: string[];
  featured?: boolean;
  prints?: boolean;
  filename: string;
  description?: string;
}

const modules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/artwork/*.{webp,jpg,jpeg,png,avif,JPG,JPEG,PNG,AVIF,WEBP}',
  { eager: true }
);
const imagesByName = new Map(
  Object.entries(modules).map(([path, mod]) => [path.split('/').pop()!, mod.default])
);

function parseStatus(s: string | undefined): ArtworkStatus {
  const v = (s ?? '').trim().toLowerCase();
  if (['sold', 'vendido', 'vendida'].includes(v)) return 'sold';
  if (['nfs', 'not for sale', 'no está en venta', 'no esta en venta'].includes(v)) return 'nfs';
  if (['poa', 'price on application', 'enquire', 'consultar', 'a consultar'].includes(v)) return 'poa';
  return 'available';
}

/** "€ 650.00 EUR" / "650" / "€650" → "€650"; blank stays blank */
function formatPrice(p: string | undefined): string {
  const raw = (p ?? '').toString().trim();
  if (!raw) return '';
  const n = Number(raw.replace(/[^\d.,]/g, '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.'));
  if (!Number.isFinite(n) || n <= 0) return raw;
  return `€${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

function toBool(v: unknown): boolean {
  if (typeof v === 'boolean') return v;
  const s = String(v ?? '').trim().toLowerCase();
  return ['yes', 'y', 'true', '1', 'sí', 'si', 'x'].includes(s);
}

let cache: Artwork[] | null = null;

export async function getArtworks(): Promise<Artwork[]> {
  if (cache) return cache;

  const slugs = new Set<string>();
  const out: Artwork[] = [];
  (rows as Row[]).forEach((r, i) => {
    const image = imagesByName.get(r.filename);
    if (!image) {
      // Never break the build over a missing photo — the row is skipped and
      // flagged so it can be chased with the client.
      console.warn(`[artworks] no image for "${r.title}" (expected src/assets/artwork/${r.filename}) — skipped`);
      return;
    }
    const artistName = (r.artist ?? '').trim();
    const artist = ARTISTS.find(
      (a) => a.slug === r.artistSlug || a.name.toLowerCase() === artistName.toLowerCase()
    );
    const cats = (r.categories ?? []).map((c) => c.trim()).filter(Boolean);
    const catSlugs = cats.map((c) => {
      const known = CATEGORIES.find((k) => k.name.toLowerCase() === c.toLowerCase() || k.slug === c);
      return known?.slug ?? slugify(c);
    });

    let slug = (r.slug || slugify(r.title)).trim();
    while (slugs.has(slug)) slug = `${slug}-2`;
    slugs.add(slug);

    const status = parseStatus(r.status);
    out.push({
      slug,
      filename: r.filename,
      title: r.title.trim(),
      artist: artist?.name ?? artistName,
      artistSlug: artist?.slug ?? (artistName ? slugify(artistName) : ''),
      attribution: (r.attribution ?? '').trim(),
      medium: (r.medium ?? '').trim(),
      dimensions: (r.dimensions ?? '').trim(),
      price: status === 'available' ? formatPrice(r.price) : '',
      status,
      categories: cats,
      categorySlugs: catSlugs,
      featured: toBool(r.featured),
      prints: toBool(r.prints),
      description: (r.description ?? '').trim(),
      order: i,
      image,
    });
  });

  cache = out;
  return cache;
}

export async function getArtwork(slug: string): Promise<Artwork | undefined> {
  return (await getArtworks()).find((a) => a.slug === slug);
}

/** Works flagged "Featured on home" in the sheet, in sheet order */
export async function getFeatured(): Promise<Artwork[]> {
  return (await getArtworks()).filter((w) => w.featured);
}

/** Human line under a title: "Oil on canvas · 61 × 50 cm" */
export function metaLine(w: Artwork): string {
  return [w.medium, w.dimensions].filter(Boolean).join(' · ');
}
