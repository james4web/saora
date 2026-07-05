/**
 * Series (bodies of work) — the structural idea of this template.
 *
 * SERIES defines the ordered list of series with their framing text;
 * WORK_SERIES maps artwork image filenames onto a series slug. Works not
 * mapped anywhere fall into no series and only appear via direct URL.
 *
 * Phase 2: both of these come from the artist's spreadsheet (a "Series"
 * tab + the per-work Series column) — the shape below stays the same.
 */
import type { Artwork } from './artworks';
import { t } from '../i18n';

export interface SeriesMeta {
  slug: string;
  title: string;
  /** 2–4 sentences framing the body of work, shown on the series page + home tile */
  intro: string;
  /** Cover image filename; defaults to the series' first work */
  cover?: string;
}

export interface Series extends SeriesMeta {
  works: Artwork[];
  yearsLabel: string;
  coverWork: Artwork;
}

export const SERIES: SeriesMeta[] = [
  {
    slug: 'ports-and-harbours',
    title: 'Ports & Harbours',
    intro:
      'Painted from the quaysides of the French coast — boats at rest, the colour of water against stone, the vertical clutter of harbour towns seen from the sea wall.',
    cover: 'la-rue-du-soleil-port-vendres-1927.jpg',
  },
  {
    slug: 'hill-towns',
    title: 'Hill Towns',
    intro:
      'Compressed perspectives of southern villages — slate roofs, bell towers and stacked façades, painted in the flat heat of the early afternoon.',
    cover: 'a-hill-town-in-southern-france-1925.jpg',
  },
  {
    slug: 'the-high-country',
    title: 'The High Country',
    intro:
      'The dry interior above the coast: farms, rock and mountain roads, where the light hardens and the palette turns to ochre and iron.',
    cover: 'mont-alba-1925.jpg',
  },
  {
    slug: 'early-work',
    title: 'Early Work',
    intro:
      'Student paintings and first travels — kept as a record of where the looking began.',
    cover: 'orvieto-cathedral-1891.jpg',
  },
];

export const WORK_SERIES: Record<string, string> = {
  // Ports & Harbours
  'a-southern-port-1925.jpg': 'ports-and-harbours',
  'collioure-1925.jpg': 'ports-and-harbours',
  'collioure-pyrenees-orientales-1925.jpg': 'ports-and-harbours',
  'la-rue-du-soleil-port-vendres-1927.jpg': 'ports-and-harbours',
  'port-vendre-1925.jpg': 'ports-and-harbours',
  'port-vendres-1925.jpg': 'ports-and-harbours',
  'port-vendres-la-ville-1925.jpg': 'ports-and-harbours',
  'the-little-bay-port-vendres-1927.jpg': 'ports-and-harbours',
  'the-lighthouse-cap-bear.jpg': 'ports-and-harbours',
  'the-rock-anse-bear-1925.jpg': 'ports-and-harbours',
  // Hill Towns
  'a-hill-town-in-southern-france-1925.jpg': 'hill-towns',
  'a-southern-town-1925.jpg': 'hill-towns',
  'blanc-ontoine-1925.jpg': 'hill-towns',
  'bouleternere-1925.jpg': 'hill-towns',
  'fetges-1928.jpg': 'hill-towns',
  'here-de-mallet-ille-sur-tet-1925.jpg': 'hill-towns',
  'palalda-pyrenees-orientales-1925.jpg': 'hill-towns',
  'slate-roofs-1925.jpg': 'hill-towns',
  'the-church-of-la-llagonne-1925.jpg': 'hill-towns',
  'the-village-of-la-llagonne-1925.jpg': 'hill-towns',
  // The High Country
  'a-southern-farm-1925.jpg': 'the-high-country',
  'a-spanish-farm-1925.jpg': 'the-high-country',
  'le-fort-maillert-1927.jpg': 'the-high-country',
  'mont-alba-1925.jpg': 'the-high-country',
  'mountain-landscape-1925.jpg': 'the-high-country',
  'the-boulders-1925.jpg': 'the-high-country',
  'the-fort-sidi-ferruch-1925.jpg': 'the-high-country',
  'the-road-through-the-rocks-fort-mailly-1925.jpg': 'the-high-country',
  // Early Work
  'glasgow-cathedral-at-sunset-1890.jpg': 'early-work',
  'orvieto-cathedral-1891.jpg': 'early-work',
};

function yearsLabel(works: Artwork[]): string {
  const years = works.map((w) => w.year).filter((y): y is number => y !== null);
  if (!years.length) return '';
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? `${min}` : `${min} — ${max}`;
}

/** Works with no (or an unknown) series never disappear — they land here. */
export const OTHER_SLUG = 'other-works';

/** Join series metadata with the artwork list (call with getArtworks() result). */
export function seriesWithWorks(all: Artwork[]): Series[] {
  const listed = SERIES.map((meta) => {
    const works = all.filter((w) => w.seriesSlug === meta.slug);
    if (!works.length) return null;
    const coverWork = works.find((w) => w.filename === meta.cover) ?? works[0]!;
    return { ...meta, works, yearsLabel: yearsLabel(works), coverWork };
  }).filter((s): s is Series => s !== null);

  const unmapped = all.filter((w) => !w.seriesSlug);
  if (unmapped.length) {
    listed.push({
      slug: OTHER_SLUG,
      title: t.otherWorks,
      intro: '',
      works: unmapped,
      yearsLabel: yearsLabel(unmapped),
      coverWork: unmapped[0]!,
    });
  }
  return listed;
}

export function seriesFor(slug: string, all: Artwork[]): Series | undefined {
  return seriesWithWorks(all).find((s) => s.slug === slug);
}
