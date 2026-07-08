/**
 * THE isolated artwork data module.
 *
 * This is the only file in the project that knows where artwork data comes
 * from. In this phase it builds the list from the local image files in
 * src/assets/artwork/, deriving titles/years from filenames and filling the
 * rest with sensible placeholders.
 *
 * Phase 2: replace the body of getArtworks() with a CSV / Google Sheets pull
 * that maps onto the same Artwork shape. No component should ever need to
 * change.
 */
import type { ImageMetadata } from 'astro';
import { SERIES, WORK_SERIES } from './series';

export type ArtworkStatus = 'available' | 'sold' | 'poa';

export interface Artwork {
  slug: string;
  filename: string;
  title: string;
  year: number | null;
  medium: string;
  dimensions: string;
  /** Display price. Blank + status 'poa' renders as "Price on application". */
  price: string;
  status: ArtworkStatus;
  series: string;
  seriesSlug: string;
  description: string;
  order: number;
  image: ImageMetadata;
}

const modules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/artwork/*.{webp,jpg,jpeg,png,avif,JPG,JPEG,PNG,AVIF,WEBP}',
  { eager: true }
);

/* ---------------- filename parsing ---------------- */

const SMALL_WORDS = new Set(['the', 'of', 'in', 'as', 'a', 'an', 'and', 'after', 'at', 'on', 'da', 'de']);
const ARTIST_TOKENS = /\b(lynn|lino|savery|schiele|egon|mackintosh|charles)\b/gi;

function titleCase(words: string[]): string {
  return words
    .map((w, i) => {
      if (/^[ivx]+$/i.test(w) && w.length <= 3 && w.toLowerCase() !== 'in') {
        return w.toUpperCase(); // roman numerals (Duet I, Duet II)
      }
      const lower = w.toLowerCase();
      if (i > 0 && SMALL_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

interface Parsed {
  title: string | null;
  year: number | null;
  dimensions: string | null;
}

function parseFilename(filename: string): Parsed {
  let base = filename.replace(/\.(webp|jpg|jpeg|png|avif)$/i, '');

  // Camera dumps / UUID exports → untitled
  if (/^[0-9a-f]{8}-[0-9a-f]{4}/i.test(base) || /^IMG[-_]?\d+/i.test(base)) {
    return { title: null, year: null, dimensions: null };
  }

  base = base.replace(/_/g, '-');

  // Series shorthand: LS-2023-01 → "Study 1", 2023
  const study = base.match(/^LS-((?:19|20)\d{2})-(\d{1,3})$/i);
  if (study) {
    return { title: `Study ${parseInt(study[2]!, 10)}`, year: +study[1]!, dimensions: null };
  }

  // Physical dimensions in the name (e.g. 210-x-180 → "210 × 180 cm").
  // Anything with a side > 400 is a web export size (e.g. 544x1024) — strip it.
  let dimensions: string | null = null;
  base = base.replace(/(\d{2,4})-?x-?(\d{2,4})/i, (_m, a, b) => {
    if (+a <= 400 && +b <= 400) dimensions = `${a} × ${b} cm`;
    return '';
  });

  // Trailing/embedded year
  let year: number | null = null;
  base = base.replace(/\b((?:18|19|20)\d{2})\b/, (_m, y) => {
    year = +y;
    return '';
  });

  base = base.replace(ARTIST_TOKENS, '');

  const words = base.split('-').map((w) => w.trim()).filter(Boolean);
  return { title: words.length ? titleCase(words) : null, year, dimensions };
}

/* ---------------- placeholder generation ---------------- */

const MEDIUMS = ['Watercolour on paper', 'Watercolour and gouache on paper', 'Ink and watercolour on paper'];
const STATUS_CYCLE: ArtworkStatus[] = [
  'available', 'available', 'sold', 'available', 'poa', 'available', 'sold', 'available',
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function placeholderDimensions(ratio: number): string {
  const h = ratio > 1.2 ? 36 : 52; // small formats, painted on location
  const w = Math.round((h * ratio) / 5) * 5;
  return `${h} × ${w} cm`;
}

function seriesInfo(filename: string): { series: string; seriesSlug: string } {
  const slug = WORK_SERIES[filename] ?? '';
  const meta = SERIES.find((s) => s.slug === slug);
  return { series: meta?.title ?? '', seriesSlug: meta?.slug ?? '' };
}

/* ---------------- the data source ---------------- */

let cache: Artwork[] | null = null;

/** Async by design — Phase 2 swaps this body for a CSV / Sheets fetch. */
export async function getArtworks(): Promise<Artwork[]> {
  if (cache) return cache;

  let untitledCount = 0;
  const raw = Object.entries(modules).map(([path, mod]) => {
    const filename = path.split('/').pop()!;
    const image = mod.default;
    const parsed = parseFilename(filename);
    const title = parsed.title ?? `Untitled ${ROMAN[untitledCount++] ?? untitledCount}`;
    return { filename, image, title, year: parsed.year, dims: parsed.dimensions };
  });

  // Deliberate hanging order: spread the wide (panoramic) works out as
  // full-bleed breathers between clusters of portrait-format pieces.
  const talls = raw.filter((e) => e.image.width / e.image.height <= 1.4);
  const wides = raw.filter((e) => e.image.width / e.image.height > 1.4);
  const ordered: typeof raw = [];
  let w = 0;
  talls.forEach((t, i) => {
    ordered.push(t);
    if ((i + 1) % 5 === 0 && w < wides.length) ordered.push(wides[w++]!);
  });
  while (w < wides.length) ordered.push(wides[w++]!);

  // Demo persona is a living artist — shift filename-derived years into the recent past
  const knownYears = ordered.map((e) => e.year).filter((y): y is number => y !== null);
  if (knownYears.length) {
    const shift = 2026 - Math.max(...knownYears);
    if (shift > 0) ordered.forEach((e) => { if (e.year) e.year += shift; });
  }

  const slugs = new Set<string>();
  cache = ordered.map((e, i) => {
    const ratio = e.image.width / e.image.height;
    const status = STATUS_CYCLE[i % STATUS_CYCLE.length]!;
    const medium = MEDIUMS[i % MEDIUMS.length]!;

    let slug = slugify(e.year ? `${e.title} ${e.year}` : e.title);
    while (slugs.has(slug)) slug = `${slug}-2`;
    slugs.add(slug);

    return {
      slug,
      filename: e.filename,
      title: e.title,
      year: e.year,
      medium,
      dimensions: e.dims ?? placeholderDimensions(ratio),
      price: status === 'available' ? `€${(900 + (i % 6) * 260).toLocaleString('en-US')}` : '',
      status,
      ...seriesInfo(e.filename),
      description:
        `${e.title} was painted on location, from direct observation — part of an ongoing ` +
        'series of works on light, water and the geometry of southern towns.',
      order: i,
      image: e.image,
    };
  });

  return cache;
}

export async function getArtwork(slug: string): Promise<Artwork | undefined> {
  return (await getArtworks()).find((a) => a.slug === slug);
}
