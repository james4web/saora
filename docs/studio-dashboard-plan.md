# Saora Studio — dashboard exploration

*Status: EXPLORATION (Sep 2026). Not committed, nothing built. Companion to
[portal-roadmap.md](portal-roadmap.md), which holds the parked ladder + triggers.
This doc is what rung 2 of that ladder would actually look like.*

## First decision: never call it a dashboard

The site used to say *"No builder, no dashboard, no developer."* James ruled the
copy is not a constraint (Sep 2026) and the line now reads "no builder, no code,
no developer" — true before and after the Studio ships. The naming point still
stands on its own merits: the pitch's real promise is "you never do web design
and you can't break anything" — a **content tool** keeps that promise; a design
tool would break it.

Working name: **the Studio**. Artist nouns only: works, series, exhibitions, about.
Never pages, posts, media library, content types. No admin sidebar. It looks like
saora.co — dark paper, brass, Playfair — because every login is marketing.

And the ownership story survives intact: the sheet and folder **stay the database**
(see architecture), so "every image, price and word lives in your spreadsheet…
it comes with you" remains literally true. The Studio is a nicer front door to the
same rooms, not a new building.

## What it replaces

| Today | In the Studio |
|---|---|
| Sheet row per work (title, year, medium, size, price, sold, series, description) | Work card + drawer with the same fields |
| Drop photo in shared Drive folder, name it to match the row | Photograph it in the app; matching is automatic |
| Email James, James redeploys | Publish button (build hook), James out of the loop |
| James as QA gate | Draft → preview → publish, with restore-previous |

## Architecture: a skin over the sheet

- **Google Sheets + Drive remain the source of truth.** The Studio reads/writes them
  through the Google APIs from a handful of Netlify Functions. No database, no owned
  storage, no migration, no GDPR surface beyond what exists today.
- **Failure-safe:** if the Studio breaks, the sheet still works and James can still
  do everything by hand. The current product is the fallback, permanently.
- **Auth: magic links by email.** Never passwords. One artist ↔ one sheet.
- **Publish = Netlify build hook.** Preview = Netlify deploy preview URL, so
  "see it before it's live" is nearly free.
- **Image pipeline moves server-side.** The upload function does resize/WebP/variants
  (sharp) — the artist never optimises anything, and the no-build-step image problem
  is solved at the door instead of by hand.
- **PWA, not an app store app.** "Add to home screen" once; it opens full-screen
  from their phone like an app. Zero store overhead.

Running costs at this scale: effectively zero (Netlify free-tier functions, Google
API free quotas). The €200/yr margin is not threatened by rung 2. Rung 3 (real
accounts + database) is where costs and support burden start eating it — the
roadmap's "never drift there" rule stands.

## The screens (there are only four)

1. **Works** — a visual grid, not a table. Thumbnail, title, price, a red sold dot
   (the gallery convention the templates already use). This *is* the sheet, made
   visible. Order in the grid = order on the site.
2. **Work drawer** — tap a work, a drawer slides up with the sheet's fields.
   Same mental model as the row, dressed properly.
3. **Add a work** — the camera flow (below). The reason the Studio exists.
4. **Publish bar** — persistent strip when there are unpublished changes:
   "2 new works · 1 price change · Luna marked sold" → Preview → Publish.

5. **Appearance** — the Personalise panel, re-housed (added Sep 2026): the
   curated pairings × palettes as designed swatch cards, previewed on their own
   site, applied through the same publish flow. Selection, never open controls.

Later, maybe: About & exhibitions (bio, CV lines) as light structured fields.
Not v1 — works/prices/sold is 90% of real update traffic.

## The features worth building (UX)

**⭐ Phone-camera capture — the killer feature, unchanged from the roadmap.**
Photograph the painting on the easel → the app auto-crops to the canvas, fixes
keystone/perspective, flags glare ("tilt slightly and reshoot"), converts and
sizes → type title + price → save. On the site in minutes, from the studio,
where the work actually is. No artist tool does this well; it is the demo that
sells the product on its own.

