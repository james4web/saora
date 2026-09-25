# Claude Design prompt — Saora Studio mockups

*Final version, Sep 2026. Companion to [studio-dashboard-plan.md](studio-dashboard-plan.md).
Copy everything below the rule into Claude Design.*

---

Design a mobile-first web app called "Saora Studio".

Context: Saora (saora.co) designs and runs gallery-grade portfolio websites for painters and fine artists. Today an artist manages their site with a Google Sheet and a folder of photos. The Studio replaces neither the simplicity nor the ownership of that model — it is a content tool, never a site builder — it simply dresses the same job in Saora's brand. Guiding line: "Your spreadsheet, dressed by Saora." Metaphor: the gallery's back room — the website is the exhibition wall; the Studio is where works are stored, labelled and priced.

Audience: painters and fine artists, mostly 40+, not technical, often on their phone in the studio with paint on their hands. Calm, obvious, one tap wherever possible.

Design language (match saora.co exactly):
- Warm near-black paper background #0f0f0e, warm off-white ink #f5f3ee, brass accent #c9a24d used sparingly, raised surface #191916.
- Playfair Display for headings, Lato for UI text. Sentence case throughout, with uppercase letterspaced micro-labels for eyebrows and metadata.
- Generous whitespace, hairline rules, editorial calm. No card shadows, no rounded SaaS chrome.
- The interface stays neutral and quiet — the artist's paintings are the only colour on screen, like art hung on gallery walls.

Screens (mobile, 390px wide):
1. Works — the home screen. A 2-column grid of paintings; each card: thumbnail, title, price, a small red dot when sold (the gallery convention), and one card with a subtle brass ring meaning "draft, not yet on your site". A quiet Grid/List toggle; also show the List view: the same works as elegant typeset rows (small thumbnail, title, year, price, sold) — a spreadsheet reborn in the brand. At the bottom, a persistent publish bar reading "2 new works · 1 price change" with Preview and Publish actions.
2. Work drawer — tapping a work slides up a sheet: large image on top, then fields as quiet typeset rows (title, year, medium, dimensions, price, series, short description) and "Mark as sold" as a single elegant toggle. Not form-heavy; it should feel like a gallery label being edited.
3. Add a work — camera-first flow in three steps: a full-screen viewfinder framing a painting on an easel with auto-detected crop corners; a confirm step showing the straightened, cleaned image with the note "We'll handle colour and sizing"; then only two inputs, title and price, saving as a draft.
4. Appearance — a quiet, separate screen: four type pairings and four colour palettes shown as designed swatch cards (a serif specimen and palette chips on each), the active combination marked in brass, a live thumbnail of the artist's own site previewing the selected combination, and the note "Every combination is designed by Saora". Applying goes through the same Preview / Publish flow. This is selection from curated states — no font pickers, colour wheels, or free inputs anywhere.
5. Desktop Works view (1440px wide): the same grid at more columns, drag-to-reorder handles on hover (grid order is the order works appear on the site — "hang the show"), and work details opening in a side drawer instead of a bottom sheet.

Sample content: use realistic contemporary oil paintings as placeholder art (florals, still lifes, figurative work, muted painterly palettes). Titles like "The Phoenix", "Summer", "Golden Day", "Luna". Prices in euros, e.g. €480–€2,400. The artist's name is Adele.

Anti-goals: no admin sidebar, no charts or stats, no WYSIWYG page editing, no open-ended design controls (no font pickers, colour wheels, hex fields or sliders — appearance is chosen only from Saora's pre-designed combinations), no card-shadow SaaS-dashboard styling. Vocabulary is the artist's: works, series, sold, exhibitions — never posts, pages, media, content.

Tone: the artist's private gallery office — calm, precious, professional. Every screen should look like it was made by the same hands as saora.co.
