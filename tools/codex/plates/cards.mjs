import { Doc } from '../type.mjs';
import { PAPER, PAPER_HI, PAPER_2, INK, INK_SOFT, SEPIA, RED, PENCIL, f, rng, sline, hatch, hatchSvg, stipple, handRow, scircle, smooth, curve, polyline, leader, paper, frame } from '../ink.mjs';

const CW = 414;
const CH = 252;
const FX = 18;
const FY = 30;
const FW = CW - FX * 2;
const FH = 122;

/* ---------- figures: each is a small plate with its own physical logic ---------- */

function figDusk(doc) {
  const hz = FY + FH * 0.7;
  doc.def('dusk-sky', `<clipPath id="dusk-sky"><rect x="${FX}" y="${FY}" width="${FW}" height="${f(hz - FY)}"/></clipPath>`);
  // graded sky: dense horizontal hatching at the zenith, thinning toward the horizon
  const bands = [
    [FY, FH * 0.2, 6, 2.2, 0.3],
    [FY + FH * 0.2, FH * 0.18, 9, 2.8, 0.26],
    [FY + FH * 0.38, FH * 0.16, 12, 3.6, 0.22],
    [FY + FH * 0.54, FH * 0.16, 15, 4.8, 0.18],
  ];
  doc.raw(`<g clip-path="url(#dusk-sky)">`);
  bands.forEach(([by, bh, ang, sp, op], i) => {
    doc.raw(hatchSvg(hatch(FX, by, FW, bh, ang, sp, 300 + i, 0.38, op)));
  });
  doc.raw('</g>');
  const sx = FX + FW * 0.68;
  doc.raw(`<circle cx="${f(sx)}" cy="${f(hz - 8)}" r="26" fill="${PAPER}"/>`);
  doc.raw(`<path d="${scircle(sx, hz - 8, 13, 13, 311)}" stroke="${INK}" stroke-width="1.1" fill="${PAPER_HI}"/>`);
  doc.raw(`<path d="${stipple(sx, hz - 8, 34, 60, 312, 0.3, 0.6)}" fill="${INK}" opacity="0.4"><animate attributeName="opacity" values=".25;.5;.25" dur="7s" repeatCount="indefinite"/></path>`);
  // hills and road
  const hill = smooth([
    [FX, hz + 4],
    [FX + FW * 0.2, hz - 3],
    [FX + FW * 0.42, hz + 2],
    [FX + FW * 0.62, hz - 4],
    [FX + FW * 0.82, hz + 1],
    [FX + FW, hz - 2],
  ]);
  doc.raw(`<path d="${hill}" stroke="${INK}" stroke-width="1" fill="none"/>`);
  doc.raw(`<path d="M${f(FX)} ${f(hz + 4)}L${f(FX + FW)} ${f(hz - 2)}L${f(FX + FW)} ${f(FY + FH)}L${f(FX)} ${f(FY + FH)}Z" fill="${PAPER}"/>`);
  doc.raw(hatchSvg(hatch(FX, hz, FW, FH * 0.3, -14, 3.2, 313, 0.4, 0.3)));
  const vx = FX + FW * 0.46;
  doc.raw(`<path d="${sline(vx - 3, hz + 1, vx - 62, FY + FH, 314, 0.4, 2)}${sline(vx + 3, hz + 1, vx + 44, FY + FH, 315, 0.4, 2)}" stroke="${INK}" stroke-width="1" fill="none"/>`);
  doc.raw(`<path d="${sline(vx, hz + 3, vx - 8, FY + FH, 316, 0.2, 2)}" stroke="${INK_SOFT}" stroke-width="0.6" stroke-dasharray="3 5" fill="none"/>`);
  const lamps = [
    [vx - 26, FY + FH - 26, 2.4, 0],
    [vx - 14, FY + FH - 42, 1.9, 1.3],
    [vx - 6, FY + FH - 54, 1.5, 2.6],
  ];
  for (const [lx, ly, r, b] of lamps) {
    doc.raw(`<path d="${sline(lx, ly, lx, FY + FH, 320, 0.2, 1)}" stroke="${INK}" stroke-width="0.9" fill="none"/>`);
    doc.raw(`<g><animate attributeName="opacity" values=".35;1;.35" dur="3.9s" begin="${b}s" repeatCount="indefinite"/><circle cx="${f(lx)}" cy="${f(ly)}" r="${r * 2.6}" fill="none" stroke="${INK_SOFT}" stroke-width="0.4" stroke-dasharray="1 2"/><circle cx="${f(lx)}" cy="${f(ly)}" r="${r}" fill="${RED}"/></g>`);
  }
  doc.raw(`<g><animateTransform attributeName="transform" type="translate" from="${f(FX + FW + 10)} ${f(FY + 20)}" to="${f(FX - 40)} ${f(FY + 12)}" dur="26s" repeatCount="indefinite"/><path d="M0 0q4-4 8 0q4-4 8 0" stroke="${INK}" stroke-width="0.9" fill="none" stroke-linecap="round"/><path d="M18 7q3-3 6 0q3-3 6 0" stroke="${INK}" stroke-width="0.8" fill="none" stroke-linecap="round"/></g>`);
}

