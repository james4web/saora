# Content model: art-world conventions

Drafted and **built** 14 October 2026 (not deployed). Groundwork for the "By the book" template, and for
making every Saora site read as a professional artist's site.

**Status:** phases 1 to 4 are built locally. The Studio has every field; the engine shows them on all
templates (each one off or empty by default, proved by pixel-identical snapshots of every existing site);
the `book` layout is the By the book template, demoed by `sites/demo-book.json` (Lena Vogt, invented, public-
domain Schiele paintings) built from a local fixture. Defaults chosen for the open questions below: inches as
fractions to the nearest eighth; cm with inches in brackets unless a site says otherwise; the artist ticks
"selected" exhibitions (else the four most recent per type); By the book demo uses "Enquire"; CV as a PDF.
Going live needs: deploy Studio, create the demo's real studio and Netlify site, rebuild the demos.

## The idea in one paragraph

What makes an artist's site look "by the book" to a gallerist or collector is mostly content, not
layout: captions in the standard order with inches, an exhibition history with a current show,
installation views, a CV, texts by others, and who represents the artist. If those live in the
content model, every template gets them. The By the book template then becomes the plainest way to
show them, not the only place they exist.

Two rules apply to everything below:

1. **Every section disappears when it's empty.** A student with no exhibitions sees no
   Exhibitions heading, no empty CV link, no "Represented by". Nothing should look unfinished.
2. **Real material only.** Installation views are real photos of a real show. Never mock up
   paintings in rendered rooms on a client site.

---

## What exists today

Artists edit these in Saora Studio; Saora-owned settings live in `sites/<id>.json`.

| Area | Fields today | Owned by | Notes |
| --- | --- | --- | --- |
| Work | title, year, medium, size, price, sold, nfs, series, desc, hidden, draft, photo + crop | Artist | `size` is free text ("80 × 100 cm"), so inches can't be derived. Blank price = Price on application. |
| Series | title, intro, cover | Saora (`seriesMeta`) | No Studio screen or API route to edit intros. |
| About | statement, bio, availability, email, instagram | Artist | Bio is split into paragraphs at build. |
| Exhibitions | year, title, venue, city, type (solo or group) | Artist | Rendered by `Exhibitions.astro`, newest first, hidden when empty. No dates, no "current". |
| Press | year, outlet, title | Saora (`sites/*.json`) | Shown on the About page. The artist can't edit it. |
| Identity | name, tagline, location | Saora | |

---

## Proposed additions, by convention

### 1. Captions in the standard order (all templates)

The art-world caption is:

> *Title*, 2025
> Oil on linen
> 160 × 130 cm (63 × 51 ⅛ in.)

**Change:** make size structured, keep the text box.

| Field | Type | Example | Notes |
| --- | --- | --- | --- |
| `h`, `w`, `d` | numbers | 160, 130, 4 | Depth optional (sculpture, deep canvases). |
| `unit` | `cm` or `in` | cm | What the artist typed in. |
| `edition` | text, optional | Edition of 25 | Prints and casts. |

- **Studio:** the artist keeps typing "160 × 130 cm" in one box. Studio parses it into numbers. If it
  can't parse it (a diptych, "variable dimensions"), it keeps the text and shows it as typed.
- **Engine:** one shared caption component formats every caption the same way, on every template.
  It converts to the other unit.
- **Site setting (Saora-owned):** `dimensions: "cm" | "cm-in" | "in-cm"`. European artists default
  to cm with inches in brackets; US artists to inches first.

### 2. Who the artist is, in one line (all templates)

The convention is a short line under the name: "Born 1988, Kalmar. Lives and works in Stockholm."

| Field | Type | Example |
| --- | --- | --- |
| `born` | year + place, optional | 1988, Kalmar |
| `basedIn` | text | Stockholm |

This replaces Saora's free-text `location` for artists who fill it in.

### 3. Representation and courtesy (all templates)

| Field | Type | Example |
| --- | --- | --- |
| `representation` | list of gallery, city, url | Galería X, Madrid |
| `courtesyLine` | on or off | "All works courtesy the artist and Galería X" |

- Shows as "Represented by Galería X, Madrid" in the footer or About.
- The courtesy line sits under work lists when switched on.
- Artist-owned: representation changes, and the artist should be able to update it.

### 4. Exhibitions, extended (all templates)

Keep today's fields and add:

