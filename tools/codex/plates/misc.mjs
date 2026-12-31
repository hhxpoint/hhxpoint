import { Doc } from '../type.mjs';
import { PAPER, PAPER_HI, PAPER_2, INK, INK_SOFT, SEPIA, RED, PENCIL, f, rng, sline, hatch, hatchSvg, stipple, handRow, scircle, smooth, polyline, leader, rubric, seal, paper, frame, plateHeader } from '../ink.mjs';

/** Section header: catalog number, Chinese title, Latin gloss, folio mark, ruled below. */
export function sectionPlate({ tabula, title, latin, folio, w = 846, mobile = false }) {
  const h = mobile ? 84 : 66;
  const doc = new Doc(w, h);
  paper(doc, { vignette: false });
  const x0 = mobile ? 20 : 34;
  const x1 = w - x0;
  if (mobile) {
    doc.text(tabula, x0, 26, { font: 'mono', size: 9, fill: RED, tracking: 0.22 });
    doc.text(folio, x1, 26, { font: 'mono', size: 9, fill: SEPIA, tracking: 0.12, anchor: 'end' });
    doc.text(title, x0, 54, { font: 'bold', size: 22, fill: INK });
    doc.text(latin, x1, 54, { font: 'italic', size: 12, fill: SEPIA, anchor: 'end' });
    doc.raw(`<path d="${sline(x0, 68, x1, 68, 601, 0.3, 5)}" stroke="${INK}" stroke-width="0.5" opacity="0.5" fill="none"/>`);
  } else {
    let x = x0;
    x += doc.text(tabula, x, 34, { font: 'mono', size: 9.5, fill: RED, tracking: 0.22 }) + 14;
    x += doc.text(title, x, 35, { font: 'bold', size: 22, fill: INK }) + 14;
    doc.text(latin, x, 35, { font: 'italic', size: 14, fill: SEPIA });
    doc.text(folio, x1, 34, { font: 'mono', size: 9, fill: SEPIA, tracking: 0.12, anchor: 'end' });
    doc.raw(`<path d="${sline(x0, 50, x1, 50, 601, 0.3, 6)}" stroke="${INK}" stroke-width="0.5" opacity="0.5" fill="none"/>`);
    doc.raw(`<path d="M${x0} 46v8M${x0 + 3} 46v8" stroke="${RED}" stroke-width="1.5" opacity="0.72" fill="none"/>`);
  }
  return doc.svg({ title: `${tabula} · ${title}` });
}

/** Category divider inside the index: a rubricated mark, the group name, its Latin gloss. */
export function groupPlate({ name, latin, w = 846, mobile = false }) {
  const h = mobile ? 46 : 42;
  const doc = new Doc(w, h);
  paper(doc, { vignette: false });
  const x0 = mobile ? 20 : 34;
  const x1 = w - x0;
  doc.text('§', x0, 27, { font: 'italic', size: 15, fill: RED });
  const nameW = doc.text(name, x0 + 18, 27, { font: 'bold', size: mobile ? 14 : 15, fill: INK });
  if (mobile) {
    doc.text(latin, x1, 27, { font: 'italic', size: 11, fill: SEPIA, anchor: 'end' });
  } else {
    doc.text(latin, x0 + 18 + nameW + 12, 27, { font: 'italic', size: 12.5, fill: SEPIA });
    doc.raw(`<path d="${sline(x0 + 18 + nameW + 12 + doc.width(latin, 'italic', 12.5) + 14, 23, x1, 23, 621, 0.3, 4)}" stroke="${INK_SOFT}" stroke-width="0.4" opacity="0.4" stroke-dasharray="2 4" fill="none"/>`);
  }
  return doc.svg({ title: name });
}

/** One index row: a specimen line with the repo name and its stack, clickable as a whole. */
export function rowPlate({ name, tech, w = 846, mobile = false }) {
  const h = mobile ? 48 : 38;
  const doc = new Doc(w, h);
  paper(doc, { vignette: false });
  const x0 = mobile ? 20 : 34;
  const x1 = w - x0;
  doc.raw(`<path d="${scircle(x0 + 4, mobile ? 20 : 19, 2.2, 2.2, 611)}" stroke="${INK}" stroke-width="0.7" fill="none"/>`);
  doc.text(name, x0 + 16, mobile ? 25 : 24, { font: 'italic', size: mobile ? 15 : 16, fill: INK });
  doc.text(tech, x1, mobile ? 25 : 23, { font: 'mono', size: mobile ? 9.5 : 9.5, fill: SEPIA, anchor: 'end' });
  doc.raw(`<path d="${sline(x0, h - 8, x1, h - 8, 612, 0.3, mobile ? 5 : 6)}" stroke="${INK}" stroke-width="0.4" opacity="0.4" fill="none"/>`);
  return doc.svg({ title: `${name} — ${tech}` });
}