function figGather(doc) {
  const c = FX + FW / 2;
  const sheets = [
    [-9, -4, 0.9],
    [4, 2, 1],
    [0, 0, 1.1],
  ];
  sheets.forEach(([dx, dy, w], i) => {
    const x = c - 78 + dx;
    const y = FY + 14 + dy;
    doc.raw(`<g transform="rotate(${i === 0 ? -7 : i === 1 ? 4 : 0} ${f(c)} ${f(FY + 60)})"><rect x="${f(x)}" y="${f(y)}" width="156" height="94" rx="2" fill="${PAPER_HI}" stroke="${INK}" stroke-width="${w}"/>`);
    if (i === 2) {
      for (let k = 0; k < 6; k++) {
        const ly = y + 18 + k * 12;
        const lw = [118, 92, 106, 80, 96, 64][k];
        doc.raw(`<path d="${sline(x + 16, ly, x + 16 + lw, ly, 330 + k, 0.35, 2)}" stroke="${INK_SOFT}" stroke-width="0.7" opacity="0.75" fill="none"/>`);
      }
      doc.def('hl', `<clipPath id="hl"><rect x="${f(x + 14)}" y="${f(y + 39)}" width="0" height="9"><animate attributeName="width" values="0;108;108;0" keyTimes="0;.42;.82;1" dur="5.5s" repeatCount="indefinite"/></rect></clipPath>`);
      doc.raw(`<g clip-path="url(#hl)">${hatchSvg(hatch(x + 14, y + 39, 112, 9, 18, 1.9, 345, 0.55, 0.8), RED)}</g>`);
      doc.raw(`<path d="M${f(x + 138)} ${f(y)}v20l-5-6l-5 6z" fill="${INK}"/>`);
    }
    doc.raw('</g>');
  });
  // magnifier: brass ring, hatched lens, highlight last
  const mx = FX + FW * 0.8;
  const my = FY + FH * 0.56;
  doc.raw(`<path d="${sline(mx + 22, my + 22, mx + 52, my + 50, 341, 0.3, 2)}" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none"/>`);
  doc.raw(`<path d="${sline(mx + 22, my + 22, mx + 52, my + 50, 341, 0.3, 2)}" stroke="${PAPER_HI}" stroke-width="1.2" stroke-linecap="round" fill="none"/>`);
  doc.def('lens', `<clipPath id="lens"><path d="${scircle(mx, my, 26, 26, 342)}"/></clipPath>`);
  doc.raw(`<path d="${scircle(mx, my, 26, 26, 342)}" fill="${PAPER_HI}" stroke="${INK}" stroke-width="1.6"/>`);
  doc.raw(`<g clip-path="url(#lens)">${hatchSvg(hatch(mx - 26, my - 26, 52, 52, 38, 3.1, 343, 0.4, 0.42))}</g>`);
  doc.raw(`<path d="${scircle(mx, my, 22, 22, 344)}" stroke="${INK}" stroke-width="0.5" fill="none" opacity="0.6"/>`);
  doc.raw(`<path d="M${f(mx - 16)} ${f(my - 12)}Q${f(mx - 10)} ${f(my - 20)} ${f(mx - 2)} ${f(my - 21)}" stroke="${PAPER_HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
}

function figPixelsound(doc) {
  const c = FX + FW / 2;
  const baseY = FY + FH * 0.6;
  doc.raw(`<path d="${sline(FX + 8, baseY, FX + FW - 8, baseY, 350, 0.35, 5)}" stroke="${INK}" stroke-width="0.8" fill="none"/>`);
  const bars = 30;
  for (let i = 0; i < bars; i++) {
    const x = FX + 22 + (i * (FW - 44)) / (bars - 1);
    const env = 0.5 + 0.5 * Math.sin(i * 0.9) * Math.cos(i * 0.37);
    const mid = 0.55 + 0.45 * Math.sin((Math.PI * i) / (bars - 1));
    const hgt = 10 + 62 * env * mid;
    const d = (1.5 + ((i * 7) % 9) * 0.14).toFixed(2);
    const b = ((i * 5) % 11) * 0.09;
    doc.raw(`<g transform="translate(0 ${f(baseY)})"><path d="${sline(x, 0, x, -hgt, 360 + i, 0.3, 2)}${sline(x, 0, x, hgt * 0.42, 380 + i, 0.3, 2)}" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" fill="none"><animateTransform attributeName="transform" type="scale" values="1 1;1 .45;1 1" dur="${d}s" begin="${b.toFixed(2)}s" repeatCount="indefinite"/></path></g>`);
  }
  doc.raw(`<g><animateTransform attributeName="transform" type="translate" from="0 0" to="${f(FW - 60)} 0" dur="8s" repeatCount="indefinite"/><path d="${sline(FX + 30, FY + 6, FX + 30, FY + FH - 4, 391, 0.2, 2)}" stroke="${RED}" stroke-width="0.8" fill="none"/><path d="M${f(FX + 26)} ${f(FY + 6)}h8l-4 6z" fill="${RED}"/></g>`);
  // crop frame with corner marks
  const x0 = FX + 12;
  const y0 = FY + 10;
  const x1 = FX + FW - 12;
  const y1 = FY + FH - 12;
  const m = 12;
  doc.raw(`<path d="M${f(x0)} ${f(y0 + m)}V${f(y0)}H${f(x0 + m)}M${f(x1 - m)} ${f(y0)}H${f(x1)}V${f(y0 + m)}M${f(x1)} ${f(y1 - m)}V${f(y1)}H${f(x1 - m)}M${f(x0 + m)} ${f(y1)}H${f(x0)}V${f(y1 - m)}" stroke="${INK_SOFT}" stroke-width="0.8" fill="none"/>`);
}

