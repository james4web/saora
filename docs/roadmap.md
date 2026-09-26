# Saora — parked feature roadmap

*Status: PARKED (September 2026). Nothing here is being built yet.*

The Studio's best feature is the camera: it turns a chore artists hate into one tap. The ideas below follow that pattern. Each one removes a chore artists already do by hand, badly, every week.

## When to revisit

- **Validate first.** Wait until Adele has used the Studio on her own for a couple of weeks.
- **Then ask Adele and Pedro, in about 5 minutes:**
  - "Which of these would you actually use?"
  - "Which would make €350 a year feel obviously worth it?"
- **Build whatever both of them pick.** One at a time, and only once they've said it's worth it.

## The ideas, ranked

### 1. "Post it" share card
After Publish, or after marking a work sold, one tap makes an Instagram-ready image: the painting on a clean mat with its title and "New work" or "Sold", sized for a post and a story. It opens the phone's share sheet, so it goes straight to Instagram or WhatsApp.

- **Why:** every artist posts new work, and most post a bad photo. It completes the camera flow (photograph, publish, post in under a minute), and every post sends people to their site. An optional, subtle "saora.co" on the card makes it free marketing for Saora.
- **Effort:** 1–2 days. All on the phone, no server.
- **My pick for first.**

### 2. One-tap price list and portfolio PDF
Galleries, open calls and collectors ask for a price list, a CV or a portfolio PDF. Artists build these by hand, and they're always out of date. The Studio already has everything: works, prices, sizes, About, exhibitions. One button makes a well-designed PDF, in the artist's chosen look, in English or Spanish.

- **Why:** it saves hours several times a year, and artists will tell other artists about it. Squarespace and Wix don't do it.
- **Effort:** 2–3 days.

### 3. "See it on a wall", for collectors
On the artist's site, each painting gets a view showing it at true scale on a wall next to a sofa, using the size already in the Studio.

- **Why:** "how big is it really?" is the biggest hesitation in buying art online, so this helps artists sell. It's also the most impressive thing to show in a sales demo.
- **Effort:** about 1 day as a scaled room mockup. Real AR on the phone's camera can come later, but isn't worth it yet.

### 4. "Your site this year" summary, before renewal
Visits, the most-viewed paintings, and enquiries received, sent before each renewal.

- **Why:** it answers "what am I paying for?" right when they decide whether to renew, which protects recurring revenue.
- **Effort:** medium. It needs cookie-free analytics: another provider, a small monthly cost, and an update to the privacy page. saora.co currently promises no tracking, and artist sites would need the same care.

## Deliberately not doing

- **Inventory tracking** (which gallery has a painting, loans, consignments). It's Artwork Archive's whole product and a maintenance trap.
- **AI-written descriptions.** Artists care about their own words, and it adds ongoing API costs.
- **More design controls.** The curated looks are a strength (standing decision: curated pairings and palettes only, no free colour or font pickers).

## Already shipped (for context)

- Saora Studio live mode with a private sign-in link.
- Camera add flow with crop-to-painting and snap to straight edges.
- Drafts, sold, not for sale, and drag to reorder.
- About tab, and a live preview of the real site.
- English and Spanish Studio.
- One engine for every artist site, built when the artist presses Publish.

## Also noted, small

- **Crop snap is too strong** on photos taken slightly off level. Snapping at 12px catches a painting tilted up to about 4°, so the crop comes out slightly skewed. Fix: snap only when an edge is already nearly straight (under about 1.5°). About 10 minutes.
