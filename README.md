# Saora — websites for artists

Done-for-you portfolio websites for fine artists. Marketing site: [saora.co](https://saora.co).

## Layout

- `site/` — the saora.co marketing site (static HTML, self-contained `index.html`).
- `templates/editorial/`, `templates/sidebar/` — the two Astro portfolio templates. **Source of truth — demo content only, never client data.** Editorial is currently translated to Spanish (gallery demo); sidebar is English.
- `clients/` — one folder per paying client. Stage 1 (first ~3 clients): each folder is a full copy of a template with the client's content dropped in. Stage 2 (later): consolidate so client folders hold only content + config and the templates hold all code.
- `clients/_template/CLIENT.md` — copy this into every new client folder and fill it in.
- `examples/` — the filled example spreadsheet + images folders (EN + ES) used for sales demos.
- `marketing/` — battlecard PDFs, QR code, blank content spreadsheet, Spanish review sheet.
- `CLIENTS.md` — index of all clients + demo site IDs.

## New client workflow (stage 1)

1. Copy the chosen template: `cp -R templates/editorial clients/artist-slug` (delete `node_modules`, `dist`, `.netlify` from the copy; `npm install` fresh).
2. Copy `clients/_template/CLIENT.md` in and fill it.
3. Client fills their Google Sheet + Drive images folder (start from `examples/`).
4. Drop images into `src/assets/artwork/`, fill `src/data/site.config.json`, wire real data from the sheet (CSV export → see the Phase 2 note in `src/data/artworks.ts`).
5. Create a new Netlify site named after the artist slug. Build + deploy (absolute paths, full site ID — see CLIENT.md).
6. Point their domain, set the renewal reminder.

## Rules

- Never deploy unless James says "deploy".
- Deploy with absolute `--dir` paths and full Netlify site IDs.
- Commit client content (CSV, images, config) — git is the backup/restore for client sites.
- Template fixes: apply to BOTH templates while they're duplicated, and note which clients are behind (their `CLIENT.md` records the copy date).
