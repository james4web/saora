/**
 * Every template is a named combination of traits. Pages and components read the traits,
 * never the layout name, so a new template is one line here, not new conditions in every file.
 * Shared with prepare-site.mjs (validation) and tools/check-all.mjs (build checks).
 *
 *   nav     'top'   fixed header across the top
 *           'rail'  fixed left rail, content in a right column
 *   series  true    multi-page: a page per series and a separate About page
 *           false   one page: work, about, exhibitions and contact on the home page
 *   home    'tiles'    statement, then one tile per series
 *           'onepage'  everything on one scroll
 *           'feed'     every work in hang order, contact below; each series page is the same
 *                      feed filtered to that series (the rail lists the series)
 *           'index'    art-world conventions: installation view (or newest work), works index by
 *                      series, the first series as a captioned catalogue, selected exhibitions, texts
 *   grid    'editorial'  varied rows (duos, solos, full-bleed wides)
 *           'grid'       uniform grid
 *           'catalogue'  three across at true proportions, each with a full gallery caption
 *
 * @typedef {{ nav: 'top' | 'rail', series: boolean, home: 'tiles' | 'onepage' | 'feed' | 'index', grid: 'editorial' | 'grid' | 'catalogue' }} LayoutTraits
 */

/** @type {Record<string, LayoutTraits>} */
export const LAYOUT_TRAITS = {
  collection: { nav: 'top', series: true, home: 'tiles', grid: 'editorial' },
  editorial: { nav: 'top', series: false, home: 'onepage', grid: 'editorial' },
  grid: { nav: 'top', series: false, home: 'onepage', grid: 'grid' },
  sidebar: { nav: 'rail', series: false, home: 'onepage', grid: 'editorial' },
  folio: { nav: 'rail', series: true, home: 'feed', grid: 'editorial' },
  book: { nav: 'top', series: true, home: 'index', grid: 'catalogue' }, // shown to artists as "Classic"
};

export const LAYOUTS = Object.keys(LAYOUT_TRAITS);

/** @param {string} layout @returns {LayoutTraits} */
export function traitsFor(layout) {
  const traits = LAYOUT_TRAITS[layout];
  if (!traits) throw new Error(`Unknown layout "${layout}". Use one of: ${LAYOUTS.join(', ')}`);
  return traits;
}