/** Compass figure: two legs, hinge screw, pencil lead, and the arc it is drawing. */
function compassFigure(doc, x, y, s) {
  const hx = x + 60 * s;
  const hy = y + 20 * s;
  const legs = [
    [x + 26 * s, y + 104 * s, 4.6 * s, 1.6 * s, 631],
    [x + 94 * s, y + 104 * s, 4.6 * s, 2.4 * s, 632],
  ];
  doc.raw(`<path d="M${f(x + 26 * s)} ${f(y + 104 * s)}A${f(70 * s)} ${f(70 * s)} 0 0 0 ${f(x + 94 * s)} ${f(y + 104 * s)}" stroke="${PENCIL}" stroke-width="0.5" stroke-dasharray="4 4" opacity="0.6" fill="none"/>`);
  for (const [lx, ly, w0, w1, seed] of legs) {
    const dx = lx - hx;
    const dy = ly - hy;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const d = `M${f(hx + nx * w0)} ${f(hy + ny * w0)}L${f(lx + nx * w1)} ${f(ly + ny * w1)}L${f(lx - nx * w1)} ${f(ly - ny * w1)}L${f(hx - nx * w0)} ${f(hy - ny * w0)}Z`;
    doc.raw(`<path d="${d}" fill="${PAPER_HI}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`);
    doc.def(`leg${seed}`, `<clipPath id="leg${seed}"><path d="${d}"/></clipPath>`);
    doc.raw(`<g clip-path="url(#leg${seed})">${hatchSvg(hatch(Math.min(hx, lx) - 4, Math.min(hy, ly), Math.abs(dx) + 8, Math.abs(dy), 62, 2.2, seed, 0.4, 0.45))}</g>`);
  }
  doc.raw(`<path d="${scircle(hx, hy, 5.2 * s, 5.2 * s, 633)}" fill="${PAPER_HI}" stroke="${INK}" stroke-width="0.9"/>`);
  doc.raw(`<path d="${sline(hx - 2.6 * s, hy, hx + 2.6 * s, hy, 634, 0.2, 1)}" stroke="${INK}" stroke-width="0.7" fill="none"/>`);
  doc.raw(`<path d="M${f(x + 94 * s)} ${f(y + 104 * s)}l${f(-1.6 * s)} ${f(7 * s)}l${f(3.2 * s)} 0z" fill="${INK}"/>`);
  doc.raw(`<path d="${stipple(x + 60 * s, y + 96 * s, 26 * s, 26, 635, 0.3, 0.6)}" fill="${INK}" opacity="0.3"/>`);
}

/** SCHEDA AUCTORIS — the about card: compass figure, statement, rubric, signature. */
export function dossierPlate({ lines, motto, gloss, w = 846, mobile = false }) {
  const h = mobile ? 306 : 252;
  const doc = new Doc(w, h);
  paper(doc);
  frame(doc, { inset: mobile ? 10 : 14, crosses: !mobile });
  plateHeader(doc, {
    tabula: 'SCHEDA AUCTORIS',
    title: 'de auctore',
    folio: mobile ? null : 'f. 2.',
    y: mobile ? 32 : 40,
    x0: mobile ? 22 : 34,
    x1: w - (mobile ? 22 : 34),
  });

  if (mobile) {
    compassFigure(doc, w / 2 - 60, 46, 1);
    lines.forEach((ln, i) => doc.text(ln, 24, 190 + i * 20, { font: 'serif', size: 12.5, fill: INK }));
    doc.text(motto, w - 24, 264, { font: 'brush', size: 18, fill: RED, anchor: 'end', rotate: -3 });
    seal(doc, 24, 256, 26, '卷积', 71);
  } else {
    compassFigure(doc, 50, 66, 1.15);
    doc.text('Fig. 2', 104, 212, { font: 'mono', size: 9, fill: RED, tracking: 0.2 });
    const tx = 226;
    lines.forEach((ln, i) => doc.text(ln, tx, 94 + i * 24, { font: 'serif', size: 14.5, fill: INK }));
    doc.raw(`<path d="${sline(tx, 186, w - 60, 186, 641, 0.3, 6)}" stroke="${INK}" stroke-width="0.4" opacity="0.45" fill="none"/>`);
    rubric(doc, motto, tx, 214, { rot: -2, gloss, size: 20, seed: 642 });
    seal(doc, w - 68, 196, 30, '卷积', 71);
    doc.raw(`<path d="${handRow(w - 214, 100, 96, 643, 0.85)}" stroke="${INK_SOFT}" stroke-width="0.6" opacity="0.6" fill="none"/>`);
  }
  return doc.svg({ title: 'SCHEDA AUCTORIS — 关于作者' });
}

