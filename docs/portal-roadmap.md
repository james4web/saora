# Artist portal — parked roadmap + UX brief

*Status: HISTORY. Superseded September 2026: Saora Studio (`studio/`) replaced the sheet-based ladder below. Current ideas live in [roadmap.md](roadmap.md).*

The idea: let artists edit their content through something nicer than the raw Google Sheet +
folder. The promise underneath Saora isn't "spreadsheet" — it's **"you never do web design, and
you can't break it."** A portal keeps that promise only as a **content tool, never a design tool**.

Note the tension: "no CMS, no login" is currently part of the pitch and protects the €120/yr
price (no infrastructure). Any step up this ladder must not quietly break that.

## The ladder

### Step 1 — Automate publish, keep the sheet
A "Publish changes" button inside the Google Sheet (Apps Script → Netlify build hook).
The sheet becomes the portal; edits go live without James. No accounts, no database.
**Trigger: ~3–5 clients. Build regardless of anything else.**

### Step 2 — The portal as a skin over the sheet
A per-client web page (Saora-branded, beautiful) that reads/writes the SAME Sheet + Drive
folder via Google APIs. Google stays the database — zero owned infrastructure.
Auth: magic links by email. Never passwords.
**Trigger: the first time two different clients say the sheet annoys them.**

### Step 3 — Full SaaS portal
Real accounts, uploads, database. This is a different company: security, GDPR, uptime,
support burden, hosting costs eating the €120/yr. Only if Saora goes self-serve at scale.
**Decide deliberately. Never drift here.**

## UX brief

- **Speak the artist's language.** Nouns: works, series, exhibitions, about.
  Never: pages, posts, blocks, content types. No sidebar-of-modules admin layout.
- **⭐ Phone-camera upload is the killer feature.** Photograph a painting in the studio →
  tap upload → title + price → publish. Images-from-phone is the sheet's genuine weak spot;
  the studio is where content is born, so mobile-first is the point, not a nicety.
- **One list, one drawer.** List of works (thumbnail, sold/available, price); tapping opens
  a card with the same fields as the sheet. The mental model carries over.
- **Frequent edits are one tap.** Mark sold / change price without entering an edit mode.
- **Draft → Publish + undo.** Pending-changes state, one publish button, restore-previous.
  This replaces James-as-QA-gate while keeping the can't-break-it promise.
- **Zero design controls.** Style lives in the curated pairings/palettes, chosen once.
- **It looks like Saora.** Paper ground, the type system, gallery-grade calm. The portal is
  marketing — every login should remind them their money bought taste.

## Priority

Parked behind: Adele testimonial → flagship real-artist demo → art-teacher outreach.
The portal only matters in a world where those have worked.
