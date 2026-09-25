> **Sep 25 2026:** Adele's site now builds from `engine/` with her settings in `sites/adele.json` and her content in
> Saora Studio (studio id `adele`). The old copied-template folder and the Google Sheet pipeline are retired. Notes below are history.

# Adele Mohsenin — CLIENT #1

## Site
- **Domain:** ✅ **LIVE at https://adele-mohsenin.com (Jul 15 2026).** Bought via Squarespace Domains (DNS stays at Squarespace, records point to Netlify — the agency model). Netlify custom_domain + www alias set; astro.config.mjs `site` = the real domain (canonical/og/sitemap derive from it). DNS in Squarespace: deleted the whole "Squarespace Defaults" preset (4 A records + www CNAME + HTTPS record, all Squarespace-hosting junk) → added custom records: A `@` → `75.2.60.5`, CNAME `www` → `saora-adele.netlify.app`. Left `_domainconnect` CNAME + Email-Security TXT (`_dmarc`/SPF/`_domainkey`) untouched (email records). Verified: apex+www resolve, SSL issued (both domains), www→apex + http→https both 301, canonical correct. Netlify fallback URL still saora-adele.netlify.app.
- **⚠️ TODO (GSC):** add https://adele-mohsenin.com as a new GSC property + submit its sitemap (`/sitemap-index.xml`). The old netlify.app preview was never a real GSC property, so this is a fresh add, not a migration.
- **Netlify site ID:** `bb10f85d-6b20-4610-9a06-5818438fa573` (fallback: https://saora-adele.netlify.app)
- **Template:** collection
- **Template copied on:** 2026-07-08 (SEO pass synced 2026-07-08)
- **Language:** en ✅ CONFIRMED (she switched; her sheet rebuilt on the ENGLISH template — `content/Adele Mohsenin - works.xlsx`)
- **Scheme / accent:** dark / sand-gold `#E6BC85`
- **Palette v4 (Jul 15, CURRENT — James's request "bg #04556f incl. header, light text, Claude picks accent"):** deep petrol ground `#04556f`, raised `#0A627D`, ink `#EEF6F8` (7.6:1), muted `#B8D3DB` (5.3:1), line `rgba(238,246,248,0.18)`, display headings + accent warm sand-gold `#E6BC85` (4.7:1 — passes small text; petrol+gold pairing, nods to Persian-miniature gold and her v1 gold). Scheme `dark`. Verified in preview: home/series/work/footer all clean, no stray light surfaces.
- **Palette v2/v3 (superseded):** pale-aqua ground `#B5F9F3` (v3 — `#47C4B8` felt too intense), raised `#9FE9E2`, ink `#0C1F1D`, muted `#124A44`, display headings + accent indigo `#484E76` (James's pick after vermillion `#762613` and dark indigo `#2D3047`; on the pale ground 6.78:1). Scheme was `light`.
- **Palette v1 (superseded):** dark teal `#0D4A45` / gold `#C49A5A`
- **⚠️ Her sheet's Look & feel cells still say the old teal/gold "(approved)"** — update them once she approves v2, so the sheet stays the source of truth.

## Content
- **Drive folder:** My Drive > Saora > saora-example-folders > saora-Adele
- **Content update (Jul 15 2026):** sheet grown 13 → **35 works** (21 Portraits / 8 Landscapes / 6 Other) — ingested to works.json + all 35 images in `src/assets/artwork/`, built (40 pages) + deployed live. **Drive image source moved:** her images folder now lives in **My Drive › Saora › Artist sites** (Drive folder, NOT local); images-folder Drive id still `18kXkEZCQAErzm32fEXHRMJhT1ugEjNw9`. Local mirror `~/Desktop/Adele-images` had 33/35 (missing the 2 newest); pulled `dreaming.avif` + `golden-girl.avif` from Drive via `download_file_content` → saved-to-disk base64 → `jq -r .content | base64 -d` (RELIABLE — base64 never passes through model output; validated exact byte-size + AVIF magic). This is the working pattern for Drive binaries, supersedes the "drag-drop only" note. **Copy edits made (flag to James):** normalised medium trailing periods; fixed "gouash"→"gouache" (The Phoenix); reworded Portrait-Leila medium ("...with touch of chalk size" → "Watercolor with gouache, with a touch of chalk"). Titles kept verbatim (incl. "Birds of Freedom: 1/2", "Portrait - Leila"). Statuses: Enquire→available (26), Not for sale→nfs (9).
- **Her sheet:** `Adele Mohsenin - obras.xlsx` (superseded by the EN rebuild) (Drive id `1kKGtkGXirnKgD8f4W8-yNkcPA9ixeEiA`) — PARTIALLY FILLED (Jul 7): real name, full real bio (Persian-born, Petgar Art School Tehran, Persian Miniature; Fine Arts Madrid; portraits/miniatures/landscapes), email adele@yahoo.com, template=Collection. Works/exhibitions/Instagram still example placeholders. Rebuilt copy on NEW structure (Series tab + Look & feel pre-filled with approved palette) archived in `content/` — upload to Drive replacing the old one.
- **Images:** 13 in (featured set). ⚠️ `Marques-de-los-Aquas.avif` = INSTAGRAM SCREENSHOT (username bar visible) — replace. 5 files < 1600px (Hugs 659px smallest) — request originals when convenient.
- **✅ REAL CONTENT LIVE on preview (Jul 9):** 12 works, her series, bio, statement (statement + availability line DRAFTED by us — get her sign-off). Copy-pass flags: 'Marques de los Aquas' likely 'Marqués de Dos Aguas'; title caps inconsistent (Lonja valencia / Self portrait); mediums verbatim ('Oil and canvas', 'On canvas with oil'). Landscapes cover Two-boats.avif has no work row -> falls back to Vuelo.
- **Drive images folder:** TBD
- **Contact email (enquiries go to):** adeleart61@gmail.com (updated Jul 2026 at her request; was adele@yahoo.com). ⚠️ An email change is TWO places: site config AND the Netlify form-notification hook (`6a4f6996f55bb500dfc05b1e`) — update both or enquiries keep going to the old inbox.

## Business
- **Setup fee paid:** TBD
- **Renewal:** €120/yr — due TBD (calendar reminder set: no)
- **Notes:** ✅ CONTACT FORM WIRED (Jul 9): Netlify form `contact` id `6a4f6497dc719e00070dd6f3`, email notification -> adeleart61@gmail.com (hook `6a4f6996f55bb500dfc05b1e`), ignore_html_forms=false. Enquire mailto buttons already worked. **Custom domain coming in a few days — Netlify Forms + notification carry over automatically, no re-wiring.**
- **Prev notes:** Chose Collection. Requested teal bg + gold display headings (her inspector mockups, Jul 2026) — built via theme.colors.

---

# Process checklist — run top to bottom for every client

## Phase 1 — Kickoff (day the client says yes)
- [x] Copy template → `clients/<slug>/` (`rsync -a --exclude node_modules --exclude dist --exclude .netlify --exclude .astro templates/<tpl>/ clients/<slug>/`), then `npm install`
- [x] Copy this CLIENT.md template in, fill the header sections
- [x] Add row to `CLIENTS.md`
- [ ] Set `language` (en | es) in `site.config.json` — ASK, don't assume
- [x] Set theme: scheme + accent; custom palette via `theme.colors` (translate their Look & feel request into tuned, contrast-checked tokens — never paste their raw hexes unchecked)
- [x] Create Netlify site `saora-<slug>` → record FULL site ID above + write `.netlify/state.json`
- [x] Add dev entry to `.claude/launch.json` (next free port)
- [x] Build + deploy the colourway preview
- [ ] Send in ONE message: preview link + their Google Sheet copy + Drive images folder ("this is the room your work will hang in" — the live URL is the content accelerator)
- [ ] Collect €200 (Stripe link / transfer) → record date above
- [ ] Set renewal calendar reminder (12 months out) → record above

## Phase 2 — Content arrives
- [x] Export Works tab → `works.csv`; images → `src/assets/artwork/`
- [x] Run CSV ingestion (`getArtworks()` reads the CSV — real data, never hand-typed)
- [x] Series tab → `src/data/series.ts` (titles, intros, covers; every work tagged — untagged works land in "Other works")
- [x] About tab → `site.config.json` (name, tagline, statement, bio/aboutLong, availability, location, email, socials)
- [x] Exhibitions + press → config
- [ ] The one human SEO task: bio/statement naturally contains their NAME + medium + city
- [x] Image quality check: resolution ≥ ~1600px on the long edge, correct orientation, no phone-screenshot crops — chase better files now, not after launch
- [ ] Blank prices intended? Confirm "Price on application" works are meant to be POA
- [x] Build + deploy preview → client review round (collect all tweaks in one pass, apply, redeploy)

## Phase 3 — Pre-launch (after client approves the preview)
- [x] **Wire the contact form** — template forms are STUBS (fake success, nothing sent!). Replace the stub in `scripts/forms.ts` with a POST to Netlify Forms; add `data-netlify="true"` + `netlify-honeypot="bot-field"` + hidden bot-field input + hidden `form-name` input (copy the working pattern from `site/index.html`)
- [x] Real artist email in `site.config.json` (enquiry mailto links + form)
- [x] Netlify form notifications → artist's email (site settings → Forms → notifications)
- [ ] Analytics? (ask client; GA4 property in their name if yes)
- [ ] Custom domain connected + HTTPS (they own the domain — that's the promise)
- [ ] **Swap `site` in astro.config.mjs to the custom domain** + rebuild (canonical/og:url/sitemap derive from it)
- [ ] Full click-through: every series, several works, lightbox, prev/next, back-links, About, footer links
- [ ] Test on a real phone (yours AND ask them to check theirs)
- [ ] Share test: paste a work URL into WhatsApp — artwork og:image card shows

## Phase 4 — Launch day
- [ ] Final build + deploy to the custom domain
- [ ] **Send a real test enquiry through the live form → confirm it lands in the artist's inbox**
- [ ] Register domain in Google Search Console + submit `sitemap-index.xml`
- [ ] Commit the client folder (git = the backup)
- [ ] Send launch email: live link + "how to update your site" recap (edit sheet → email us) + what's included
- [ ] **Ask for the testimonial** (a sentence, while they're delighted)
- [ ] **Ask for referrals**: "do you know two artists who'd want this?"
- [ ] Nudge them to announce it (their Instagram/mailing list) — their audience is the marketing

## Phase 5 — Ongoing
- [ ] Content updates: sheet edited → re-export CSV → rebuild → deploy (SEO regenerates itself)
- [ ] ~6-monthly: 15-min Search Console health check (indexed? errors? name ranking?)
- [ ] Renewal month: friendly heads-up email 4 weeks before the €120 date
- [ ] After template fixes land: check "Template copied on" date — sync relevant fixes to this copy

## Deploy
```
npm run build --prefix /Users/jamesdoran/Desktop/claude-webflow/saora/clients/adele
netlify deploy --dir=/Users/jamesdoran/Desktop/claude-webflow/saora/clients/adele/dist --prod --no-build --site bb10f85d-6b20-4610-9a06-5818438fa573
```
