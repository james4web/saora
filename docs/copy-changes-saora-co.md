# saora.co copy changes — from the tone review (July 2026)

All strings verified against `site-redesign/index.html`. Voice target: a good
gallery's wall text. Precise, unhurried, assumes the reader is a professional.
Rules: sentence case everywhere, no transformation verbs (reinvented, transform,
elevate), no em dashes, concrete numbers stay.

## 1. Hero

- [ ] **H1.** `The Artist's Portfolio. Reinvented` → **`You look after the art. Everything else is automatic.`**
  Your best line, promoted. "Reinvented" appears 5 times in the file (h1 spans + title/meta) — replace everywhere, including `<title>` and og tags.
- [ ] **Knock-on:** the how-it-works heading currently IS "You look after the art. Everything else is automatic." Once promoted, replace it there with **`Your whole job is a spreadsheet and a folder of photos.`**
- [ ] **Hero CTA.** `Get A Free Preview With Your Work` → **`See your paintings in it, free`** (2 occurrences)
- [ ] **Header button.** `Get A Free Preview` → **`Get a free preview`** (2 occurrences)
- [ ] `View Templates` → **`View templates`** (2 occurrences)

## 2. Kill the SaaS voice

- [ ] Section label `The invisible feature` → **`The invisible part`** (2 occurrences). "Feature" is vendor vocabulary.
- [ ] Comparison heading `Better than templates. Cheaper than custom.` → **`Run for you, not another thing you run.`** You sell templates — don't headline against them. The table's real axis is who does the work.
- [ ] Table cell `You are here` (2 occurrences) → delete, or **`Done for you`**. App-onboarding language.
- [ ] `SEO on every artwork` (2 occurrences) → **`Found on Google`**, and lead the body with the line already sitting below it: **"When a collector searches your name, you come up."** Talk about the collector, not the acronym.

## 3. Pricing

- [ ] `That works out to €10 a month, less than a tube of paint.` (2 occurrences) →
  **`That's €10 a month. A framer charges more for a single canvas.`**
  A tube of paint anchors you as cheap; a framer anchors you as a craft service. (Or simply end after "€10 a month".)
- [ ] Keep `See it with your work first →` — good line.

## 4. FAQ — precision over reassurance

- [ ] Question `I'm not technical at all. Will I manage?` → **`What do I actually have to do?`**
- [ ] Its answer (currently "That's exactly who this is built for…") → **`Type a title and a price into a spreadsheet row. Drop the photo in a folder. That is the entire job. When in doubt, email us.`**
  Reassurance casts the artist as fragile; mechanics assume competence.

## 5. Proof

- [ ] Replace (or demote) the founder quote ("As a designer, I lost too many days…") with Adele's real testimonial:
  **"Superb work. I love the design and all my friends love it. Very good value and quality work done. Extremely satisfied. Thank you."**
  — Adele Mohsenin, painter · adele-mohsenin.com (link her live site)
  If the founder line stays, label it clearly as the founder's promise, not a testimonial.
- [ ] Form button `Send Your Work →` → **`Send your work`** (sentence case; the button is the affordance, the arrow is noise).

## Not copy, but noted in the same review (separate jobs)

- Fonts: Playfair Display + Open Sans (+ Square Peg + Cormorant Garamond) → two fonts: Newsreader + Instrument Sans. Working in the hero-lab/homepage-lab prototypes.
- Demote the red `#9c0202` from ~50 elements to ~3 uses.
- `--faint #a3a39e` on white fails AA where it carries text.
- Full-bleed client-work hero — being explored in homepage-lab.
