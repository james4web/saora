# CLIENT NAME

## Site
- **Domain:**
- **Netlify site ID:** (full ID — never the site name)
- **Template:** editorial | sidebar | collection
- **Template copied on:** YYYY-MM-DD (so we know which fixes they're behind on)
- **Language:** en | es
- **Scheme / accent:** light | white | dark / #hex
- **Palette (if custom, via theme.colors):**

## Content
- **Google Sheet:** (link)
- **Drive images folder:** (link)
- **Contact email (enquiries go to):**

## Business
- **Setup fee paid:** €200 on YYYY-MM-DD
- **Renewal:** €120/yr — due YYYY-MM-DD (calendar reminder set: yes/no)
- **Notes:**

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