function figJepa(doc) {
  const r = rng(42);
  const x0 = FX + 26;
  const y0 = FY + FH - 16;
  const x1 = FX + FW - 26;
  const y1 = FY + 14;
  doc.raw(`<path d="${sline(FX + 14, y0 + 6, FX + FW - 14, y0 + 6, 401, 0.3, 4)}${sline(FX + 14, y0 + 6, FX + 14, FY + 6, 402, 0.3, 3)}" stroke="${INK}" stroke-width="0.8" fill="none"/>`);
  doc.raw(`<path d="${sline(x0, y0, x1, y1, 403, 0.4, 4)}" stroke="${INK}" stroke-width="1" stroke-dasharray="4 4" fill="none"/>`);
  let cloud = '';
  for (let i = 0; i < 46; i++) {
    const px = FX + 16 + r() * (FW - 32);
    const py = FY + 8 + r() * (FH - 26);
    const pr = 0.45 + r() * 0.5;
    cloud += `M${f(px - pr)} ${f(py)}a${f(pr)} ${f(pr)} 0 1 0 ${f(pr * 2)} 0a${f(pr)} ${f(pr)} 0 1 0 ${f(-pr * 2)} 0`;
  }
  doc.raw(`<path d="${cloud}" fill="${INK}" opacity="0.26"/>`);
  for (let i = 0; i < 26; i++) {
    const sx = FX + 20 + r() * (FW - 40);
    const sy = FY + 10 + r() * (FH - 30);
    const t = 0.06 + r() * 0.88;
    const off = (r() - 0.5) * 16;
    const tx = x0 + (x1 - x0) * t - off * 0.28;
    const ty = y0 + (y1 - y0) * t + off * 0.96;
    const begin = (i * 0.3).toFixed(2);
    doc.raw(`<circle r="${i % 4 === 0 ? 2.4 : 1.8}" fill="${i % 5 === 0 ? RED : INK}"><animate attributeName="cx" values="${f(sx)};${f(tx)};${f(tx)}" keyTimes="0;.5;1" dur="7.5s" begin="${begin}s" repeatCount="indefinite"/><animate attributeName="cy" values="${f(sy)};${f(ty)};${f(ty)}" keyTimes="0;.5;1" dur="7.5s" begin="${begin}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.06;.9;1" dur="7.5s" begin="${begin}s" repeatCount="indefinite"/></circle>`);
  }
  doc.text('collapse', x1 - 4, y1 - 2, { font: 'italic', size: 10.5, fill: SEPIA, anchor: 'end' });
}

