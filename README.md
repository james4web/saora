# Saora — websites for artists

Done-for-you portfolio websites for fine artists. Marketing site: [saora.co](https://saora.co).

## How it fits together

```
sites/<id>.json   ──┐   Saora-owned settings: name, layout, language, address, bespoke palette
                    ├──►  engine/  ──►  one artist's site (Netlify builds it when they press Publish)
Saora Studio   ─────┘   the artist's works, words, exhibitions, photos and chosen look
```

- **One engine, many artists.** Every artist site is built from `engine/` (Astro). Nothing is copied per client.
  Layouts are a setting: `collection` (series-first, multi-page), `folio` (side rail + series), `book` (shown as "Classic":
  art-world conventions, multi-page), and `editorial`, `grid`, `sidebar` (one page).
- **Art-world conventions are per site, off by default** (`sites/<id>.json`): `"dimensions"` (`as-typed`, `cm`,
  `cm-in`, `in-cm`, `in`) writes sizes the gallery way with inches to the nearest eighth; `"prices": "enquire"` hides
  prices. The artist adds born and based, galleries, CV, installation views and texts in the Studio's About tab;
  every template shows what's filled in and leaves out the rest.
- **Content comes from Saora Studio** (`studio/`), the artist's app. What they publish there is what the site shows.
- **A fix lands once.** Change the engine, run `tools/check-all.mjs`, then `tools/rebuild-all.mjs`.

## Folders

| Folder | What it is |
|---|---|
| `engine/` | The one site codebase. `npm run build:site` with `SAORA_SITE=<id>` builds that artist's site. |
| `sites/` | One settings file per site (artists, demos, the Studio test site). Commit changes. |
| `studio/` | Saora Studio: static app + Netlify Functions + Blobs storage. See `studio/README.md`. |
| `tools/` | The command line: new site, import, seed demos, check all, rebuild all, thumbnails. |
| `site-redesign/` | saora.co (one HTML page). Deployed by hand. |
| `clients/` | Bespoke builds only: `seventh-art-gallery` (Pedro). Every other artist is a settings file in `sites/`. |
| `marketing/`, `docs/`, `examples/`, `homepage-lab/` | Sales material, plans, demo spreadsheets, prototypes. |

## Everyday commands (repo root, on James's Mac)

```bash
# A new artist: Netlify site, build settings, contact-form email, Publish hook, Studio record, sign-in link
node tools/new-site.mjs --id jane-doe --name "Jane Doe" --email jane@example.com --layout collection

# Bring an existing copied-template client into the Studio (doesn't touch the live site)
node tools/import-site.mjs --site adele --from clients/adele --email adele@example.com

# Build every site locally and check its pages (nothing is published)
node tools/check-all.mjs

# Prove an engine change doesn't touch other sites: snapshot before, change, snapshot after, compare
node tools/snap.mjs --label before
node tools/snap.mjs --label after
node tools/snap.mjs --diff before after

# Build a site whose studio doesn't exist yet (sites/<id>.json has "studioUrl": "http://localhost:8899")
node tools/serve-fixture.mjs     # serves tools/fixtures/<id>.json + photos, e.g. the demo-book demo

# After an engine change: rebuild every live site from what each artist last published
node tools/rebuild-all.mjs

# Work on the engine locally with one site's content
cd engine && SAORA_SITE=studio-test npm run dev
```

The tools use the Netlify CLI you're signed in to, and a private Studio admin key kept in `~/.saora/admin.json`
(never in the repository).

## Rules

- Never deploy unless James says "deploy". A client site needs its own explicit go.
- Deploy with absolute paths and full Netlify site ids.
- Artist photos live in the Studio, not in git.
- Bespoke work (like Pedro's gallery) is a separate custom site and is priced to cover its upkeep.
