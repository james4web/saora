# Artist Portfolio Template — Phase 1 (Design Prototype)

Reusable editorial portfolio template for fine artists (*websitesforartists*).
This phase locks the design with hardcoded/derived content — no CMS, no CSV.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
```

## How content & theming work

- **Artwork data** — `src/data/artworks.ts` is the *only* file that knows where
  artwork comes from. It globs `src/assets/artwork/*.webp`, derives `title`/
  `year`/`dimensions` from filenames, and fills `medium`, `price`, `status`,
  `series`, `description` with placeholders. It returns a typed `Artwork[]` —
  the exact shape the Phase 2 CSV/Google Sheets source will map onto.
- **Site config + theme** — `src/data/site.config.json` holds artist name, bio,
  statement, socials, email, and the theme tokens:
  - `accent` — any CSS color (injected as `--accent`)
  - `fontPairing` — `white-cube` (Schibsted Grotesk+Inter) | `print-room`
    (Fraunces+Hanken Grotesk) | `reading-room` (Newsreader+Archivo) |
    `catalogue` (Bodoni Moda+Lora). The design system lives at `/styleguide`
    on demo builds and at https://saora.co/design-system/
  - `layout` — `editorial` (asymmetric, varied scale) | `grid` (uniform) |
    `sidebar` (fixed left rail + image-first feed, scrollspy nav)
  - `scheme` — `light` (warm cream) | `white` (pure gallery white) | `dark`

  Plus `credit` — a config-toggleable "Site by …" footer link (an upsell
  seam: free tier shows it, paid removes it) — and an optional `exhibitions`
  array (year, title, venue, city, solo/group); the Exhibitions section
  renders only when the array is non-empty.

  Change any value, restart dev — the site restyles with zero code edits.
  All visual values flow through CSS custom properties in
  `src/styles/tokens.css`.
- **Motion** — `src/scripts/motion.ts` (Lenis + GSAP ScrollTrigger). Fully
  disabled under `prefers-reduced-motion`.

## Integration seams (Phase 2+ roadmap — not built)

- **CSV / Google Sheets** → replace the body of `getArtworks()` in
  `src/data/artworks.ts`. Nothing else changes.
- **Contact form backend** → the form is stubbed; wire to Netlify Forms or
  Formspree in `src/components/ContactForm.astro`.
- **CMS / settings UI** → writes `site.config.json`.
- **Multi-artist cloning, Three.js moment** → later phases.