/** TABULA V — the instrument list: ruled rows, category label with Latin gloss, tools. */
export function stackPlate({ rows, w = 846, mobile = false }) {
  const rowH = mobile ? 52 : 40;
  const padY = mobile ? 56 : 66;
  const h = padY + rows.length * rowH + 22;
  const doc = new Doc(w, h);
  paper(doc);
  frame(doc, { inset: mobile ? 10 : 14, crosses: !mobile });
  plateHeader(doc, {
    tabula: 'TABULA IV',
    title: 'instrumenta',
    folio: mobile ? null : 'f. 6.',
    y: mobile ? 32 : 40,
    x0: mobile ? 22 : 34,
    x1: w - (mobile ? 22 : 34),
  });
  const x0 = mobile ? 24 : 46;
  const x1 = w - x0;
  rows.forEach((row, i) => {
    const y = padY + i * rowH + (mobile ? 14 : 16);
    doc.raw(`<path d="${sline(x0, y + (mobile ? 22 : 16), x1, y + (mobile ? 22 : 16), 650 + i, 0.3, 6)}" stroke="${INK}" stroke-width="0.4" opacity="0.38" fill="none"/>`);
    doc.text(row.label, x0, y, { font: 'bold', size: mobile ? 13 : 13.5, fill: INK });
    doc.text(row.latin, x0, y + (mobile ? 16 : 15), { font: 'italic', size: 10.5, fill: SEPIA });
    const ix = x0 + (mobile ? 0 : 148);
    if (mobile) {
      doc.text(row.items.join(' · '), x0, y + 34, { font: 'serif', size: 11.5, fill: INK_SOFT });
    } else {
      doc.text(row.items.join(' · '), ix, y, { font: 'serif', size: 13, fill: INK_SOFT });
    }
  });
  return doc.svg({ title: 'TABULA V — 技术栈' });
}

/** Colophon: fleuron, imprint, signature, seal. */
export function colophonPlate({ w = 846, mobile = false } = {}) {
  const h = mobile ? 132 : 122;
  const doc = new Doc(w, h);
  paper(doc, { vignette: false });
  const cx = w / 2;
  const y0 = mobile ? 26 : 28;
  doc.raw(`<path d="M${f(cx - 52)} ${f(y0)}Q${f(cx - 26)} ${f(y0 - 8)} ${f(cx - 6)} ${f(y0)}Q${f(cx + 26)} ${f(y0 + 8)} ${f(cx + 52)} ${f(y0)}" stroke="${INK}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`);
  doc.raw(`<path d="M${f(cx - 3.5)} ${f(y0 - 3.5)}L${f(cx)} ${f(y0)}L${f(cx - 3.5)} ${f(y0 + 3.5)}L${f(cx - 7)} ${f(y0)}Z" fill="${RED}"/>`);
  doc.text('COLOPHON', cx, y0 + 26, { font: 'mono', size: 9.5, fill: INK, tracking: 0.3, anchor: 'middle' });
  doc.text('本页图版均由代码绘制 · 墨线与排线为确定性生成', cx, y0 + 46, { font: 'serif', size: mobile ? 11 : 12, fill: INK_SOFT, anchor: 'middle' });
  doc.text('Keep building. Keep shipping.', cx, y0 + (mobile ? 64 : 66), { font: 'italic', size: 13, fill: SEPIA, anchor: 'middle' });
  if (!mobile) {
    doc.text('del. H. H. Xuan', w - 76, y0 + 78, { font: 'italic', size: 12, fill: SEPIA, anchor: 'end' });
    seal(doc, w - 66, y0 + 58, 28, '卷积', 81);
  }
  return doc.svg({ title: 'Colophon' });
}
