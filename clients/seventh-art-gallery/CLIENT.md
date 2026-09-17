# The Seventh Art Gallery (Pedro) — CLIENT #2 · GALLERY variant

## Site
- **Domain:** theseventhartgallery.com (Pedro's; currently pointing at the unpublished Webflow site) — DNS switch at launch
- **Netlify site ID:** `b15a1464-dcb8-4ff9-86f8-c5f1b4fd2c54` (name `saora-seventh-art`) — ✅ **PREVIEW LIVE Sep 17 2026: https://saora-seventh-art.netlify.app** (`.netlify/state.json` written). Form detection enabled (`processing_settings.ignore_html_forms=false` — new Netlify sites default to OFF; without it `listSiteForms` returns []). Forms detected: `contact` `6aabf0aa86f714000886cedb`, `enquiry` `6aabf0a586f714000886ce4d`. Email hook → contabilidad@cartelimport.es (hook created Sep 17; UNCONFIRMED address — swap via `updateHook` if Pedro names another). Favicon = the Webflow `favicon.png` (32px) + `apple-touch-icon.png` (256px) in `public/`
- **Template:** Gallery variant (4th Saora design) — Collection *engine* (Astro/Sharp pipeline, SEO, forms, view transitions, Lenis/GSAP) with the bespoke Webflow skin ported 1:1 (Libre Bodoni + Helvetica, #111 dark, #d34113 accent, Client-First spacing). Self-hosted Libre Bodoni 400/600/700 in `src/assets/fonts/`
- **Built:** 2026-09-17 from the unpublished Webflow site (site id `6a4b777597b074c75bd78a21`). Full archive of the Webflow build in `reference/webflow/` (pages, CSS, CMS JSON, `design-rules.css.txt` = every design rule extracted); original images gitignored (`images-original/`)
- **Language:** en (Webflow site was EN; chrome strings also exist in ES — set `"language": "es"` if Pedro wants it)
- **Scheme / accent:** light / #d34113 (`--accent-dark: #ff9776` on dark sections, hero highlight #ff7661)
- **Dev:** `.claude/launch.json` → `client-seventh-art` (port 4325)

## Structure (differs from artist templates)
- Two taxonomies: **Artists** (`/artists/<slug>/`, 16) and **Categories** (`/category/<slug>/`, 10, multi-tag). Works: `/work/<slug>/` (132). Plus `/about/` ("The gallery"), `/contact/`, 404
- Data = three sheet tabs → `src/data/works.json`, `artists.json`, `categories.json`; gallery copy (hero, intro, services, FAQ, hours, address…) → `site.config.json` `gallery` block. Images joined by filename: `src/assets/artwork/`, `src/assets/artists/` (`artist-<slug>.webp`), `src/assets/categories/` (`cat-<slug>.webp`), `src/assets/site/` (hero/panels/marquee/footer/about/logos/icons)
- Historic works (no represented artist) use the **Attribution** column instead of Artist
- Ecommerce dropped by design (Pedro): every work has an **Enquire** modal → Netlify form `enquiry` (fields name/email/phone/message + hidden artwork/artwork_url). Contact page → Netlify form `contact`. Both need the form-notification hook → gallery email AFTER first deploy
- Nav: Artists mega-dropdown (portraits + names), Categories dropdown (names only — Pedro/James asked to drop the artwork thumbnails), The gallery, Contact us. "Log in" removed
- Added vs Webflow: "More from <artist>" strip on work pages; JSON-LD (ArtGallery on every page, Person/CollectionPage+ItemList/VisualArtwork+Offer); sitemap; OG images; category pills scroll on mobile. Dropped: the About page's embedded video (embedly iframe — URL not in the export; ask Pedro if he wants it back)

## Content
- **Google Sheet:** pre-filled workbook `content/The Seventh Art Gallery - works.xlsx` (tabs: Start here / Works / Artists / Categories / Gallery) — upload to Drive for Pedro when James is ready
- **Drive images folder:** TBD
- **Contact email (enquiries go to):** contabilidad@cartelimport.es (the only email on the Webflow site — CONFIRM with Pedro; site.config `gallery.email` + the Netlify email hook must match — an email change is TWO places)
- **Data flags to raise with Pedro:** 3 draft products left out (Untitled, CM 004, CM 003); `PATINADORES - SOBRE PAN DE ORO` has NO image in Webflow → skipped at build (warning) until he supplies one; 2 historic works need an Attribution (`Bodegon`, `PATINADORES…`); `CALA CORTINA` has no category; Matilde Alonso / Arturo Oregui / Cula have no bio; "Arparo Garrido" bio reads like a placeholder; mediums are inconsistent Spanish/English (`acrilico`, `Oil painting`…); `Prints` category has 0 works and `Collectors` 1 (merge or fill?); Portrait category has no cover image (falls back to first work)
- **Design pass (Sep 17 2026, after James's review):** home panels now Portraits/Landscapes/Pop/Abstract/Still Life (Prints + Collectors were empty → dead ends); hero CTA "Explore the collection" → #featured; work page: Bodoni title, price → Enquire button → trust line (`gallery.workTrust`), description below a rule; two oranges only (`--accent` brand, `--accent-dark` on dark) + `--accent-text` (#b8380f) for small text on light (5.5:1); one radius (8px) for pills/fields/accordions, buttons + cards square; page titles unified on `.h2`, sub-sections `.h3`; `/styleguide/` renders the tokens live (noindex, not in sitemap)
- **Content normalised by us — Pedro should sanity-check in the sheet:** 52 code-only titles → `Untitled (CM 008)` etc.; ALL-CAPS titles → Title Case; 114 mediums mapped to a clean English set ("Canvas with acrylic"/"acrilico"/"CANVAS & ACRYLIC" → "Acrylic on canvas", "ÓLEO SOBRE LIENZO" → "Oil on canvas", "ACUARELA" → "Watercolour on paper", "PAPEL" → "On paper"…). Workbook updated to match, so the sheet stays the source of truth
- **Dimensions:** Webflow SKUs store width/height (length = depth, mostly null) → exported as `W × H cm`. 131 rows corrected 2026-09-17 (first export wrongly used length)

## Business
- **Quote:** €400 setup + €200/yr recommended (he paid $400 for the Webflow build; hosting now Netlify — no Webflow fees). James's pitch email sent (EN + ES drafts in chat)
- **Setup fee paid:** TBD
- **Renewal:** TBD
- **Notes:** Publish button (sheet → CSV → Netlify build hook → Apps Script "Publish site" menu) to wire after the Netlify site exists; images stay concierge

---

# Process checklist — run top to bottom for every client

## Phase 1 — Kickoff (day the client says yes)
- [ ] Copy template → `clients/<slug>/` (`rsync -a --exclude node_modules --exclude dist --exclude .netlify --exclude .astro templates/<tpl>/ clients/<slug>/`), then `npm install`
- [ ] Copy this CLIENT.md template in, fill the header sections
- [ ] Add row to `CLIENTS.md`
- [ ] Set `language` (en | es) in `site.config.json` — ASK, don't assume
- [ ] Set theme: scheme + accent; custom palette via `theme.colors` (translate their Look & feel request into tuned, contrast-checked tokens — never paste their raw hexes unchecked)
- [ ] Create Netlify site `saora-<slug>` → record FULL site ID above + write `.netlify/state.json`
- [ ] Add dev entry to `.claude/launch.json` (next free port)
- [ ] Build + deploy the colourway preview
- [ ] Send in ONE message: preview link + their Google Sheet copy + Drive images folder ("this is the room your work will hang in" — the live URL is the content accelerator)
- [ ] Collect €200 (Stripe link / transfer) → record date above
- [ ] Set renewal calendar reminder (12 months out) → record above

## Phase 2 — Content arrives
- [ ] Export Works tab → `works.csv`; images → `src/assets/artwork/`
- [ ] Run CSV ingestion (`getArtworks()` reads the CSV — real data, never hand-typed)
- [ ] Status mapping (sheet → code): **Enquire / Consultar → `available`** (shows price, or "Price on application" if blank, + enquire button) · **Sold / Vendido → `sold`** · **Not for sale / No en venta → `nfs`** (shows label, no enquire) · **Reserved / Reservado → NOT yet in base-template code** — add a `reserved` status the first time a client uses it (~10 min, mirror `nfs`)
- [ ] Series tab → `src/data/series.ts` (titles, intros, covers; every work tagged — untagged works land in "Other works")
- [ ] About tab → `site.config.json` (name, tagline, statement, bio/aboutLong, availability, location, email, socials)
- [ ] Exhibitions + press → config
- [ ] The one human SEO task: bio/statement naturally contains their NAME + medium + city
- [ ] Image quality check: resolution ≥ ~1600px on the long edge, correct orientation, no phone-screenshot crops — chase better files now, not after launch
- [ ] Blank prices intended? Confirm "Price on application" works are meant to be POA
- [ ] Build + deploy preview → client review round (collect all tweaks in one pass, apply, redeploy)

## Phase 3 — Pre-launch (after client approves the preview)
- [ ] **Contact form → artist email.** The form is now PRE-WIRED for Netlify Forms in the template (data-netlify + honeypot + AJAX submit in `scripts/forms.ts`). Per client, 3 Netlify-side steps:
  1. Enable detection (new sites default to IGNORE forms): `netlify api updateSite --data '{"site_id":"SITE","body":{"processing_settings":{"html":{"pretty_urls":true},"ignore_html_forms":false}}}'`
  2. Redeploy so Netlify scans the HTML, then get FORM_ID: `netlify api listSiteForms --data '{"site_id":"SITE"}'`
  3. Email notification: `netlify api createHookBySiteId --data '{"site_id":"SITE","body":{"type":"email","event":"submission-created","form_id":"FORM_ID","data":{"email":"artist@email"}}}'`
  - Then test-POST (`curl -X POST https://SITE/ -d "form-name=contact&name=..&email=..&message=.."` → expect **200**) and confirm it reaches the artist (⚠️ check spam, esp. Yahoo). Delete test submissions via `deleteSubmission`.
- [ ] Real artist email in `site.config.json` (enquiry mailto links + form)
- [ ] Netlify form notifications → artist's email (site settings → Forms → notifications)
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
npm run build --prefix /Users/jamesdoran/Desktop/claude-webflow/saora/clients/SLUG
netlify deploy --dir=/Users/jamesdoran/Desktop/claude-webflow/saora/clients/SLUG/dist --prod --no-build --site FULL-SITE-ID
```
