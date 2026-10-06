# New template: "Folio" (build plan)

**Status:** Phases 1 and 2 done, Phase 3 under way (October 2026).
**What it is:** the Sidebar look (fixed left rail, image-first) with Collection's series. For artists
who want the quiet Gallery feel but whose work falls into bodies of work.

---

## Decisions (James, Oct 2026)

1. **The rail is the navigation.** Series names are listed in the rail under Work, with an active state.
2. **Home is a feed of recent work**, with the series acting as filters.
3. **Mobile:** same as Sidebar today. The rail collapses to the top bar and menu; the series list lives in the menu.
4. **Name:** Folio.
5. **Feed order:** the artist's hang order from the Studio, not newest first.
6. **Demo content only.** Templates, demos and previews use the demo personas (Maren Holt etc.), never a
   client's real work. Preview Folio with `sites/demo-folio.json` (Maren Holt's Studio data).

## How "series as filters" works

Each series is a real page, not a JavaScript filter:

```
/                  All work: the feed, every work in hang order. "All work" is active in the rail.
/series/<slug>/    The same feed, only that series, with its intro text on top. That series is active.
/work/<slug>/      Work detail. Back link and prev/next stay inside the work's series.
/about/            Long bio, CV, exhibitions (Collection's About page, in the rail shell).
/#contact          Contact stays a section at the bottom of the home page.
```

Why real pages: works with JavaScript off, every series has a shareable URL, Google indexes each series,
and the browser back button behaves. Visually it still reads as filtering: same feed, same rail,
only the active item and the works change. View Transitions keep the switch smooth.

Rail order:

```
Artist name
Work
  All work
  Series one
  Series two
  Other works        (only if some works have no series, same rule as Collection)
About
Contact
```

## Engine change first: split `layout` into traits

Today one value, `theme.layout`, decides two separate things, and the checks are spread across
Shell, Header, index, work/[slug], series/[slug], [about] and tools/check-all.mjs:

| layout     | navigation | structure |
|------------|-----------|-----------|
| collection | top       | series, multi-page |
| editorial  | top       | one page |
| grid       | top       | one page |
| sidebar    | rail      | one page |
| **folio**  | **rail**  | **series, multi-page** |

Done (Phase 1, October 2026):

- `sites/<id>.json` keeps a single `layout` value. That stays the product vocabulary (a template name).
- `engine/src/layout-traits.mjs` maps each layout to traits:
  `nav: "top" | "rail"`, `series: true | false`, `home: "tiles" | "onepage"`, `grid: "editorial" | "grid"`.
  It is the one list of layouts: prepare-site.mjs validates against it and tools/check-all.mjs reads it.
- `engine/src/layout.ts` exports this site's traits. Pages and components import `layout` and check
  traits, never layout names. Folio is one new line in the map plus `home: "feed"`.
- Verified: Adele's content built under all four existing layouts before and after the change,
  identical HTML in every case.

## Build phases

**Phase 1: traits refactor (no visual change).** Done, see above.

**Phase 2: Folio routes and rail.** Done. `folio` is in the layout map (`home: "feed"`); FeedHome.astro is
the home; series pages render the same WorkGrid filtered to the series; SideRail lists All work and every
series with aria-current ("page" on that page, "true" on a work inside it); About uses the rail shell.
The other four layouts render the same markup and pixel-identical screenshots as before.
On mobile the series list is hidden and Work goes to All work until the Phase 3 menu exists.
Original scope:
Add `folio` to the layout map. Series list in SideRail with active state (aria-current="page").
Series page variant in the rail shell: intro + WorkGrid filtered. About page in the rail shell.
Work detail back link and prev/next scoped to the series.

**Phase 3: design pass.** In progress. Done so far:
- Type (James): rail name `--text-2` (desktop), series page title `--text-4`, series description upright
  body font, never italic serif. Collection's series description and home statement/numbers are upright too.
- Mobile menu: the top bar shows the name and a Menu button. It is a `<details>` element (works without
  JavaScript) that drops a full-height panel: Work, All work + every series (current one marked), About,
  Contact, then status, location, email, social. Closes on Escape and when a link is followed; the page
  behind doesn't scroll while it's open; the demo style panel hides while it's open.
Original scope:
Rail type scale for a longer list (series titles can be long: wrap, don't truncate). Series intro
treatment above the feed. Mobile menu with the series list. Light scheme by default (it's the Gallery
family); scheme stays configurable.

**Phase 4: demo site.** Demo site DONE 7 Oct 2026: saora-folio.netlify.app (Netlify 136b932b-8f42-4a59-8f47-9f2a6b8addef), its own studio `demo-folio` (the Collection demo's works and words copied in with their own photos), Print Room on Gesso by default, style panel on, indexable. Still to do: the saora.co templates card (EN and ES), and whether Folio gets its own persona.

**Gotcha:** tools/new-site.mjs links the repo before it sets SAORA_SITE, so Netlify's first automatic build uses the default site. Run `node tools/rebuild-all.mjs --only <id>` once after new-site.
`sites/demo-folio.json`, own Netlify site, seeded demo persona (3 series, believable works),
StylePanel on. Fourth card in the saora.co templates section, EN and ES.

**Phase 5: tooling and docs.**
`tools/new-site.mjs --layout folio`, README layout list, Studio copy if it names templates anywhere.

## Open questions

1. ~~Order of the feed~~ Decided: hang order.
2. Should a series page show the series intro only, or also years and work count like Collection's tiles?
   Phase 2 shows years and count (same as Collection); easy to drop in the design pass.
3. Demo persona: which medium? The Sidebar demo is a watercolourist (Maren Holt). Something different
   widens the range, for example a printmaker or a ceramicist (photographed work).

## Audit (7 Oct 2026, Claude Code)

- **Regression check:** collection, editorial, grid and sidebar were built on the pre-Folio commit (efae3a5) and on HEAD, and every page and screenshot was compared. Editorial and grid are identical. Sidebar is visually identical (only the stylesheet bundling changed). Collection's only change is the intended upright text.
- **Fixed in 1c34bc2:**
  - No em dashes in generated copy: year ranges `2023–2026`, the contact text (EN/ES), the form error and alt text.
  - The rail status dot aligns with the first line when the status wraps (Sidebar too).
  - Demo taglines and press titles.
  - `Tutorial videos/` is no longer tracked (it contains client artwork).
- **Left as is:** the page-title separator ` — ` (browser tab and Google convention). Change it only if James asks.
- **Design pass, built 7 Oct (James approved all five):**
  - Limestone muted text darkened (4.43:1 to 4.84:1, every template).
  - A skip link to the content on every template (focuses main; capture-phase handler so the page router doesn't swallow it).
  - More space between rail series items.
  - The Folio home's featured image is capped so it and its caption fit on screen.
  - The Folio home's "All work" header is hidden on phones.
- **Original proposals (now done, see above):**
  - Cap the home page's featured first image height (it runs past the fold on desktop) so its caption stays in view.
  - Hide the "All work · years" header on mobile so the feed opens image-first.
  - Phase 4 demo: a light palette and its own persona, so it doesn't look like the Collection demo.
- **Still waiting on James:** the go to rebuild Adele's site (`node tools/rebuild-all.mjs --only adele`). It will pick up the upright text and the em-dash fixes.
