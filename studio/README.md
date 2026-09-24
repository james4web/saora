# Saora Studio

The back room of an artist's Saora site: works are kept, labelled and priced here; the site is the wall.
Guiding line: *"Your spreadsheet, dressed by Saora."*
Design canvas (current): https://claude.ai/artifact/Mfzo2ynShQQ5wzzj5fHbhb

**Status: private build, not released.** Phase 1 (front end to the design) done Sep 2026. Plan below.

## Online preview
https://saora-studio.netlify.app — Netlify site `saora-studio` (`bd7543bc-1059-49e3-995d-9c3af4f78d64`). Unlinked, `noindex` (meta + `_headers`).
Data lives in each visitor's own browser (localStorage), so nothing anyone does there reaches a real site.
Deploy (from a clean copy, so this README isn't served):

```
D=$(mktemp -d) && rsync -a --exclude README.md --exclude .netlify ./studio/ "$D"/ && netlify deploy --dir="$D" --prod --no-build --site bd7543bc-1059-49e3-995d-9c3af4f78d64
```

## Run it
No build step. The `saora-lab` launch config serves `saora/` on :3468, so the Studio is at
`http://localhost:3468/studio/`. `SaoraStudio.reset()` in the console restores the sample data (Adele's works).
Add `?fail=upload` to the URL to see the upload-failed state.

## Files
- `index.html` — shell (top bar, main, publish bar, drawer, modal).
- `css/studio.css` — tokens for the light theme (default: paintings read truer on a light wall) and dark
  (Appearance; the camera step is always dark). Gold = selected / active / primary.
- `js/store.js` — **the only data layer.** Every call returns a Promise. Today: localStorage.
  Phase 3 swaps its body for Netlify Functions; `app.js` does not change.
- `js/app.js` — the UI. Optimistic updates; a failed save puts the change back with a plain-words message.

## What works
- Works grid (2 col phone / 4 col desktop) and list; draft (gold frame + "Draft"), sold (red dot + "Sold"), hidden.
- Rehang: dedicated reorder screen on phones (48px handles, drag or arrow keys); drag straight on the grid on desktop.
- Work drawer (bottom sheet on phones, 440px side panel on desktop): autosave note, replace photo, title, year,
  medium, size, € price with "Was €X on your site", series picker with "+ New series", about, mark as sold,
  hide from site, delete with inline confirm.
- Add a work: camera (dark viewfinder) → straightened confirm (with upload-failed + Retry) → title + price → draft.
- Empty state for a brand-new artist.
- Appearance: curated type pairings × palettes (the SAME ids the templates render: white-cube / print-room /
  reading-room / catalogue × gesso / limestone / umber / porcelain) + a read-only "Your colours · designed for you"
  card for bespoke clients. Live preview of their site. No free pickers, ever.
- Publish bar: plain-words diff → Publishing (progress) → "Live on your site" → collapses after 4s.

## What is mocked
- Straightening/cropping (visual only), uploads (the downscaled photo is kept locally), publish (local snapshot),
  no sign-in.

## Build plan
1. ✅ Front end to the design, data behind `store.js`.
2. 🟡 Publishing foundation: client sites build on Netlify from their Google Sheet, triggered by a build hook
   (also removes James's manual redeploys). Code done for Adele (Sep 2026): `clients/adele/scripts/sync-sheet.mjs`,
   `netlify.toml`, sheet button in `docs/sheet-publishing/`. Waiting on: sheet shared + Netlify linked to GitHub.
3. Back end: Netlify Functions read/write the sheet + Drive (service account), magic-link sign-in (email via
   Resend), server-side photo processing (sharp), Publish → build hook. Needs from James: Google Cloud service
   account, Resend account.
4. Private beta with Adele, unlinked URL.
