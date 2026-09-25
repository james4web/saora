# Saora Studio

The back room of an artist's Saora site: works are kept, labelled and priced here; the site is the wall.
Guiding line: *"Your spreadsheet, dressed by Saora."*
Design canvas (current): https://claude.ai/artifact/Mfzo2ynShQQ5wzzj5fHbhb

**Status: private build, not released.** Phase 1 (front end to the design) done Sep 2026. Plan below.

## Online
https://saora-studio.netlify.app — Netlify site `saora-studio` (`bd7543bc-1059-49e3-995d-9c3af4f78d64`). Unlinked, `noindex`.

Two modes, one app (`js/store.js` decides):
- **Demo** (no key): sample studio in the visitor's own localStorage. What the public/portfolio link shows.
- **Live** (opened with `?key=…`, a private sign-in link): the artist's real studio through `/api`. The key is
  saved on the device and removed from the address bar. `SaoraStudio.signOut()` forgets it.

Deploy from inside `studio/` (static files from a clean copy so README/scripts aren't served; functions bundled):

```
D=$(mktemp -d) && rsync -a --exclude README.md --exclude .netlify --exclude netlify --exclude node_modules --exclude scripts --exclude 'package*.json' --exclude netlify.toml ./ "$D"/ && netlify deploy --dir="$D" --functions=netlify/functions --prod --no-build --site bd7543bc-1059-49e3-995d-9c3af4f78d64
```

## Languages
Two separate settings. **Studio language** (EN/ES switch in the top bar): the artist's choice, saved in their studio
(`uiLang`) so it follows them to every device; first visit follows the phone's language. **Site language**: what
visitors read, set by Saora in `sites/<id>.json` (`language`) and reported to the app as `siteLang`.
`js/i18n.js` holds the Spanish (Castilian). English is the source text; in Spanish the layer translates the Studio's
own words as they appear on screen. Anything the artist wrote (titles, series, their bio, the preview of their site)
sits inside `translate="no"` and is never touched. A label whose English word means different things in different
places carries its own Spanish in `data-es`. When the two languages differ, the About tab, Add a work and the work
panel say which language the site's words should be written in. Sign-in emails go out in the Studio language.
New Studio text: add its Spanish to `ES` (or a pattern to `RX` if it includes a number or a name); anything
missing simply stays in English.

## Back end (live mode)
Netlify Functions in `netlify/functions`, storage in Netlify Blobs (no external accounts). Details in `netlify/lib/core.mjs`.
- `GET/PUT /api/studio` (signed in): load / save works + appearance + about. Every save carries the revision it was
  based on; if another device saved first the answer is 409 with the newer studio (nothing is overwritten).
  Hourly backups of the working studio; every published version is kept (`history`).
- `POST /api/photo` (signed in), `GET /api/photo/<site>/<file>` (public). The app uploads the site image, the
  original (for re-cropping) and a 640px thumbnail for its own grid.
- `POST /api/publish` (signed in): drafts go live, snapshot + history written, the site's build hook called.
- `GET /api/published/<site>` (public): what the site builds from (hidden works excluded).
- `/api/admin/*` (admin key only, used by `tools/`): artist records, sign-in keys, revoke, history, restore.
- `POST /api/signin` + `/api/signin/verify`: email sign-in links. Dormant until `RESEND_API_KEY` and
  `SAORA_MAIL_FROM` (e.g. "Saora Studio <studio@saora.co>", domain verified in Resend) are set on this site.
Artist records and keys live in storage (`sites`, `keys`); the old env vars STUDIO_KEYS / STUDIO_SITES are still
read as a fallback. Admin key: `~/.saora/admin.json` on James's Mac; only its hash (`ADMIN_KEY_HASH`) is on Netlify.
New artist: `node tools/new-site.mjs …` (see the repo README).

## Test site (user testing)
`sandbox/studio-test` → https://saora-studio-test.netlify.app (site `c2bfa946-c3db-483c-8d1e-642641abd575`).
Collection template; sample art = Mackintosh watercolours (public domain). It builds ONLY from the Studio's Publish
(build hook; repo read via a read-only GitHub deploy key, no push webhook). Seeded with `scripts/seed-test-site.mjs`.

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
- Add a work: camera (dark viewfinder) → crop to the painting (4 corner handles + magnifier, perspective-straightened on the
  phone by `js/crop.js`) or keep the whole photo → title + price, optional details → draft. The original photo and
  the corners are kept on the work (`orig`, `crop`), so "Adjust crop" in the work drawer can redo it any time;
  "Replace photo" goes through the same crop screen.
- Empty state for a brand-new artist.
- Appearance: curated type pairings × palettes (the SAME ids the templates render: white-cube / print-room /
  reading-room / catalogue × gesso / limestone / umber / porcelain) + a read-only "Your colours · designed for you"
  card for bespoke clients. Live preview of their site. No free pickers, ever.
- About tab: statement, bio (blank line = new paragraph), availability line, email (a half-typed address never
  replaces a working one), Instagram, exhibitions (add, edit inline, remove with confirm; newest first on the site).
  Name, tagline and design stay Saora-owned. Built into the site by `pull-studio.mjs`.
- Appearance live preview: live studios show the REAL site in a frame (`?studio-preview=1`), restyled instantly by
  postMessage as options are tapped (the template's Base.astro has a dormant script that only accepts curated type ids
  and plain colours). Desktop has a Desktop | Phone toggle; phones get the phone site. The demo keeps the miniature.
  Local testing: `localStorage.setItem('saora-preview-url', 'http://localhost:4331')` with the test site running.
- Publish bar: plain-words diff → Publishing (progress) → "Live on your site" → collapses after 4s.

## What is mocked
- No automatic corner detection yet (the artist places the corners; the viewfinder corners are decorative), uploads (the downscaled photo is kept locally), publish (local snapshot),
  no sign-in.

## Build plan
1. ✅ Front end to the design, data behind `store.js`.
2. 🟡 Publishing foundation: client sites build on Netlify from their Google Sheet, triggered by a build hook
   (also removes James's manual redeploys). Code done for Adele (Sep 2026): `clients/adele/scripts/sync-sheet.mjs`,
   `netlify.toml`, sheet button in `docs/sheet-publishing/`. Waiting on: sheet shared + Netlify linked to GitHub.
3. 🟡 Back end: DONE for the test site (Sep 2026) on Netlify Functions + Blobs, private-link sign-in, Publish →
   build hook → site rebuilds from the Studio. Still to do: email sign-in links (Resend), sheet import/export,
   server-side photo processing.
4. Private beta with Adele, unlinked URL.