| Field | Type | Why |
| --- | --- | --- |
| `start`, `end` | dates, optional | Shows "12 September to 1 November 2026", and works out what's current. |
| `type` | solo, group, **fair** | Art fairs are listed separately on most CVs. |
| `link` | url, optional | The gallery's exhibition page. |
| `selected` | on or off | The homepage shows "Selected"; the CV shows everything. |

**Derived, not typed:** "Current" and "Upcoming" come from the dates, so the site updates itself.
"Current: *Salt and Distance*, Galería X, Madrid, until 1 November" appears on its own, then
disappears when the show closes.

### 5. Installation views (new image type)

Installation views are not works and must never be counted, priced or put in a series.

| Field | Type | Example |
| --- | --- | --- |
| photo | upload | |
| `exhibition` | link to an exhibition | Salt and Distance |
| `credit` | text | Photo: Ana Ruiz |

- **Caption is generated:** "Installation view, *Salt and Distance*, Galería X, Madrid, 2026. Photo:
  Ana Ruiz."
- **Where it shows:** the By the book hero (falling back to a single work when there are none),
  and on the exhibition's entry.
- **Studio:** a small "Installation views" section, phone-first, like adding a work but with
  fewer fields.

### 6. CV

| Field | Type | Notes |
| --- | --- | --- |
| `cvPdf` | PDF upload | Artists already have one. Linked as "Full CV (PDF)". |

**Recommendation:** start with the PDF upload plus the structured exhibitions above. A fully generated
CV (education, awards, residencies, collections) is a later phase, only if artists ask for it.
Most artists keep their CV as a document, and making them retype it is friction.

### 7. Texts (replaces Saora-owned press)

| Field | Type | Example |
| --- | --- | --- |
| `title` | text | The slow eye |
| `author` | text | Ana Ruiz |
| `publication` | text, optional | Kunstavisen |
| `year` | number | 2026 |
| `link` or `pdf` | url or upload | |

- Covers press, catalogue essays and texts by curators.
- Moves today's `press` from `sites/*.json` into Studio so the artist owns it.
- Shows as a "Texts" page or section, hidden when empty.

### 8. Prices (a per-site choice, not a field)

Gallery-represented artists often show no prices at all; enquiries go through the gallery.

- **Site setting:** `prices: "show" | "enquire"`. With `enquire`, available works show "Enquire"
  instead of a price, everywhere.

---

## Where each convention shows

| Convention | Existing templates | By the book |
| --- | --- | --- |
| Caption order + inches | Work pages and captions | Everywhere |
| Born / based line | About | Under the name |
| Representation | Footer | Footer + About |
| Courtesy line | Under work lists, if on | Under every series |
| Current exhibition | A small line on home, if any | The hero caption |
| Installation views | Exhibition entries | The hero |
| CV PDF | About | Exhibitions section |
| Texts | About, if any | Its own section |
| Prices | Per site | Per site, defaults to Enquire |

---

## What it changes in Saora Studio

- **Work editor:** no new boxes. Size is parsed; edition is one optional field.
- **About tab:** grows sections in this order: Statement, Bio, Born and based, Representation,
  Exhibitions (with dates), Installation views, Texts, CV (PDF). All optional, collapsed when empty.
- **Phone first stays true:** every new section is a list of small items, like works. Nothing needs
  a desktop.

## Migration

- Existing `size` text is parsed once; anything that doesn't parse stays as text.
- `press` moves from `sites/*.json` into the artist's texts (the two demos that have it).
- Existing exhibitions keep working; the new fields are optional.

---

## Suggested phases

| Phase | What | Rough effort | Value |
| --- | --- | --- | --- |
| 1 | Caption standard + structured size + inches; born and based line; representation + courtesy; CV PDF upload; prices setting | 2 to 3 days | Every site looks more professional at once |
| 2 | Exhibition dates and the "current" line; installation views | 3 to 4 days | Sites that update themselves around shows |
| 3 | Texts (and moving press over) | 1 to 2 days | Completes the set |
| 4 | The By the book template itself | Separate decision | Shows all of the above best |

Phase 1 is the obvious first step if this goes ahead. It's small, visible on every client site, and
doesn't need a new template.

## Open questions for James

1. **Inch format:** fractions to the nearest eighth (63 × 51 ⅛ in., the art-world norm) or
   decimals (63 × 51.2 in.)?
2. **Default units:** cm first with inches in brackets for European and UK artists, inches first
   for US artists. Is that right?
3. **Selected exhibitions:** does the artist tick which ones are "selected", or is it the most
   recent few?
4. **Prices:** should By the book default to "Enquire", with prices as an opt-in?
5. **Generated CV:** worth it later, or is a PDF always enough?
