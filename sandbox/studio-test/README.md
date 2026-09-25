# Saora Studio test site

A throwaway artist site for user-testing Saora Studio. Collection template, sample works by Charles Rennie
Mackintosh (public domain), artist persona "Maren Holt". Live at https://saora-studio-test.netlify.app (noindex).

The site's content comes from Saora Studio, not from this folder: every build runs `scripts/pull-studio.mjs`,
which reads `https://saora-studio.netlify.app/api/published/studio-test` and writes the works, series, photos
and theme. Builds are triggered only by the Studio's Publish button (Netlify build hook).

Local: `npm install && npm run pull && npm run dev`.
