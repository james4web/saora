# Saora Studio

The back room of an artist's Saora site: works are stored, labelled and priced here; the site is the wall.
Guiding line: *"Your spreadsheet, dressed by Saora."* Design canvas: https://claude.ai/artifact/4LTbfGYF16Dat4Bbj3G9fH

Static prototype — `index.html`, `css/studio.css`, `js/studio.js`. No build step. Serve the folder (the `saora-lab`
launch config serves `saora/` on :3468, so the Studio is at `/studio/`).

## What works
- Works grid / list, drafts (brass ring), sold (red dot). Every work has a grab handle: hold and drag (touch or mouse) or use
  the arrow keys on it — grid order = hanging order on the site. Handles hide while a category filter is on.
- Categories: a curated list (portrait, figurative, landscape, still life, floral, interior, cityscape, abstract) chosen with
  one tap in the drawer; a quiet filter row on Works; a column in the desktop list. Edit `CATS` in `js/studio.js` to change the list.
- Work drawer (bottom sheet on phone, side panel on desktop): edits save as you type; Mark as sold; Remove.
- Add a work: camera on phones (`capture="environment"`), file picker / drop on desktop; photo downscaled to 1400px
  and stored as a JPEG data URL; saves as a draft with title + price only.
- Appearance: four type pairings × four palettes, live preview of the artist's site; selection is a pending change.
- Publish bar counts pending changes against the last published snapshot; Preview opens the wall; Publish snapshots.
- State lives in `localStorage` (`saora-studio-v1`). `SaoraStudio.reset()` in the console restores the sample data.

## What is mocked
- Edge detection / straightening in Add a work is visual only (corner marks). The real pipeline runs at Saora's end.
- Publish only snapshots locally. The product version writes to the artist's sheet and triggers the site build.
- No sign-in. Seed content is Adele's works.