**One-tap frequent edits.** Mark sold and change price directly on the card —
no edit mode, no form. These are the two edits artists make most; they should
each cost one tap. (Sold could even be *undoable from the toast*, not a dialog.)

**Drag to reorder = hanging a show.** Reordering the grid reorders the site.
Curation is the artist's native skill; give it to them directly instead of a
"sort order" number column.

**Draft → human-readable diff → publish → restore.** Unpublished works wear a
subtle "draft" ring. The publish bar says what will change in plain words, never
"3 rows modified". After publishing: "Restore previous version" for a week.
This is what replaces James-as-QA while keeping the can't-break-it promise.

**Preview before publish.** Deploy-preview URL opens their actual site with the
pending changes. Artists trust their eyes, not a form's promise.

**Quality guardrails, not silent failure.** "This photo is 900px wide — it will
look soft on large screens. Reshoot or use anyway?" The Studio protects the
gallery-grade promise from bad inputs politely.

**A gentle monthly note, not an analytics tab.** Email digest: "214 people
visited this month. *Luna* was seen most. 3 enquiries." Warm, ambient proof the
€200/yr is doing something — which is retention. No charts, no dashboard-brain.

**Curated appearance, not design controls** *(revised Sep 2026 — James's call,
agreed)*. The original anti-goal ("zero design controls") was over-broad. The real
line: **open controls vs curated choices.** The Personalise panel's pairings ×
palettes are all James-designed states — choosing among them is selection, not
design, and cannot produce a bad site, so the can't-break-it promise survives.
It also cuts James's support load (style-change requests) and completes the
product arc: the panel prospects play with on the demos becomes the control
clients own in the Studio. Guardrails: never a free input (no hex, no font
search, no sliders — combinations grow only when James designs new ones), and
Appearance lives in its own quiet screen with preview-then-publish so changes
stay deliberate.

## Build ladder (revised with a new middle rung)

