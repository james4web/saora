# Saora homepage variant — shared brief (all variants)

You are building ONE self-contained HTML variant of the Saora homepage in this folder.
Design prototypes only — never deployed as-is. English only, no i18n. Inline CSS + minimal
inline JS. No build step. Must run served statically with the server root at `saora/`
(this folder is `/homepage-lab/`, the incumbent site's images are at `/site-redesign/img/`).

## Product truth (facts are fixed — do not invent or alter)

- Saora (saora.co) sells done-for-you portfolio websites to painters and fine artists.
- Mechanism: the artist fills a Google Sheet (title, year, medium, size, price) and drops
  photos in a shared folder; Saora handles design, build, hosting, updates. No builder,
  no dashboard, no code, ever.
- The one CTA everywhere: a FREE PRIVATE PREVIEW built with the artist's own work
  (6–8 images), no cost, no obligation. "See your paintings in it, before you decide."
- Pricing: €200 setup + €120/year (≈ €10 a month). Students: €120 setup (half price),
  then the same €120/year. No per-change invoices, no commission on sales, ever.
- Includes: design tuned to the work, hosting/SSL/domain connection, automatic image
  optimisation, spreadsheet-and-folder updates, new artwork additions, email support.
- Ownership: artist owns the domain (registered in their name) and all content; the
  template belongs to the service. Existing domains/emails keep working; Saora handles
  the move. Launch in days. Template can be switched once a year, free.
- Speed fact (label as "Simulation" if visualised): an unoptimised 8MB image ≈ 6s on 4G;
  Saora-optimised ≈ 0.4s. Same painting, fraction of the weight.
- Three templates: Editorial (warm, serif, classic), Gallery (pure white, modern, side
  navigation), Collection (dark, dramatic, organised in series). Live demos:
  https://websitesforartists-demo.netlify.app/ (Editorial),
  https://websitesforartists-sidebar.netlify.app/ (Gallery),
  https://websitesforartists-collection.netlify.app/ (Collection).
- Every preview ships with a live style editor: curated font pairings + palettes tried on
  the artist's own work; the chosen look is a shareable link.
- Contact email: threeglovesdesign@gmail.com. Footer: © 2026 Saora.

## REAL PROOF (the point of this rebuild — feature it prominently)

- First client: Adele Mohsenin, painter. Live site: https://adele-mohsenin.com
  (screenshot: assets/adele-site.webp — teal/gold Collection template).
- Her testimonial (real, use verbatim, attribute "Adele Mohsenin, painter" and link her
  site): "Superb work. I love the design and all my friends love it."
- Style editor screenshot: assets/style-editor.webp.
- Template screenshots (tall 4:5 crops): assets/template-editorial.webp,
  assets/template-gallery.webp; wide: assets/template-collection.webp. Also incumbent
  4:3 shots at /site-redesign/img/tpl-{editorial,gallery,collection}.jpg.
- Painting images (public-domain artwork used by the incumbent page, fine for variants):
  /site-redesign/img/{listen,luna,memory,nyx,obreath,roma,study,wally}.jpg
  CAUTION: these are recognisable museum works (Schiele etc.) — a critique found that
  painters recognise them and read them as fake proof. Prefer Adele's real site imagery
  and template shots for PROOF moments; museum paintings may still serve as ambient
  imagery if your direction wants them, but never presented as client work.

## Mandatory fixes (from the design critique — every variant applies these)

1. PROOF-FIRST: Adele band (site shot + testimonial + "launched in days" + link) placed
   prominently; no founder self-quote dressed as a testimonial (founder line allowed only
   if clearly labelled as the founder's own promise).
2. Templates presented GENEROUSLY (the visitor's #1 question is "what will my site look
   like"): hero-scale or full-bleed, not small cropped thumbnails.
3. No intro overlay toll: either none, or ≤1.2s and once per session via sessionStorage.
4. Contrast: all text ≥4.5:1 on its ground (≥3:1 only for ≥24px display); no functional
   text under 11px.
5. Comparison axis reframed: "run-for-you vs run-it-yourself" (do NOT headline
   "Better than templates" while selling templates). Compare against DIY builders
   (Squarespace/Wix ~€250–325/yr, admin on you), Artlogic (~€575+/yr, admin-heavy),
   marketplaces (40% commission) — facts from the incumbent, keep honest.
6. Student line without the double-€120 stutter, e.g. "Students: €120 setup — half
   price — then the same €120 a year." (em dash free: "Students pay €120 setup, half
   price, then the same €120 a year.")
7. Mobile: nav must offer section links (pricing reachable without a 10,000px scroll);
   comparison content must not side-scroll without affordance; tap targets ≥44px.
8. Form: Name + Email required, Instagram/website optional, message optional; visual
   "Sending…" state on submit (prototype may fake success after 800ms). Label the form
   clearly as a prototype mock in an HTML comment.
9. NO EM DASHES in visible copy (brand rule). Use commas, colons, periods.
10. Copy voice: plain, confident, zero marketing filler ("gallery-grade" allowed once at
    most; explain it if used). Respect the one-action funnel: every CTA = free preview.

## Quality floor

- Semantic HTML, one h1, no skipped heading levels, alt text on meaningful images
  (empty alt + aria-hidden for decorative), visible focus states, prefers-reduced-motion
  respected for any animation, no horizontal overflow at 375px, tap targets ≥44px.
- Open your direction-contract comment (THESIS / OWN-WORLD / STORY / FIRST VIEWPORT /
  FORM, ≤150 words) at the top of the file as an HTML comment.
- Self-host nothing: Google Fonts links are fine for prototypes.
- Page should be complete top to bottom: hero → proof → how it works → templates →
  (speed/comparison as your direction dictates) → pricing → FAQ (5 questions max, use
  the incumbent's: own work preview? / ownership? / not technical? / what's included? /
  existing domain?) → final CTA + form → footer. Order and treatment are yours; sections
  may merge or reorder if the direction argues it, but nothing on the facts list may
  disappear.
