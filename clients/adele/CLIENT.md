# Adele — CLIENT #1

## Site
- **Domain:** TBD
- **Netlify site ID:** `bb10f85d-6b20-4610-9a06-5818438fa573` (preview: https://saora-adele.netlify.app)
- **Template:** collection
- **Template copied on:** 2026-07-08
- **Language:** en (CONFIRM — Valencia-based, may want es)
- **Scheme / accent:** dark / gold `#C49A5A`
- **Palette (her request, via theme.colors):** teal ground `#0D4A45`, raised `#12534D`, ink `#EAE7DD`, muted `#A9BFB6`, display headings gold `#C49A5A`

## Content
- **⚠️ PLACEHOLDER CONTENT** — still Maren Holt demo works/bio. Swap when her spreadsheet + images arrive.
- **Google Sheet:** TBD
- **Drive images folder:** TBD
- **Contact email (enquiries go to):** TBD

## Business
- **Setup fee paid:** TBD
- **Renewal:** €120/yr — due TBD (calendar reminder set: no)
- **Notes:** Chose Collection template. Requested teal bg + gold display headings (matches her inspector mockups, Jul 2026).

## Launch checklist (MUST before go-live)
- [ ] **Wire the contact form** — template forms are STUBS (fake success, nothing sent!). Replace the stub in `scripts/forms.ts` with a POST to Netlify Forms; add `data-netlify="true"` + `netlify-honeypot="bot-field"` + hidden bot-field input + hidden `form-name` input (copy the working pattern from `site/index.html`). Test a real submission after deploy.
- [ ] Real content: her works (CSV from spreadsheet), series, bio, statement, exhibitions, press
- [ ] Real artist email in `site.config.json` (enquiry mailto links + form notifications)
- [ ] Netlify form notification email → Adele (Netlify site settings → Forms → notifications)
- [ ] GA4 or no analytics? (ask client)
- [ ] Custom domain connected + HTTPS
- [ ] **Swap `site` in astro.config.mjs to her custom domain** + rebuild (canonical/og:url/sitemap derive from it)
- [ ] Register domain in Google Search Console + submit sitemap-index.xml
- [ ] Test on a real phone

## Deploy
```
npm run build --prefix /Users/jamesdoran/Desktop/saora/clients/adele
netlify deploy --dir=/Users/jamesdoran/Desktop/saora/clients/adele/dist --prod --no-build --site FULL-SITE-ID
```
