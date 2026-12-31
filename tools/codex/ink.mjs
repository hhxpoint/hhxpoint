// Deterministic pen-and-ink primitives + plate furniture (paper, frames, seals, leaders).
// Everything is pure geometry: same seed, same drawing.
import { Doc } from './type.mjs';

export const PAPER = '#f5efe1';
export const PAPER_HI = '#fbf7ee';
export const PAPER_2 = '#f3ecdc';
export const INK = '#2a241b';
export const INK_SOFT = '#5a4f40';
export const SEPIA = '#6e6250';
export const RED = '#b73519';
export const RED_DEEP = '#9b2b12';
export const PENCIL = '#8c806d';

export const f = (n) => Math.round(n * 10) / 10;

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A straight line drawn by hand: a few quadratic segments with a small wobble. */
export function sline(x0, y0, x1, y1, seed, jitter = 0.5, segs = 3) {
  const r = rng(seed);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  let d = `M${f(x0)} ${f(y0)}`;
  for (let i = 1; i <= segs; i++) {
    const t0 = (i - 1) / segs;
    const t1 = i / segs;
    const mx = x0 + dx * ((t0 + t1) / 2) + nx * (r() - 0.5) * 2 * jitter;
    const my = y0 + dy * ((t0 + t1) / 2) + ny * (r() - 0.5) * 2 * jitter;
    const ex = i === segs ? x1 : x0 + dx * t1 + nx * (r() - 0.5) * jitter;
    const ey = i === segs ? y1 : y0 + dy * t1 + ny * (r() - 0.5) * jitter;
    d += `Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}`;
  }
  return d;
}

/**
 * Pen-pressure hatching inside a box: jittered spacing, trimmed ends, slight bow,
 * and two stroke buckets so the tone breathes instead of reading as a grey fill.
 * Returns [{d, w, o}] — always render each bucket as its own <path>.
 */
export function hatch(x, y, w, h, angleDeg, spacing, seed, baseW = 0.55, baseO = 0.55) {
  const r = rng(seed);
  const a = (angleDeg * Math.PI) / 180;
  const hw = w / 2;
  const hh = h / 2;
  const cx = x + hw;
  const cy = y + hh;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const nx = -uy;
  const ny = ux;
  const rn = hw * Math.abs(nx) + hh * Math.abs(ny);
  const buckets = [[], []];
  const slab = (p0, d, min, max) => {
    if (Math.abs(d) < 1e-9) return p0 >= min && p0 <= max ? [-1e9, 1e9] : null;
    const ta = (min - p0) / d;
    const tb = (max - p0) / d;
    return [Math.min(ta, tb), Math.max(ta, tb)];
  };
  for (let s = -rn; s <= rn; s += spacing) {
    const off = s + (r() - 0.5) * spacing * 0.34;
    const px = nx * off;
    const py = ny * off;
    const sx = slab(px, ux, -hw, hw);
    const sy = slab(py, uy, -hh, hh);
    if (!sx || !sy) continue;
    const lo = Math.max(sx[0], sy[0]);
    const hi = Math.min(sx[1], sy[1]);
    if (hi - lo < 0.6) continue;
    const trim = Math.min(1.1, (hi - lo) * 0.2);
    const l0 = lo + r() * trim;
    const l1 = hi - r() * trim;
    const x0 = cx + px + ux * l0;
    const y0 = cy + py + uy * l0;
    const x1 = cx + px + ux * l1;
    const y1 = cy + py + uy * l1;
    const bow = (r() - 0.5) * 1.1;
    const mx = (x0 + x1) / 2 + nx * bow;
    const my = (y0 + y1) / 2 + ny * bow;
    buckets[r() < 0.62 ? 0 : 1].push(`M${f(x0)} ${f(y0)}Q${f(mx)} ${f(my)} ${f(x1)} ${f(y1)}`);
  }
  return [
    { d: buckets[0].join(''), w: baseW, o: baseO },
    { d: buckets[1].join(''), w: Math.round(baseW * 1.3 * 100) / 100, o: Math.min(0.92, Math.round(baseO * 1.2 * 100) / 100) },
  ].filter((g) => g.d);
}

export const hatchSvg = (groups, stroke = INK) =>
  groups.map((g) => `<path d="${g.d}" stroke="${stroke}" stroke-width="${g.w}" opacity="${g.o}" fill="none" stroke-linecap="round"/>`).join('');

export function stipple(cx, cy, radius, count, seed, minR = 0.4, maxR = 0.85) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const rr = Math.sqrt(r()) * radius;
    const a = r() * Math.PI * 2;
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr;
    const pr = minR + r() * (maxR - minR);
    d += `M${f(px - pr)} ${f(py)}a${f(pr)} ${f(pr)} 0 1 0 ${f(pr * 2)} 0a${f(pr)} ${f(pr)} 0 1 0 ${f(-pr * 2)} 0`;
  }
  return d;
}

