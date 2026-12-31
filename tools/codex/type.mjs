// Typesetting from the baked glyph cache. SVG images cannot load webfonts, so every
// string is laid out from cached outlines and emitted as <use> references to shared
// <path> defs — repeated characters cost a few bytes instead of a full outline.
import { loadCache, chainOf } from './glyphs.mjs';

let cache = loadCache();

export const setCache = (c) => {
  cache = c;
};

export const FONTS = {
  serif: 'noto400',
  bold: 'noto700',
  italic: 'italic',
  roman: 'roman',
  brush: 'brush',
  mono: 'mono',
};

const r1 = (n) => Math.round(n * 10) / 10;
const r3 = (n) => Math.round(n * 1e6) / 1e6;

const used = new Set();
const missing = new Set();
/** Every (font, character) pair the plates drew, and every pair they could not draw. */
export const usedPairs = () => [...used];
export const missingPairs = () => [...missing];
export const resetUsage = () => {
  used.clear();
  missing.clear();
};

export function typeset(text, fontKey, size, { tracking = 0 } = {}) {
  // A font that has never been extracted still needs to typeset, so the build can
  // record what is missing and pull it from the font files on the second pass.
  const meta = cache.meta[fontKey] || { upm: 1000, ascent: 800, descent: -200 };
  const chain = chainOf(fontKey);
  const scale = size / meta.upm;
  const gap = tracking * meta.upm;
  let pen = 0;
  const uses = [];
  for (const ch of text) {
    const key = chain.find((k) => cache.glyphs[k]?.[ch]);
    if (!key) {
      missing.add(`${fontKey}|${ch}`);
      pen += meta.upm * 0.5 + gap;
      continue;
    }
    const g = cache.glyphs[key][ch];
    if (cache.meta[key].upm !== meta.upm) throw new Error(`fallback ${key} has a different unitsPerEm than ${fontKey}`);
    uses.push({ id: `${key}-${ch.codePointAt(0).toString(16)}`, key, ch, x: Math.round(pen) });
    pen += g.adv + gap;
  }
  const width = uses.length ? (pen - gap) * scale : 0;
  return { uses, width, scale, fontKey, size };
}

export class Doc {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.defs = [];
    this.defIds = new Set();
    this.parts = [];
  }

  def(id, body) {
    if (!this.defIds.has(id)) {
      this.defIds.add(id);
      this.defs.push(body);
    }
    return this;
  }

  raw(s) {
    this.parts.push(s);
    return this;
  }

  /** Lay out a string as glyph outlines. Returns the advance width in px. */
  text(str, x, y, { font = 'serif', size = 14, fill = '#2a241b', anchor = 'start', tracking = 0, opacity = null, rotate = null } = {}) {
    const key = FONTS[font] || font;
    const t = typeset(String(str), key, size, { tracking });
    for (const u of t.uses) {
      used.add(`${u.key}|${u.ch}`);
      const gid = `g-${u.id}`;
      this.def(gid, `<path id="${gid}" d="${cache.glyphs[u.key][u.ch].d}"/>`);
    }
    const ox = anchor === 'middle' ? x - t.width / 2 : anchor === 'end' ? x - t.width : x;
    const attrs = `fill="${fill}"${opacity != null ? ` opacity="${opacity}"` : ''}`;
    const inner = `<g transform="translate(${r1(ox)} ${r1(y)}) scale(${r3(t.scale)} ${r3(-t.scale)})" ${attrs}>${t.uses.map((u) => `<use href="#g-${u.id}" x="${u.x}"/>`).join('')}</g>`;
    this.parts.push(rotate != null ? `<g transform="rotate(${rotate} ${r1(x)} ${r1(y)})">${inner}</g>` : inner);
    return t.width;
  }

  /** Measure without emitting. */
  width(str, font = 'serif', size = 14, tracking = 0) {
    return typeset(String(str), FONTS[font] || font, size, { tracking }).width;
  }

  svg({ title = null } = {}) {
    const head = title ? `<title>${title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</title>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}" fill="none">${head}<defs>${this.defs.join('')}</defs>${this.parts.join('')}</svg>`;
  }
}
