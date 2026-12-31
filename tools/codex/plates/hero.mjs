import { Doc } from '../type.mjs';
import { PAPER, INK, INK_SOFT, SEPIA, RED, PENCIL, f, sline, hatch, hatchSvg, handRow, curve, leader, rubric, seal, paper, frame, plateHeader } from '../ink.mjs';

/**
 * Folium I — the convolution figure. f is fixed, g slides across it, and the
 * result curve is drawn in as the overlap is swept, with the swept area hatched.
 */
export function heroPlate({ w = 846, h = 452, mobile = false } = {}) {
  const H = mobile ? 424 : h;
  const doc = new Doc(w, H);
  paper(doc);
  frame(doc, { inset: mobile ? 10 : 14 });

  const cx = w / 2;
  const base = mobile ? 350 : 362;
  const sig = mobile ? 22 : 26;
  const A = mobile ? 38 : 60;
  const Ah = mobile ? 60 : 96;
  const slide = mobile ? 104 : 300;
  const dur = 9;
  const sweep = 0.78;

  const yP = (x, c) => base - A * Math.exp(-(((x - c) / sig) ** 2));
  const yH = (x) => base - Ah * Math.exp(-(((x - cx) ** 2) / (4 * sig * sig)));
  const dP = curve(cx - 3.4 * sig, cx + 3.4 * sig, 2, (x) => yP(x, cx));
  const dH = curve(cx - 150, cx + 150, 2, yH);
  const areaD = `${dH}L${f(cx + 150)} ${base}L${f(cx - 150)} ${base}Z`;

  plateHeader(doc, {
    tabula: 'CODEX HHXPOINTI',
    title: mobile ? 'Folium I' : 'Folium I · de convolutione',
    folio: mobile ? null : 'f. 1.',
    y: mobile ? 32 : 40,
    x0: mobile ? 22 : 34,
    x1: w - (mobile ? 22 : 34),
  });

  const tx = mobile ? 30 : 56;
  const titleSize = mobile ? 62 : 76;
  const titleY = mobile ? 118 : 148;
  const titleW = doc.text('卷积', tx, titleY, { font: 'bold', size: titleSize, fill: INK });
  const sideX = tx + titleW + (mobile ? 16 : 26);
  doc.raw(`<path d="${sline(sideX - 12, titleY - 52, sideX - 12, titleY + 4, 61, 0.3, 2)}" stroke="${INK}" stroke-width="0.5" opacity="0.5" fill="none"/>`);
  doc.text('Accumulation', sideX, titleY - 26, { font: 'italic', size: mobile ? 24 : 30, fill: INK });
  doc.text('hhxpoint', sideX + 2, titleY - 2, { font: 'mono', size: mobile ? 10 : 11, fill: SEPIA, tracking: 0.14 });
  if (mobile) {
    doc.text('把想法做成能运行、能演示、', tx, titleY + 40, { font: 'serif', size: 13, fill: INK_SOFT });
    doc.text('有文档的完整项目。', tx, titleY + 60, { font: 'serif', size: 13, fill: INK_SOFT });
  } else {
    doc.text('把想法做成能运行、能演示、有文档的完整项目。', tx, titleY + 46, { font: 'serif', size: 16, fill: INK_SOFT });
  }

  // compass construction: the circle the pulse was drawn inside
  doc.raw(`<path d="M${f(cx - A)} ${base}A${f(A)} ${f(A)} 0 0 1 ${f(cx + A)} ${base}" stroke="${PENCIL}" stroke-width="0.45" stroke-dasharray="5 5" opacity="0.4" fill="none"/>`);

  // axis and ticks
  const ax0 = mobile ? 26 : 56;
  const ax1 = w - ax0;
  doc.raw(`<path d="${sline(ax0, base, ax1, base, 71, 0.35, 6)}" stroke="${INK}" stroke-width="0.7" opacity="0.8" fill="none"/>`);
  let ticks = '';
  const tickN = mobile ? 11 : 18;
  for (let i = 0; i <= tickN; i++) {
    const x = ax0 + ((ax1 - ax0) * i) / tickN;
    ticks += sline(x, base, x, base + 4.5, 100 + i, 0.2, 1);
  }
  doc.raw(`<path d="${ticks}" stroke="${INK}" stroke-width="0.5" opacity="0.6" fill="none"/>`);

  const N = 12;
  const kt = ['0', ...Array.from({ length: N }, (_, i) => ((sweep * (i + 1)) / N).toFixed(4)), '1'].join(';');
  const xs = Array.from({ length: N + 1 }, (_, i) => cx - slide + (2 * slide * i) / N);
  const cxVals = [...xs, xs[N]].map(f).join(';');
  const cyVals = [...xs, xs[N]].map((x) => f(yH(x))).join(';');

  doc.def('reveal', `<clipPath id="reveal"><rect x="0" y="0" width="${f(cx - slide)}" height="${H}"><animate attributeName="width" values="${f(cx - slide)};${f(cx + slide)};${f(cx + slide)}" keyTimes="0;${sweep};1" dur="${dur}s" repeatCount="indefinite"/></rect></clipPath>`);
  doc.def('area', `<clipPath id="area"><path d="${areaD}"/></clipPath>`);
  const areaHatch = hatch(cx - 150, base - Ah, 300, Ah, 52, 3.4, 909, 0.4, 0.42);

  doc.raw(`<g><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.06;.84;.93;1" dur="${dur}s" repeatCount="indefinite"/>`);
  doc.raw(`<path d="${dH}" stroke="${PENCIL}" stroke-width="0.8" stroke-dasharray="3 4" opacity="0.55" fill="none"/>`);
  doc.raw(`<path d="${dP}" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`);
  doc.raw(`<g clip-path="url(#reveal)"><g clip-path="url(#area)">${hatchSvg(areaHatch)}</g><path d="${dH}" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`);
  doc.raw(`<g><animateTransform attributeName="transform" type="translate" values="${-slide} 0;${slide} 0;${slide} 0" keyTimes="0;${sweep};1" dur="${dur}s" repeatCount="indefinite"/>`);
  doc.raw(`<path d="${sline(cx, base - A - 26, cx, base, 77, 0.2, 2)}" stroke="${PENCIL}" stroke-width="0.5" stroke-dasharray="2 4" opacity="0.7" fill="none"/>`);
  doc.raw(`<path d="${dP}" stroke="${INK}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`);
  doc.text('g(t-τ)', cx + 6, base - A - (mobile ? 18 : 30), { font: 'italic', size: mobile ? 11 : 12.5, fill: INK_SOFT });
  doc.raw('</g>');
  doc.raw(`<circle r="2.8" fill="${RED}"><animate attributeName="cx" values="${cxVals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="cy" values="${cyVals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.06;.84;.93;1" dur="${dur}s" repeatCount="indefinite"/></circle>`);
  doc.raw('</g>');

  // annotations with hand-drawn leaders
  const fLabelX = mobile ? 24 : cx - sig * 2.6 - 62;
  const fLabelY = mobile ? base - A - 6 : base - A * 0.5;
  doc.text('f(t)', fLabelX, fLabelY, { font: 'italic', size: mobile ? 11 : 12.5, fill: INK });
  leader(doc, fLabelX + 22, fLabelY - 4, cx - sig * 1.5, base - A * 0.4, 81);
  const hLabelX = cx + sig * 2.4 + (mobile ? 26 : 46);
  doc.text('(f * g)(t)', hLabelX, base - Ah * 0.9, { font: 'italic', size: mobile ? 11 : 12.5, fill: INK });
  leader(doc, hLabelX - 6, base - Ah * 0.9 - 4, cx + sig * 1.7, base - Ah * 0.5, 82);

  if (!mobile) {
    rubric(doc, '积少成多', 108, 232, { rot: -3, gloss: 'paulatim, paulatim', size: 22, arrowTo: [cx - 62, base - Ah * 0.72], seed: 91 });
    seal(doc, w - 72, h - 66, 32, '卷积', 55);
    doc.text('sig. H. H. Xuan', w - 82, h - 46, { font: 'italic', size: 12, fill: SEPIA, anchor: 'end' });
    doc.raw(`<path d="${handRow(w - 246, 150, 128, 43, 0.85)}${handRow(w - 246, 168, 104, 44, 0.85)}" stroke="${INK_SOFT}" stroke-width="0.6" opacity="0.65" fill="none"/>`);
    doc.text('Fig. 1', 56, base + 26, { font: 'mono', size: 9.5, fill: RED, tracking: 0.2 });
  } else {
    doc.text('积少成多', 26, 218, { font: 'brush', size: 19, fill: RED, rotate: -3 });
    doc.text('Fig. 1', 26, base + 24, { font: 'mono', size: 9, fill: RED, tracking: 0.2 });
    seal(doc, w - 46, H - 46, 24, '卷积', 55);
  }

  return doc.svg({ title: '卷积 · Accumulation — hhxpoint' });
}