function figRadar(doc) {
  const cx = FX + FW / 2;
  const cy = FY + FH / 2;
  doc.raw(`<path d="${sline(cx - 56, cy, cx + 56, cy, 411, 0.25, 3)}${sline(cx, cy - 56, cx, cy + 56, 412, 0.25, 3)}" stroke="${INK_SOFT}" stroke-width="0.6" fill="none"/>`);
  [18, 36, 54].forEach((rr, i) => doc.raw(`<path d="${scircle(cx, cy, rr, rr, 413 + i)}" stroke="${INK}" stroke-width="${i === 2 ? 1 : 0.7}" fill="none"/>`));
  let dial = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r0 = 54;
    const r1 = i % 6 === 0 ? 60 : 57;
    dial += `M${f(cx + Math.cos(a) * r0)} ${f(cy + Math.sin(a) * r0)}L${f(cx + Math.cos(a) * r1)} ${f(cy + Math.sin(a) * r1)}`;
  }
  doc.raw(`<path d="${dial}" stroke="${INK}" stroke-width="0.6" opacity="0.7" fill="none"/>`);
  doc.raw(`<g transform="translate(${f(cx)} ${f(cy)})"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="6s" repeatCount="indefinite"/><path d="M0 0L54 0A54 54 0 0 0 46.8-27Z" fill="${PAPER_2}" stroke="${INK}" stroke-width="0.6"/><path d="M0 0H54" stroke="${RED}" stroke-width="1.1"/></g></g>`);
  const blips = [
    [24, 30, 0.1],
    [96, 44, 0.3],
    [168, 26, 0.52],
    [232, 48, 0.7],
    [310, 36, 0.9],
  ];
  for (const [deg, rr, ph] of blips) {
    const x = cx + rr * Math.cos((deg * Math.PI) / 180);
    const y = cy + rr * Math.sin((deg * Math.PI) / 180);
    doc.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="2.2" fill="${INK}"><animate attributeName="opacity" values=".3;1;.3" dur="6s" begin="${f(ph * 6)}s" repeatCount="indefinite"/></circle>`);
  }
  doc.raw(`<circle cx="${f(cx)}" cy="${f(cy)}" r="2.6" fill="${RED}"/>`);
}

function figAgent3d(doc) {
  const PHI = (1 + Math.sqrt(5)) / 2;
  const raw = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) raw.push([0, a, b * PHI], [a, b * PHI, 0], [a * PHI, 0, b]);
  const V = raw.map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  });
  const edges = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) < 1.1) edges.push([i, j]);
  const cx = FX + FW / 2;
  const cy = FY + FH * 0.48;
  const R = 44;
  const tilt = 0.42;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const proj = ([x, y, z], ang) => {
    const cs = Math.cos(ang);
    const sn = Math.sin(ang);
    const X = x * cs + z * sn;
    const Z = -x * sn + z * cs;
    const Y = y * ct - Z * st;
    const Z2 = y * st + Z * ct;
    const k = 3.2 / (3.2 + Z2);
    return [cx + X * R * k, cy + Y * R * k, Z2];
  };
  const K = 12;
  const frames = Array.from({ length: K + 1 }, (_, i) => (i * 2 * Math.PI) / K);
  const dVals = frames
    .map((ang) => edges.map(([i, j]) => {
      const a = proj(V[i], ang);
      const b = proj(V[j], ang);
      return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
    }).join(''))
    .join(';');
  doc.def('shadow', `<clipPath id="shadow"><path d="${scircle(cx, cy + 54, 46, 8, 421)}"/></clipPath>`);
  doc.raw(`<g clip-path="url(#shadow)">${hatchSvg(hatch(cx - 46, cy + 46, 92, 16, -8, 2.2, 422, 0.4, 0.36))}</g>`);
  doc.raw(`<path d="${scircle(cx, cy, R + 6, R + 6, 423)}" stroke="${PENCIL}" stroke-width="0.45" stroke-dasharray="4 4" fill="none" opacity="0.5"/>`);
  doc.raw(`<path d="${sline(cx - 62, cy, cx + 62, cy, 424, 0.2, 3)}${sline(cx, cy - 60, cx, cy + 60, 425, 0.2, 3)}" stroke="${PENCIL}" stroke-width="0.45" stroke-dasharray="3 4" fill="none" opacity="0.5"/>`);
  doc.raw(`<path stroke="${INK}" stroke-width="1.05" stroke-linejoin="round" fill="none"><animate attributeName="d" values="${dVals}" dur="18s" repeatCount="indefinite"/></path>`);
  for (const v of V) {
    const pts = frames.map((ang) => proj(v, ang));
    doc.raw(`<circle r="1.6" fill="${INK}"><animate attributeName="cx" values="${pts.map((p) => f(p[0])).join(';')}" dur="18s" repeatCount="indefinite"/><animate attributeName="cy" values="${pts.map((p) => f(p[1])).join(';')}" dur="18s" repeatCount="indefinite"/><animate attributeName="opacity" values="${pts.map((p) => f(0.3 + 0.7 * (1 - (p[2] + 1) / 2))).join(';')}" dur="18s" repeatCount="indefinite"/></circle>`);
  }
  doc.text('icosaedrum', cx + 66, cy - 44, { font: 'italic', size: 10.5, fill: SEPIA });
}

const FIGURES = { dusk: figDusk, gather: figGather, pixelsound: figPixelsound, jepa: figJepa, radar: figRadar, agent3d: figAgent3d };

/** A punched specimen card: figure on top, caption below. */
export function cardPlate(p, { index, mobile = false } = {}) {
  const doc = new Doc(CW, CH);
  paper(doc);
  frame(doc, { inset: 8, double: true, crosses: false, seed: 500 + index });

  doc.text(`No. ${String(index).padStart(2, '0')}`, 20, 22, { font: 'mono', size: 8.5, fill: RED, tracking: 0.2 });
  doc.raw(`<circle cx="${CW / 2}" cy="17" r="2.6" fill="none" stroke="${INK_SOFT}" stroke-width="0.6"/><circle cx="${CW / 2}" cy="17" r="1.5" fill="${PAPER_2}"/>`);

  FIGURES[p.id](doc);
  doc.raw(`<path d="${sline(FX, FY + FH + 6, FX + FW, FY + FH + 6, 520 + index, 0.3, 5)}" stroke="${INK}" stroke-width="0.5" opacity="0.55" fill="none"/>`);

  if (mobile) {
    doc.text(p.title, 20, 190, { font: 'bold', size: 23, fill: INK });
    doc.text(p.chips.join(' · '), 20, 226, { font: 'mono', size: 12, fill: SEPIA });
  } else {
    doc.text(p.title, 20, 184, { font: 'bold', size: 16.5, fill: INK });
    doc.text(p.line, 20, 203, { font: 'serif', size: 11.5, fill: INK_SOFT });
    doc.text(p.chips.join(' · '), 20, 226, { font: 'mono', size: 9, fill: SEPIA });
    doc.text('→', CW - 20, 226, { font: 'roman', size: 12, fill: INK_SOFT, anchor: 'end' });
  }
  return doc.svg({ title: `${p.title} — ${p.line}` });
}
