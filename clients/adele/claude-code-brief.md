# Claude Code Brief — Artist Portfolio Template (Design Prototype Phase)

> Paste this whole document into Claude Code from an empty project folder.
> This is **Phase 1: lock the design**. Build a polished, static prototype with
> hardcoded content. Functionality (CMS, live data, theming UI) comes in later
> phases — but scaffold the architecture so those layers slot in without a rewrite.

---

## Project

I'm building a reusable website template for fine artists that I'll offer as a
self-serve product (working name: *websitesforartists*). The core problem: almost
every fine-artist website looks like a PDF — rigid uniform thumbnail grids, lifeless
typography, no craft — because they're built on generic gallery platforms. My
differentiator is **genuinely good editorial design + fast-loading, optimized
images + a dead-simple handoff for non-technical artists.**

**The art must always have priority of visual impact.** Minimalism is essential —
but minimal means *considered and restrained*, NOT undesigned or generic. The
design personality lives in typography, spacing, grid composition, and restrained
motion — never in chrome that competes with the artwork.

## What to build in THIS phase

A single, scrollable, responsive prototype homepage + work-detail view, using the
**real placeholder images I'm providing** (see "Images" below). Goal is to **feel
the design** in a browser: real type, real grid, real scroll motion, real hover and
detail-view transitions. No CMS, no live data, **no CSV authoring** — keep this
phase about design, not content plumbing.

## Images (provided)

I have a folder of ~18–20 real artwork images (`.webp`). I'll tell you the path; copy
them into the project's assets folder. **Do NOT make me hand-author a spreadsheet.**
Instead, generate the caption data yourself: derive `title` and `year` from each
filename where possible (e.g. `Luna-2023.webp` → "Luna", 2023; `Duet-I.webp` →
"Duet I"), and fill `medium`, `dimensions`, `price`, `status` with sensible
placeholder values once, in code. The captions only need to exist so the design's
caption + detail-view treatment is real — accuracy doesn't matter yet.

## Tech stack (decided — don't substitute)

- **Astro** (static output). Chosen for native image optimization, content
  collections, free per-work routes, and near-zero shipped JS.
- **Lenis** for smooth scroll.
- **GSAP + ScrollTrigger** for scroll-reveal and pinning. Keep it restrained.
- **astro:assets / sharp** for responsive images (AVIF/WebP, multiple sizes,
  lazy-load, blur-up placeholder).
- No Three.js / WebGL in this phase. No Tailwind — use plain CSS with custom
  properties (design tokens) so the theming system is transparent and swappable.
- Target: Lighthouse performance 95+, no layout shift, fast LCP.

## Architecture (set up now, even though content is hardcoded)

Structure the project so later phases drop in cleanly:

- All artwork data flows through **one isolated data module** that returns a typed
  list of artworks. In this phase it builds that list from the local image files +
  filename-derived captions described above. Keep this module the *only* place that
  knows where data comes from, so Phase 2 can swap it for a CSV / Google Sheets pull
  without touching any component.
- All site/artist settings + theme choices come from a single
  `src/data/site.config.(yaml|json)`: artist name, bio, artist statement, social
  links, contact email, and theme tokens (accent color, font-pairing key, layout
  mode). Read every themeable value from CSS custom properties driven by this
  config — no hardcoded colors or fonts anywhere in components.

### Artwork data shape (in code — no CSV this phase)
Each artwork: `filename, title, year, medium, dimensions, price, status, series,
description, order`. This is the shape the data module returns and the shape the
future CSV/Sheets will map to — so define it as a type now, even though you're
generating the values from filenames + placeholders.
- `status`: one of `available | sold | poa` (price-on-application).
- `price`: blank allowed; if blank or status is `poa`, show "Price on application".
- `order`: integer for manual sort.

## Sections / components

1. **Header** — artist name (display type) + minimal nav (Work / About / Contact),
   smooth-scroll anchors. Quiet, sticky or fade-on-scroll. Does not compete with art.