1. **Publish button in the sheet** — Apps Script → build hook. ~a day.
   *Trigger: 3–5 clients. Build regardless.* Removes the only current pain
   (James's manual redeploys) for ~0 effort.
2. **NEW — "Add a work" alone, as the whole v1.** One mobile page: camera →
   auto-clean → title/price → it lands in the sheet + folder correctly named,
   publish via rung 1. The killer feature shipped without building the dashboard
   around it — roughly a week, and it's the thing worth screenshotting in
   outreach. Everything else stays in the sheet, which artists haven't actually
   complained about yet.
3. **The full Studio** (four screens above). 2–4 weeks solo, honestly, including
   auth and the image pipeline. *Trigger unchanged: the first time two different
   clients say the sheet annoys them.*
4. **Full SaaS.** Different company. Deliberate decision only. Never drift.

## Design definition (Sep 2026, ideation only)

James's framing of the problem: the spreadsheet's basicness is the feature, but it
feels separate from the site — not cohesive. He does not want a site builder, and
"a spreadsheet is a kind of dashboard" so the dashboard-word objection is moot.

**Thesis: the sheet's *form* is right; its *dress* is wrong.** Don't replace the
mental model — re-house it. Guiding line: **"Your spreadsheet, dressed by Saora."**

- **Name:** Saora Studio. **Metaphor:** the gallery's back room — the site is the
  exhibition wall (Saora's, untouchable); the Studio is where works are stored,
  labelled and priced (the artist's, all of it). The metaphor itself draws the
  not-a-builder line.
- **Whose style it wears:** Saora chrome (dark paper / ink / brass, Playfair+Lato),
  artwork-forward — the paintings are the only colour, like art on neutral gallery
  walls. NOT per-client template theming (multiplies design work, blurs the
  product/site boundary). Cohesion comes from shared DNA with saora.co.
- **The conflict resolved in one screen:** Works has a Grid view *and* a List view —
  the List view is literally the spreadsheet reborn as typeset rows. Basic, and
  cohesive.
- Five surfaces as in "The screens" above (Appearance added per James, Sep 2026);
  anti-goals reworded to "no OPEN-ENDED design controls" — curated Personalise
  choices are in.

### Claude Design prompt (copy-paste)

> Design a mobile-first web app called "Saora Studio" — the management companion to
> Saora (saora.co), a service that designs and runs gallery-grade portfolio websites
> for painters and fine artists. Today artists manage their site with a Google Sheet
> and a folder of photos. The Studio keeps that simplicity — it is a content tool,
> never a site builder — but dresses it in the brand. Guiding line: "Your
> spreadsheet, dressed by Saora." Metaphor: the gallery's back room — the website is
> the exhibition wall; the Studio is where works are stored, labelled and priced.
>
> Audience: painters, mostly 40+, not technical, often on their phone in the studio
> with paint on their hands. Calm, obvious, one tap wherever possible.
>
> Brand: dark editorial gallery aesthetic. Warm near-black paper #0f0f0e, warm
> off-white ink #f5f3ee, brass accent #c9a24d used sparingly, raised surface
> #191916. Playfair Display for headings, Lato for UI text. Generous whitespace,
> hairline rules, uppercase letterspaced micro-labels. The chrome stays neutral and
> quiet — the artist's paintings are the only colour on screen, like art on gallery
> walls.
>
> Screens (mobile, 390px wide):
> 1. Works — the home screen. A 2-column grid of paintings; each card: thumbnail,
>    title, price, a small red dot when sold (the gallery convention), a subtle
>    brass ring on one card meaning "draft, not yet on your site". A quiet
>    Grid/List toggle; show the List view too: the same works as elegant typeset
>    rows (small thumbnail, title, year, price, sold) — a spreadsheet reborn in the
>    brand. At the bottom, a persistent publish bar reading "2 new works · 1 price
>    change" with Preview and Publish actions.
> 2. Work drawer — tapping a work slides up a sheet: large image on top, then
>    fields as quiet typeset rows (title, year, medium, dimensions, price, series,
>    short description) and "Mark as sold" as a single elegant toggle. Not
>    form-heavy; feels like a gallery label being edited.
> 3. Add a work — camera-first flow, three steps: full-screen viewfinder framing a
>    painting on an easel with auto-detected crop corners; a confirm step showing
>    the straightened, cleaned image with the note "We'll handle colour and
>    sizing"; then only two inputs, title and price, saving as a draft.
> 4. Appearance — a quiet, separate screen: four type pairings and four colour
>    palettes shown as designed swatch cards (a serif specimen + palette chips on
>    each), the active combination marked in brass, a live thumbnail of the
>    artist's own site previewing the selected combination, and a note "Every
>    combination is designed by Saora". Applying goes through the same
>    Preview / Publish flow. This is selection from curated states — there are no
>    font pickers, colour wheels, or free inputs anywhere.
> 5. Desktop Works view (1440px): same grid at more columns, drag-to-reorder
>    handles on hover ("hang the show" — grid order is site order), work details in
>    a side drawer.
>
> Anti-goals: no admin sidebar, no charts or stats, no WYSIWYG page editing, no
> open-ended design controls (no font pickers, colour wheels, hex fields or
> sliders — appearance is chosen only from Saora's pre-designed combinations), no
> card-shadow SaaS-dashboard styling. Vocabulary is the artist's: works, series,
> sold, exhibitions — never posts, pages, media, content.
>
> Tone: the artist's private gallery office — calm, precious, professional. Every
> screen should look like it was made by the same hands as saora.co.

## The honest solo-founder read (Sep 2026)

Two clients (Adele + Pedro, per James Sep 2026); zero have complained about the
sheet yet. That's one client short of the rung-1 trigger (3–5) — close enough
that building the publish button early is defensible, since it's ~a day and helps
James himself. The bigger rungs are still ahead of validation, and the hours
would compete with outreach (teacher window closes late September).

What exploration *is* worth doing now, because it's cheap and feeds outreach:
- Keep this doc as the spec-in-waiting.
- If seeing it would help: mock the four screens visually (no code). Screens of
  "update your site from your phone, from the studio" are usable in outreach and
  Instagram *before* the thing exists — and the responses they get are the
  validation signal that would justify building rung 2 at all.