/** Cursive scribble standing in for handwriting: word gaps, ascenders, descenders. */
export function handRow(x, y, width, seed, scale = 1) {
  const r = rng(seed);
  let cx = x;
  let d = `M${f(x)} ${f(y)}`;
  let penDown = true;
  while (cx < x + width - 2) {
    const wordLen = (13 + r() * 24) * scale;
    const end = Math.min(cx + wordLen, x + width);
    while (cx < end - 1.5) {
      const w = Math.min((2.1 + r() * 2.2) * scale, end - cx);
      const h = (1.2 + r() * 1.1) * scale;
      const asc = r() < 0.17 ? -2.3 * scale : 0;
      const desc = r() < 0.13 ? 1.8 * scale : 0;
      if (!penDown) {
        d += `M${f(cx)} ${f(y)}`;
        penDown = true;
      }
      d += `c${f(w * 0.28)} ${f(-h + asc)},${f(w * 0.68)} ${f(-h - desc * 0.4)},${f(w)} ${f(desc * 0.35)}`;
      cx += w;
    }
    if (cx < x + width - 2) {
      d += `M${f(cx + 2.8 * scale)} ${f(y)}`;
      cx += 4.6 * scale;
      penDown = false;
    }
  }
  return d;
}

/** A circle drawn with a compass but not perfectly closed. */
export function scircle(cx, cy, rx, ry, seed, rot = 0) {
  const r = rng(seed);
  const n = 24;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = 1 + (r() - 0.5) * 0.035;
    pts.push([Math.cos(a) * rx * rr, Math.sin(a) * ry * rr]);
  }
  const rotR = (rot * Math.PI) / 180;
  const ptsR = pts.map(([px, py]) => [cx + px * Math.cos(rotR) - py * Math.sin(rotR), cy + px * Math.sin(rotR) + py * Math.cos(rotR)]);
  const pLast = ptsR[n - 1];
  let d = `M${f((pLast[0] + ptsR[0][0]) / 2)} ${f((pLast[1] + ptsR[0][1]) / 2)}`;
  for (let i = 0; i < n; i++) {
    const p1 = ptsR[i];
    const nxt = ptsR[(i + 1) % n];
    d += `Q${f(p1[0])} ${f(p1[1])} ${f((p1[0] + nxt[0]) / 2)} ${f((p1[1] + nxt[1]) / 2)}`;
  }
  return d + 'Z';
}

export const polyline = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('');

export function smooth(pts) {
  if (pts.length < 2) return '';
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f((pts[i][0] + pts[i + 1][0]) / 2)} ${f((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${f(last[0])} ${f(last[1])}`;
}

export const curve = (x0, x1, step, fn) => {
  const pts = [];
  for (let x = x0; x <= x1 + 1e-6; x += step) pts.push([x, fn(x)]);
  return smooth(pts);
};

export function gearD(cx, cy, rOut, rRoot, teeth, phase = 0) {
  const step = (Math.PI * 2) / teeth;
  const pt = (rad, a) => `${f(cx + Math.cos(a) * rad)} ${f(cy + Math.sin(a) * rad)}`;
  let d = `M${pt(rRoot, phase)}`;
  for (let i = 0; i < teeth; i++) {
    const a = phase + i * step;
    d += `L${pt(rOut, a - step * 0.2)}L${pt(rOut, a + step * 0.2)}L${pt(rRoot, a + step * 0.5)}A${f(rRoot)} ${f(rRoot)} 0 0 1 ${pt(rRoot, a + step - step * 0.3)}`;
  }
  return d + 'Z';
}

/* ---------- plate furniture ---------- */

let uidSeq = 0;

/** Paper: warm ground, fibre grain, and a soft edge vignette. */
export function paper(doc, { grain = true, vignette = true } = {}) {
  const uid = `p${uidSeq++}`;
  if (grain) {
    doc.def(
      `${uid}-grain`,
      `<filter id="${uid}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" seed="17"/><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.37  0 0 0 0 0.24  0 0 0 0.045 0"/></filter>`,
    );
  }
  if (vignette) {
    doc.def(
      `${uid}-vig`,
      `<radialGradient id="${uid}-vig" cx="50%" cy="46%" r="72%"><stop offset="70%" stop-color="#c8b48a" stop-opacity="0"/><stop offset="100%" stop-color="#b89d68" stop-opacity="0.13"/></radialGradient>`,
    );
  }
  doc.raw(`<rect width="${doc.w}" height="${doc.h}" fill="${PAPER}"/>`);
  if (grain) doc.raw(`<rect width="${doc.w}" height="${doc.h}" filter="url(#${uid}-grain)"/>`);
  if (vignette) doc.raw(`<rect width="${doc.w}" height="${doc.h}" fill="url(#${uid}-vig)"/>`);
  return doc;
}

