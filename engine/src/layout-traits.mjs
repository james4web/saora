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
 *   grid    'editorial'  varied rows (duos, solos, full-bleed wides)
 *           'grid'       uniform grid
 *
 * @typedef {{ nav: 'top' | 'rail', series: boolean, home: 'tiles' | 'onepage' | 'feed', grid: 'editorial' | 'grid' }} LayoutTraits
 */

/** @type {Record<string, LayoutTraits>} */
export const LAYOUT_TRAITS = {
  collection: { nav: 'top', series: true, home: 'tiles', grid: 'editorial' },
  editorial: { nav: 'top', series: false, home: 'onepage', grid: 'editorial' },
  grid: { nav: 'top', series: false, home: 'onepage', grid: 'grid' },
  sidebar: { nav: 'rail', series: false, home: 'onepage', grid: 'editorial' },
  folio: { nav: 'rail', series: true, home: 'feed', grid: 'editorial' },
};

export const LAYOUTS = Object.keys(LAYOUT_TRAITS);

/** @param {string} layout @returns {LayoutTraits} */
export function traitsFor(layout) {
  const traits = LAYOUT_TRAITS[layout];
  if (!traits) throw new Error(`Unknown layout "${layout}". Use one of: ${LAYOUTS.join(', ')}`);
  return traits;
}
