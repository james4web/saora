import { chromium } from 'playwright';
const CVS = {
  'cv-maren-holt': {
    name: 'Maren Holt', line: 'Born 1979, Aarhus. Lives and works in Copenhagen, and travels extensively.',
    edu: ['2000 to 2005: Painting, Royal Danish Academy of Fine Arts, Copenhagen (invented)'],
    solo: ['2026 Slow Looking, Galleri Nord, Copenhagen', '2024 Ports & Harbours, Galerie du Midi, Marseille'],
    group: ['2025 Southern Light, Open Eye Gallery, Edinburgh', '2023 Painted from Life, Albany Street Projects, London', '2022 First Sightings, Galleri Sofiehof, Copenhagen'],
    press: ['2026 The slow eye: Maren Holt’s harbours, Kunstavisen', '2024 Painting the heat: southern towns in small formats, Watercolour Quarterly'],
  },
  'cv-vivienne-marsh': {
    name: 'Vivienne Marsh', line: 'Born 1981, Bristol. Lives and works in Valencia.',
    edu: ['2001 to 2004: Fine Art, Painting, Glasgow School of Art (invented)', '2006 to 2008: MA Painting, Royal College of Art, London (invented)'],
    solo: ['2026 The Quiet Theatre, Galerie Steiner, Vienna', '2023 Stillness, Galerie Steiner, Vienna'],
    group: ['2025 New Figuration, Kunstverein Mitte, Berlin', '2024 Figure Studies, Linden Contemporary, London', '2022 At the Edge of Composure, Haus der Kunst, Munich'],
    press: ['2026 Vivienne Marsh and the weight of stillness, The Figurative Review', '2024 Interiors, held still: new paintings by Vivienne Marsh, Studio International'],
  },
};
const sec = (h, rows) => `<h2>${h}</h2>${rows.map((r) => `<p>${r}</p>`).join('')}`;
const b = await chromium.launch({ channel: 'chrome', headless: true });
for (const [file, c] of Object.entries(CVS)) {
  const p = await b.newPage();
  await p.setContent(`<html><head><style>
    @page { size: A4; margin: 22mm 22mm; }
    body { font-family: Helvetica, Arial, sans-serif; color: #111; font-size: 11.5pt; line-height: 1.5; }
    h1 { font-size: 22pt; margin: 0 0 6px; } .line { color: #555; margin: 0 0 18px; }
    .note { color: #b42318; font-size: 9.5pt; margin: 0 0 22px; }
    h2 { font-size: 10.5pt; letter-spacing: .08em; text-transform: uppercase; border-bottom: 1px solid #111; padding-bottom: 6px; margin: 18px 0 10px; }
    p { margin: 0 0 3px; }
  </style></head><body>
    <h1>${c.name}</h1><p class="line">${c.line}</p>
    <p class="note">Sample CV for a Saora template demo. The artist and every entry are invented.</p>
    ${sec('Education', c.edu)}${sec('Solo exhibitions', c.solo)}${sec('Group exhibitions', c.group)}${sec('Press', c.press)}
  </body></html>`);
  await p.pdf({ path: `${file}.pdf`, format: 'A4', printBackground: true });
  await p.close();
}
await b.close();
console.log('ok');
