# Adele Mohsenin — CLIENT #1

## Site
- **Domain:** TBD
- **Netlify site ID:** `bb10f85d-6b20-4610-9a06-5818438fa573` (preview: https://saora-adele.netlify.app)
- **Template:** collection
- **Template copied on:** 2026-07-08 (SEO pass synced 2026-07-08)
- **Language:** es likely — her Drive sheet is the SPANISH template (obras/imágenes), though her bio is written in English. CONFIRM which language the site chrome should be.
- **Scheme / accent:** dark / gold `#C49A5A`
- **Palette (if custom, via theme.colors):** teal ground `#0D4A45`, raised `#12534D`, ink `#EAE7DD`, muted `#A9BFB6`, display headings gold `#C49A5A`

## Content
- **Drive folder:** My Drive > Saora > saora-example-folders > saora-Adele
- **Her sheet:** `Adele Mohsenin - obras.xlsx` (Drive id `1kKGtkGXirnKgD8f4W8-yNkcPA9ixeEiA`) — PARTIALLY FILLED (Jul 7): real name, full real bio (Persian-born, Petgar Art School Tehran, Persian Miniature; Fine Arts Madrid; portraits/miniatures/landscapes), email adele@yahoo.com, template=Collection. Works/exhibitions/Instagram still example placeholders. Rebuilt copy on NEW structure (Series tab + Look & feel pre-filled with approved palette) archived in `content/` — upload to Drive replacing the old one.
- **⚠️ imágenes folder:** EMPTY — her artwork photos are the blocker. Nudge her.
- **⚠️ Site still shows Maren Holt PLACEHOLDER content**
- **Drive images folder:** TBD
- **Contact email (enquiries go to):** adele@yahoo.com (from her sheet — confirm)

## Business
- **Setup fee paid:** TBD
- **Renewal:** €120/yr — due TBD (calendar reminder set: no)
- **Notes:** Chose Collection. Requested teal bg + gold display headings (her inspector mockups, Jul 2026) — built via theme.colors.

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
- [ ] Export Works tab → `works.csv`; images → `src/assets/artwork/`
- [ ] Run CSV ingestion (`getArtworks()` reads the CSV — real data, never hand-typed)
- [ ] Series tab → `src/data/series.ts` (titles, intros, covers; every work tagged — untagged works land in "Other works")
- [ ] About tab → `site.config.json` (name, tagline, statement, bio/aboutLong, availability, location, email, socials)
- [ ] Exhibitions + press → config
- [ ] The one human SEO task: bio/statement naturally contains their NAME + medium + city
- [ ] Image quality check: resolution ≥ ~1600px on the long edge, correct orientation, no phone-screenshot crops — chase better files now, not after launch
- [ ] Blank prices intended? Confirm "Price on application" works are meant to be POA
- [ ] Build + deploy preview → client review round (collect all tweaks in one pass, apply, redeploy)

## Phase 3 — Pre-launch (after client approves the preview)
- [ ] **Wire the contact form** — template forms are STUBS (fake success, nothing sent!). Replace the stub in `scripts/forms.ts` with a POST to Netlify Forms; add `data-netlify="true"` + `netlify-honeypot="bot-field"` + hidden bot-field input + hidden `form-name` input (copy the working pattern from `site/index.html`)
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
npm run build --prefix /Users/jamesdoran/Desktop/claude-webflow/saora/clients/adele
netlify deploy --dir=/Users/jamesdoran/Desktop/claude-webflow/saora/clients/adele/dist --prod --no-build --site bb10f85d-6b20-4610-9a06-5818438fa573
```
