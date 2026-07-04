# CLIENT NAME

## Site
- **Domain:**
- **Netlify site ID:** (full ID — never the site name)
- **Template:** editorial | sidebar
- **Template copied on:** YYYY-MM-DD (so we know which fixes they're behind on)
- **Language:** en | es
- **Scheme / accent:** light | white | dark / #hex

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
