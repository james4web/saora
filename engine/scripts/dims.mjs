/**
 * Artwork sizes. Artists type a size the way they always have ("160 × 130 cm", "63 x 51 1/8 in",
 * "20x30"); the build reads the numbers and writes it in the site's chosen convention:
 *
 *   as-typed  exactly what the artist typed (the default, so existing sites never change)
 *   cm        160 × 130 cm
 *   cm-in     160 × 130 cm (63 × 51 ⅛ in.)       the European and UK art-world norm
 *   in-cm     63 × 51 ⅛ in. (160 × 130 cm)       the US norm
 *   in        63 × 51 ⅛ in.
 *
 * Inches are rounded to the nearest eighth, written as a fraction, as galleries and auction houses do.
 * Anything that can't be read ("variable dimensions", a diptych written out) is shown as typed.
 */

const FRACTIONS = { 1: '⅛', 2: '¼', 3: '⅜', 4: '½', 5: '⅝', 6: '¾', 7: '⅞' };
const UNIT = /\s*(cm|mm|in(?:ches|ch)?\.?|["″])\s*$/i;
const NUM = '(\\d+(?:[.,]\\d+)?(?:\\s+\\d+\\/\\d+)?|\\d+\\/\\d+)';
const SIZE = new RegExp(`^\\s*${NUM}\\s*(?:[×xX*]\\s*${NUM})(?:\\s*[×xX*]\\s*${NUM})?\\s*$`);

/** "51 1/8" → 51.125, "120,5" → 120.5 */
function toNumber(s) {
  const t = s.trim().replace(',', '.');
  const mixed = /^(\d+(?:\.\d+)?)\s+(\d+)\/(\d+)$/.exec(t);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = /^(\d+)\/(\d+)$/.exec(t);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  return Number(t);
}

/** Read a typed size. Returns the sizes in centimetres, or null if it isn't a plain size. */
export function parseSize(text) {
  if (!text) return null;
  let s = String(text).trim();
  let unit = 'cm'; // a bare "20x30" is centimetres: that's how almost every artist in Europe writes it
  const u = UNIT.exec(s);
  if (u) {
    s = s.slice(0, u.index);
    const x = u[1].toLowerCase();
    unit = x === 'mm' ? 'mm' : x === 'cm' ? 'cm' : 'in';
  }
  const m = SIZE.exec(s);
  if (!m) return null;
  const nums = [m[1], m[2], m[3]].filter(Boolean).map(toNumber);
  if (nums.some((n) => !Number.isFinite(n) || n <= 0)) return null;
  const toCm = unit === 'mm' ? 0.1 : unit === 'in' ? 2.54 : 1;
  return { cm: nums.map((n) => n * toCm), typedIn: unit === 'in' ? 'in' : 'cm' };
}

function fmtCm(n, lang) {
  const r = Math.round(n * 10) / 10;
  const s = Number.isInteger(r) ? String(r) : r.toFixed(1);
  return lang === 'es' ? s.replace('.', ',') : s;
}

function fmtIn(cm) {
  const eighths = Math.round((cm / 2.54) * 8);
  const whole = Math.floor(eighths / 8), rest = eighths % 8;
  if (!rest) return String(whole);
  return whole ? `${whole} ${FRACTIONS[rest]}` : FRACTIONS[rest];
}

/** Format a typed size in the site's convention. */
export function formatSize(text, mode = 'as-typed', lang = 'en') {
  if (!text || mode === 'as-typed') return text || '';
  const p = parseSize(text);
  if (!p) return text;
  const cm = `${p.cm.map((n) => fmtCm(n, lang)).join(' × ')} cm`;
  const inch = `${p.cm.map(fmtIn).join(' × ')} in.`;
  switch (mode) {
    case 'cm': return cm;
    case 'in': return inch;
    case 'in-cm': return `${inch} (${cm})`;
    case 'cm-in': return `${cm} (${inch})`;
    default: return text;
  }
}

export const SIZE_MODES = ['as-typed', 'cm', 'cm-in', 'in-cm', 'in'];
