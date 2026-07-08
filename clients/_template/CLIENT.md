# CLIENT NAME

## Site
- **Domain:**
- **Netlify site ID:** (full ID — never the site name)
- **Template:** editorial | sidebar | collection
- **Template copied on:** YYYY-MM-DD (so we know which fixes they're behind on)
- **Language:** en | es
- **Scheme / accent:** light | white | dark / #hex

## Launch checklist (MUST before go-live)
- [ ] **Wire the contact form** — template forms are STUBS (fake success, nothing sent!). Replace the stub in `scripts/forms.ts` with a POST to Netlify Forms; add `data-netlify="true"` + `netlify-honeypot="bot-field"` + hidden bot-field input + hidden `form-name` input (copy the working pattern from `site/index.html`). Test a real submission after deploy.
- [ ] Real artist email in `site.config.json` (enquiry mailto links + form notifications)
- [ ] Netlify form notification email → artist (Netlify site settings → Forms → notifications)
- [ ] GA4 or no analytics? (ask client)
- [ ] Custom domain connected + HTTPS
- [ ] **Swap `site` in astro.config.mjs to the custom domain** + rebuild (canonical/og:url/sitemap derive from it)
- [ ] Register domain in Google Search Console + submit sitemap-index.xml
- [ ] Test on a real phone

## Content
- **Google Sheet:** (link)
- **Drive images folder:** (link)
- **Contact email (enquiries go to):**

## Business
- **Setup fee paid:** €200 on YYYY-MM-DD
- **Renewal:** €120/yr — due YYYY-MM-DD (calendar reminder set: yes/no)
- **Notes:**

## Deploy
```
npm run build --prefix /Users/jamesdoran/Desktop/saora/clients/SLUG
netlify deploy --dir=/Users/jamesdoran/Desktop/saora/clients/SLUG/dist --prod --no-build --site FULL-SITE-ID
```
