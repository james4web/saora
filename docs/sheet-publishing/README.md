> **Superseded (Sep 25 2026):** artists now edit and publish in Saora Studio; sites build from `engine/`.
> The sheet route below is kept only as a reference for importing a client's first batch.

# Sheet publishing (Studio phase 2)

A client site rebuilds itself from the artist's Google Sheet. The artist edits the sheet, clicks
**Saora → Publish site**, and Netlify rebuilds the site in about two minutes. No manual deploys.

## How it works
1. The sheet's Publish button (`publish-menu.gs`) POSTs to the site's Netlify **build hook**.
2. Netlify checks out `james4web/saora`, base directory `clients/<artist>`, and runs `npm run build:ci`.
3. `build:ci` = `scripts/sync-sheet.mjs` then `astro build`. The sync downloads the sheet
   (needs "Anyone with the link can view") and rewrites `works.json`, `series.json` and the
   `exhibitions` key of `site.config.json`. The About tab is NOT synced: Saora owns identity and colours.
4. Photos: works whose image file isn't in `src/assets/artwork` are left off the site with a warning.
   If `GOOGLE_API_KEY` is set in Netlify env, missing photos are downloaded from the artist's Drive
   `images` folder (`imagesFolderId` in `scripts/sheet.json`; folder shared "Anyone with the link").
5. If the sheet can't be read, a tab is missing, or Works is empty, the build fails and the last
   good deploy stays live.

## Sheet → site rules
- Status: Available / Enquire → available · Sold → sold · Not for sale → nfs · Reserved → nfs (warned).
- Price: a number becomes `€2,500` (currency from the About tab); text is kept verbatim; blank = price on application.
- Series: "Portrait" in Works matches "Portraits" on the Series tab. Unknown series → Other works (warned).
- Trailing full stops are dropped from titles and mediums. Whitespace in filenames is trimmed.

## Per-client setup
1. Copy `scripts/sync-sheet.mjs`, `scripts/sheet.json`, `netlify.toml`, the `sync` / `build:ci`
   scripts and the `xlsx` dependency from `clients/adele`. Point `series.ts` at `series.json`.
2. Sheet: share "Anyone with the link → Viewer". For the button it must be a native Google Sheet
   (File → Save as Google Sheets), then put the NEW sheet id in `scripts/sheet.json`.
3. Netlify UI → the site → Site configuration → Build & deploy → Link repository → `james4web/saora`,
   base directory `clients/<artist>`. Then create a build hook ("Sheet publish") and paste it into the script.
4. Test locally first: `npm run sync -- --dry` shows what the sheet would change.
