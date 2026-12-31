// Glyph cache maintenance. Plates are <img>-hosted SVGs and cannot load webfonts, so text is
// baked into outlines. The cache holds only the (font, character) pairs the plates actually
// draw, which keeps it small enough to commit; build.mjs refreshes it from the font files
// when they are present locally and simply reuses it in CI.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
export const CACHE = join(HERE, 'glyphs.json');
export const FONT_DIR = join(HERE, 'fonts');

export const FONT_SPECS = {
  noto400: { file: 'NotoSerifSC[wght].ttf', variation: { wght: 400 } },
  noto700: { file: 'NotoSerifSC[wght].ttf', variation: { wght: 700 } },
  italic: { file: 'InstrumentSerif-Italic.ttf' },
  roman: { file: 'InstrumentSerif-Regular.ttf' },
  brush: { file: 'MaShanZheng-Regular.ttf' },
  mono: { file: 'JetBrainsMono[wght].ttf', variation: { wght: 500 } },
};

/** Per-character fallback order; a missing glyph in the primary font is drawn from the next. */
export const FALLBACK = {
  italic: ['noto400', 'roman'],
  roman: ['noto400'],
  brush: ['noto400'],
  mono: ['noto400'],
  noto700: ['noto400'],
  noto400: ['roman'],
};
export const chainOf = (key) => [key, ...(FALLBACK[key] || [])];

export const fontsAvailable = () => Object.values(FONT_SPECS).every((s) => existsSync(join(FONT_DIR, s.file)));

export const loadCache = () => (existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : { meta: {}, glyphs: {} });
export const saveCache = (cache) => writeFileSync(CACHE, JSON.stringify(cache));

// Absolute font units emitted as relative commands: ~20-30% smaller than absolute ones.
const serialize = (path) => {
  let d = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const num = (v) => (v < 0 ? `${v}` : ` ${v}`);
  const rel = (x, y) => `${x - cx}${num(y - cy)}`.replace(/^ (?=-)/, '');
  for (const c of path.commands) {
    const a = c.args.map((v) => Math.round(v));
    if (c.command === 'moveTo') {
      d += `M${a[0]} ${a[1]}`;
      cx = sx = a[0];
      cy = sy = a[1];
    } else if (c.command === 'lineTo') {
      d += `l${rel(a[0], a[1])}`;
      cx = a[0];
      cy = a[1];
    } else if (c.command === 'quadraticCurveTo') {
      d += `q${rel(a[0], a[1])} ${rel(a[2], a[3])}`;
      cx = a[2];
      cy = a[3];
    } else if (c.command === 'bezierCurveTo') {
      d += `c${rel(a[0], a[1])} ${rel(a[2], a[3])} ${rel(a[4], a[5])}`;
      cx = a[4];
      cy = a[5];
    } else if (c.command === 'closePath') {
      d += 'Z';
      cx = sx;
      cy = sy;
    }
  }
  return d;
};

/** pairs: ["noto400|卷", ...] → returns a cache containing those outlines. */
export async function extractPairs(pairs) {
  const fontkit = await import('fontkit');
  const cache = loadCache();
  const byFont = new Map();
  for (const p of pairs) {
    const i = p.indexOf('|');
    const key = p.slice(0, i);
    const ch = p.slice(i + 1);
    // extract the whole fallback chain so the second pass can resolve it
    for (const k of chainOf(key)) {
      if (!byFont.has(k)) byFont.set(k, new Set());
      byFont.get(k).add(ch);
    }
  }
  for (const [key, chars] of byFont) {
    const spec = FONT_SPECS[key];
    if (!spec) throw new Error(`unknown font "${key}"`);
    const base = fontkit.openSync(join(FONT_DIR, spec.file));
    const font = spec.variation ? base.getVariation(spec.variation) : base;
    cache.meta[key] = { upm: font.unitsPerEm, ascent: font.ascent, descent: font.descent };
    cache.glyphs[key] = { ...(cache.glyphs[key] || {}) };
    for (const ch of chars) {
      const run = font.layout(ch);
      const g = run.glyphs[0];
      if (!g || g.id === 0) continue;
      cache.glyphs[key][ch] = { d: serialize(g.path), adv: Math.round(run.advanceWidth) };
    }
  }
  return cache;
}

/** Drop every outline the plates did not draw this build. */
export function pruneCache(cache, pairs) {
  const keep = new Set(pairs);
  const out = { meta: cache.meta, glyphs: {} };
  for (const [key, table] of Object.entries(cache.glyphs)) {
    const next = {};
    for (const [ch, g] of Object.entries(table)) if (keep.has(`${key}|${ch}`)) next[ch] = g;
    if (Object.keys(next).length) out.glyphs[key] = next;
  }
  return out;
}
