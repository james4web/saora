# Template 3 — "Collection" — Build Plan

**Status:** Greenlit (July 2026). Demand confirmed: client #1 (established artist, many years of work)
is asking to present her work as collections / bodies of work — neither existing template supports that.

**Working name:** `templates/collection`

---

## Why this template exists

Editorial and Sidebar are flat feeds: one stream of works. Established artists present
*bodies of work* — named series with their own framing text, spanning years. This template's
structural difference is series-first navigation, plus a dedicated About page for the long
bio / CV / press that a mid-career artist actually has.

Target segment: mid-career artists with gallery history. The highest willingness-to-pay
segment — this is the "proper artist site" a gallery expects.

## What it is NOT

- Not a redesign of the other two templates.
- Not a CMS — same static Astro + spreadsheet model as the others.
- Not speculative — client #1 is the design partner; her content shapes it, the demo persona ships after.

---

## Site architecture

```
/                     Home — statement + one tile per series (cover image, title, years, count)
/series/<slug>/       Series page — intro text + works grid for that series
/work/<slug>/         Work detail (same pattern as existing templates; back link → its series)
/about/               Dedicated page — long bio, portrait, statement, CV (solo/group/awards/
                      press/collections), optional studio image
/                     Contact stays a home-page section (form + email), same as existing templates
```

Navigation: `Work · About · Contact` (Work = home). Series pages breadcrumb back to home.

## Data model (extends, doesn't replace)

- `Artwork.series` **already exists** — it becomes load-bearing: works group by it.
- New `series` config block (in `site.config.json` or `series.json`): per series —
  `title, slug, intro (2–4 sentences), yearsLabel, order, coverSlug (optional; default = first work)`.
- Works with no/unknown series fall into an "Other works" group so nothing ever disappears.
- **Spreadsheet:** "Series (optional)" column already exists in the client sheet. Add a small
  `Series` tab: Title | Intro text | Order. Update `saora-artist-content-template.xlsx` + examples.

## i18n — built right from day one

This template gets the proper `language: "en" | "es"` config setting (the thing Editorial
lacks — it's hardcoded Spanish after the gallery-demo translation):

- `src/i18n.ts` — one dict of all chrome strings (nav, facts labels, Sold/POA, form, footer), EN + ES.
- Config picks the language; `<html lang>` set from it.
- ~25 strings. The ES translations already exist (lift from the Editorial translation pass).
- Later, Editorial gets retrofitted to this pattern (part of the consolidation TODO).

## Design direction

Distinct personality — the current two are both quiet/light. This one is the bold one:

- **Dark-ground by default** (`scheme` stays configurable — the token system already supports
  light/white/dark; demo ships dark).
- Full-bleed imagery, large confident serif, works breathe one-per-viewport on series pages.
- Home = almost no text: statement line + series tiles. The About page absorbs the words.
- Reuse the proven token architecture (`tokens.css`, `data-scheme`, fontPairing) — new values,
  same system.
- **Fork from `templates/sidebar`** (clean English source; Editorial is hardcoded ES).

## Demo persona (after client work, before saora.co listing)

- **Not another painter** — a photographer (widens perceived range; suits dark full-bleed).
- 3 series × 6–10 works, realistic recent years, plausible descriptions —
  apply the credibility standards from the July 2026 demo fixes (no dev text, no vintage years,
  persona-consistent mediums/prices/dimensions).
- Deploy as its own Netlify demo site; add third card to saora.co templates section
  ("A growing collection of templates" copy already promises this).

---

## Build phases

**Phase 0 — client requirements (blocks nothing, do immediately).**
Ask client #1: series names + which works belong where; rough intro text per series; does she
want prices shown / enquiries / sold markers; About content (bio, CV, press, portrait photo);
language (ES/EN/both?). Her answers are the spec.

**Phase 1 — scaffold (1 session).**
Fork sidebar → `templates/collection`. Series grouping in `artworks.ts`, series config,
routes for `/series/<slug>/` + `/about/`. Ugly but navigable with placeholder content.

**Phase 2 — design pass (1–2 sessions).**
Tokens, type scale, dark scheme, home tiles, series page rhythm, About layout, work detail.
Desktop + mobile. Iterate in preview against real client images if available by then.

**Phase 3 — i18n + polish (0.5 session).**
`i18n.ts` EN/ES, `lang` attr, form states, reveal animations, lightbox — reuse existing solutions.

**Phase 4 — client #1 on it (the actual deliverable).**
Her spreadsheet → `works.csv` ingestion (the already-planned Phase-2 swap of `getArtworks()`),
her images, her series config → deploy to her Netlify site + domain. **This is the revenue step.**

**Phase 5 — demo + marketing (after she's live).**
Photographer demo persona, demo Netlify site, third template card on saora.co,
battlecards/examples updated if worth it.

Realistic total: ~4–5 focused sessions. Phases 4 and 5 are deliberately ordered:
client first, marketing after.

## Decisions locked

- Design in code directly (preview-driven), not via Claude Design round-trip — the two existing
  templates provide the proven component vocabulary and quality bar; CD adds days here.
- One repo, `templates/collection`, per-client copies same as the other templates (stage-1 model).
- CSV ingestion gets built in Phase 4 regardless — it was already on the roadmap for client #1.

## Open questions (for James / the client)

1. Her language — ES only, or ES + EN toggle? (Toggle = more work; recommend single language per site, it's a config value.)
2. Does she want e-commerce-ish signals (prices) or gallery-style (POA/enquire only)?
3. Domain: does she own one already?
4. Demo persona timing — OK to delay saora.co listing until she's live? (Recommended: yes.)
