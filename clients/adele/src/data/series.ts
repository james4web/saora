/**
 * Series (bodies of work) — Adele Mohsenin.
 * SERIES order/intros come from her Google Sheet's Series tab (series.json,
 * written by scripts/sync-sheet.mjs).
 * Works carry their seriesSlug in works.json; anything untagged
 * lands in the automatic "Other works" group.
 */
import type { Artwork } from './artworks';
import { t } from '../i18n';
import seriesData from './series.json';

export interface SeriesMeta {
  slug: string;
  title: string;
  intro: string;
  cover?: string;
}

export interface Series extends SeriesMeta {
  works: Artwork[];
  yearsLabel: string;
  coverWork: Artwork;
}

export const SERIES: SeriesMeta[] = seriesData as SeriesMeta[];

function yearsLabel(works: Artwork[]): string {
  const years = works.map((w) => w.year).filter((y): y is number => y !== null);
  if (!years.length) return '';
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? `${min}` : `${min} — ${max}`;
}

/** Works with no (or an unknown) series never disappear — they land here. */
export const OTHER_SLUG = 'other-works';
/** Which work fronts the Other-works tile (by image filename). */
export const OTHER_COVER = 'Covered-window.avif';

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
      coverWork: unmapped.find((w) => w.filename === OTHER_COVER) ?? unmapped[0]!,
    });
  }
  return listed;
}

export function seriesFor(slug: string, all: Artwork[]): Series | undefined {
  return seriesWithWorks(all).find((s) => s.slug === slug);
}