/** Double hairline frame with registration crosses in the corners. */
export function frame(doc, { inset = 14, double = true, crosses = true, seed = 7 } = {}) {
  const { w, h } = doc;
  const x = inset;
  const y = inset;
  const fw = w - inset * 2;
  const fh = h - inset * 2;
  doc.raw(`<path d="${sline(x, y, x + fw, y, seed, 0.35, 4)}${sline(x + fw, y, x + fw, y + fh, seed + 1, 0.35, 4)}${sline(x + fw, y + fh, x, y + fh, seed + 2, 0.35, 4)}${sline(x, y + fh, x, y, seed + 3, 0.35, 4)}" stroke="${INK}" stroke-width="0.9" opacity="0.72" fill="none" stroke-linecap="round"/>`);
  if (double) {
    const i = 4;
    doc.raw(`<rect x="${x + i}" y="${y + i}" width="${fw - i * 2}" height="${fh - i * 2}" fill="none" stroke="${INK}" stroke-width="0.4" opacity="0.45"/>`);
  }
  if (crosses) {
    const c = inset - 8;
    const m = `M-4 0H4M0 -4V4`;
    for (const [cx, cy] of [
      [c, c],
      [w - c, c],
      [c, h - c],
      [w - c, h - c],
    ]) {
      doc.raw(`<path d="${m}" transform="translate(${f(cx)} ${f(cy)})" stroke="${INK}" stroke-width="0.5" opacity="0.5" fill="none"/>`);
    }
  }
  return doc;
}

/** Plate header: cinnabar catalog number, italic Latin title, folio mark on the right. */
export function plateHeader(doc, { tabula, title, folio, y = 40, x0 = 34, x1 = doc.w - 34, seed = 21 }) {
  let x = x0;
  x += doc.text(tabula, x, y, { font: 'mono', size: 9.5, fill: RED, tracking: 0.22 }) + 12;
  doc.text(title, x, y, { font: 'italic', size: 15, fill: INK });
  if (folio) doc.text(folio, x1, y, { font: 'mono', size: 9, fill: SEPIA, tracking: 0.12, anchor: 'end' });
  doc.raw(`<path d="${sline(x0, y + 8, x1, y + 8, seed, 0.3, 5)}" stroke="${INK}" stroke-width="0.5" opacity="0.5" fill="none"/>`);
  return doc;
}

/** Leader line with a small open arrowhead, drawn by hand. */
export function leader(doc, x0, y0, x1, y1, seed, { color = INK_SOFT, width = 0.55, arrow = true } = {}) {
  doc.raw(`<path d="${sline(x0, y0, x1, y1, seed, 0.35, 2)}" stroke="${color}" stroke-width="${width}" opacity="0.8" fill="none" stroke-linecap="round"/>`);
  if (arrow) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    const p = (t, r) => `${f(x1 - Math.cos(a) * t + Math.cos(a + Math.PI / 2) * r)} ${f(y1 - Math.sin(a) * t + Math.sin(a + Math.PI / 2) * r)}`;
    doc.raw(`<path d="M${p(4.2, 2.4)}L${f(x1)} ${f(y1)}L${p(4.2, -2.4)}" stroke="${color}" stroke-width="${width}" opacity="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  return doc;
}

/** Cinnabar rubrication: brush note, italic gloss underneath, optional red arrow. */
export function rubric(doc, text, x, y, { rot = -3, gloss = null, size = 19, arrowTo = null, seed = 33 } = {}) {
  doc.raw(`<g transform="rotate(${rot} ${f(x)} ${f(y)})">`);
  doc.text(text, x, y, { font: 'brush', size, fill: RED });
  if (gloss) doc.text(gloss, x + 2, y + 15, { font: 'italic', size: 11, fill: SEPIA, opacity: 0.85 });
  doc.raw('</g>');
  if (arrowTo) leader(doc, x + size * text.length * 0.55, y - 4, arrowTo[0], arrowTo[1], seed, { color: RED, width: 0.9 });
  return doc;
}

/** Square seal: hand-cut cinnabar block with the characters knocked out in paper colour. */
export function seal(doc, x, y, size, chars, seed = 51) {
  const r = rng(seed);
  const j = () => (r() - 0.5) * 1.2;
  const s = size;
  const d = `M${f(x + j())} ${f(y + j())}L${f(x + s + j())} ${f(y + j())}L${f(x + s + j())} ${f(y + s + j())}L${f(x + j())} ${f(y + s + j())}Z`;
  doc.raw(`<path d="${d}" fill="${RED}" opacity="0.9"/>`);
  doc.raw(`<path d="M${f(x + 2.4)} ${f(y + 2.4)}L${f(x + s - 2.4)} ${f(y + 2.4)}L${f(x + s - 2.4)} ${f(y + s - 2.4)}L${f(x + 2.4)} ${f(y + s - 2.4)}Z" fill="none" stroke="${PAPER}" stroke-width="0.7" opacity="0.75"/>`);
  const n = chars.length;
  const cell = (s - 8) / n;
  for (let i = 0; i < n; i++) {
    doc.text(chars[i], x + 4 + cell * i + cell / 2, y + s / 2 + cell * 0.34, { font: 'brush', size: cell * 0.92, fill: PAPER, anchor: 'middle' });
  }
  return doc;
}

export { Doc };