2. **Hero** — restrained: artist name, one-line statement, "available for work" or
   similar status. Type-led, lots of negative space. No stock gradients.
3. **Work** — the heart. An **editorial grid, NOT a uniform thumbnail grid.** Vary
   image scale intentionally; allow asymmetry and generous negative space. Must
   degrade gracefully from ~10 to ~40 works. Each item shows the work, with
   title/year/medium appearing elegantly (e.g. on hover or below). Clicking a work
   opens a **work-detail view**: a modal/overlay on desktop with a real,
   shareable URL per work (`/work/[slug]`) so artists can link a specific piece.
   Detail view shows the large image + full caption data (title, year, medium,
   dimensions, price/status, description) and prev/next navigation.
4. **About** — artist bio + statement, optional portrait, social links.
5. **Contact** — a clean contact form. Stub the submission for now (no backend),
   but structure it to later wire up to Netlify Forms / Formspree. Include name,
   email, message; accessible labels; success/error states.

## Design system (define explicitly — this is what escapes the "PDF" look)

- **Type:** Implement a small set of **curated font pairings**, selectable via the
  `font-pairing` token in site.config. Provide at least three, using
  freely-hostable fonts (Fontsource / Google Fonts), e.g.:
  - *Editorial* — Fraunces (display) + Inter (text)
  - *Modern* — Space Grotesk / Schibsted Grotesk (display) + Inter (text)
  - *Classic* — Newsreader (display) + a clean grotesk for captions
  Use a real **modular type scale** (define the ratio and steps as CSS custom
  properties). Type is the primary carrier of personality — make it considered.
- **Color:** Near-monochrome UI (ink + paper neutrals) + a single configurable
  accent token. Let the artwork supply the color in the page; keep chrome quiet.
- **Spacing:** Define a spacing scale as custom properties and use it consistently —
  generous margins and vertical rhythm. Whitespace is a feature, not waste.
- **Layout mode:** expose a `layout` token with at least two values
  (`editorial` = asymmetric/varied scale, `grid` = clean uniform) so the same
  codebase can feel different per artist.
- **Dark/light:** support both as a token if cheap to do.

## Motion rules (restraint is the whole point)

- Smooth scroll (Lenis). Images reveal on scroll via GSAP ScrollTrigger — subtle
  fade + slight mask/translate, staggered. Reveal should feel intentional, paired
  with the blur-up image placeholder so nothing janks in.
- Tasteful hover on works (gentle scale / caption reveal). Smooth open/close
  transition for the work-detail view.
- NO motion on everything. No bouncing, no parallax overload, no decorative
  animation that pulls focus from the art. Honor `prefers-reduced-motion` fully.

## Deliverables / acceptance criteria

- Runs with `npm install && npm run dev`; builds clean with `npm run build`.
- The provided artwork images rendering through the optimized image pipeline, with
  filename-derived captions, via the isolated data module (no CSV).
- Homepage (hero → work grid → about → contact) + per-work detail route, all
  responsive (mobile, tablet, desktop) and accessible.
- Changing a value in `site.config` (accent color, font-pairing, layout mode)
  visibly changes the site with no code edits — prove the theming system works.
- A short `README.md`: how to run it, how the CSV + config drive content, where the
  Google-Sheets / CMS / Forms integration points are stubbed, and the phase roadmap.
- Keep components small and the data-loading isolated, so Phase 2 can replace the
  data source without touching the design.

## Out of scope this phase (note as roadmap in README, don't build)

- Google Sheets data pull, CMS/settings UI, live contact-form backend,
  multi-artist cloning, Three.js/WebGL moment. Leave clean seams for each.

## Start by

Proposing the project structure and the design-token + type-scale definitions for
my approval BEFORE building out all components, so we lock the design language
first. Then build the homepage, then the work-detail view, then about + contact.
