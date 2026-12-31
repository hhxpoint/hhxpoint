import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as C from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');
const RAW = 'https://raw.githubusercontent.com/hhxpoint/hhxpoint/main/assets';

const SANS = `-apple-system, 'Segoe UI Variable Display', 'Segoe UI', system-ui, 'PingFang SC', 'HarmonyOS Sans SC', 'Microsoft YaHei UI', 'Microsoft YaHei', 'Noto Sans SC', sans-serif`;
const MONO = `ui-monospace, 'Cascadia Mono', 'SF Mono', Menlo, Consolas, 'Noto Sans Mono', monospace`;
const ICON_ACCENT = '#F2994A';

const T = {
  dark: {
    bg: '#080A0F',
    panel: '#0D1119',
    panelHi: '#121826',
    hair: '#242B3A',
    hairSoft: '#1B2130',
    hi: '#F2F5F9',
    mid: '#A9B2C3',
    low: '#6B7589',
    amber: '#FFB86B',
    coral: '#FF8A6B',
    rose: '#F0578C',
    violet: '#8B6CFF',
    indigo: '#4F74FF',
    dot: '#FFFFFF',
    dotOp: 0.055,
    chipFill: '#FFFFFF',
    chipFillOp: 0.035,
  },
  light: {
    bg: '#F5F3EF',
    panel: '#FFFFFF',
    panelHi: '#FBFAF8',
    hair: '#E1DED8',
    hairSoft: '#ECEAE5',
    hi: '#12151C',
    mid: '#4A5364',
    low: '#878F9F',
    amber: '#DC8428',
    coral: '#DC523C',
    rose: '#CC3769',
    violet: '#6745DC',
    indigo: '#2D51DD',
    dot: '#0B0F18',
    dotOp: 0.07,
    chipFill: '#0B0F18',
    chipFillOp: 0.03,
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const n = (v) => Math.round(v * 10) / 10;
const n4 = (v) => (Math.round(v * 1e4) / 1e4).toString();
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none">${body}</svg>`;
const duskStops = (th) =>
  `<stop offset="0" stop-color="${th.amber}"/><stop offset=".3" stop-color="${th.coral}"/><stop offset=".58" stop-color="${th.rose}"/><stop offset=".82" stop-color="${th.violet}"/><stop offset="1" stop-color="${th.indigo}"/>`;
const duskGrad = (th, id = 'dusk', vertical = false) =>
  vertical
    ? `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${duskStops(th)}</linearGradient>`
    : `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${duskStops(th)}</linearGradient>`;

/* ---------- text metrics (measured in headless Chrome, falls back to an estimate) ---------- */

let metrics = {};
let specs = [];
const estimate = (text, size, mono) =>
  [...text].reduce((a, ch) => a + (ch.codePointAt(0) > 0x2e80 ? size : mono ? size * 0.6 : size * 0.55), 0);

function tw(text, { family = SANS, size = 14, weight = 400, spacing = 0 } = {}) {
  const key = `${family}|${size}|${weight}|${spacing}|${text}`;
  specs.push({ key, text, family, size, weight, spacing });
  return metrics[key] ?? estimate(text, size, family === MONO) + spacing * [...text].length;
}

async function measure() {
  const items = [...new Map(specs.map((s) => [s.key, s])).values()];
  if (!items.length) return false;
  const { launch } = await import('./lib/cdp.mjs');
  const b = await launch({ port: 9411, width: 1000, height: 600, scale: 1 });
  try {
    const nodes = items
      .map(
        (s, i) =>
          `<text id="t${i}" x="10" y="${30 + i * 24}" font-family="${s.family}" font-size="${s.size}" font-weight="${s.weight}" letter-spacing="${s.spacing}">${esc(s.text)}</text>`,
      )
      .join('');
    await b.goto(
      'data:text/html;charset=utf-8,' +
        encodeURIComponent(
          `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${items.length * 24 + 60}">${nodes}</svg></body>`,
        ),
    );
    const widths = await b.eval(`Array.from(document.querySelectorAll('text')).map((t) => t.getComputedTextLength())`);
    items.forEach((s, i) => (metrics[s.key] = widths[i]));
    return true;
  } finally {
    await b.close();
  }
}

/* ---------- shared pieces ---------- */

function pathFrom(x0, x1, step, fn) {
  let d = '';
  for (let x = x0; x <= x1 + 1e-6; x += step) d += `${d ? 'L' : 'M'}${n(x)} ${n(fn(x))}`;
  return d;
}

const wave = (y, amp, len, x0, x1, step = 6) =>
  pathFrom(x0, x1, step, (x) => y + amp * Math.sin((2 * Math.PI * (x - x0)) / len));

function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

/* ---------- hero: the convolution strip is the signature animation ---------- */

function hero(th) {
  const W = 846;
  const H = 372;
  const base = 330;
  const cx = 423;
  const sig = 26;
  const A = 52;
  const Ah = 84;
  const dur = 9;
  const slide = 0.78;
  const yP = (x, c) => base - A * Math.exp(-(((x - c) / sig) ** 2));
  const yH = (x) => base - Ah * Math.exp(-(((x - cx) ** 2) / (4 * sig * sig)));
  const dP = pathFrom(cx - 3.4 * sig, cx + 3.4 * sig, 2, (x) => yP(x, cx));
  const dH = pathFrom(cx - 150, cx + 150, 2, yH);

  const N = 12;
  const kt = ['0', ...Array.from({ length: N }, (_, i) => n4((slide * (i + 1)) / N)), '1'].join(';');
  const xs = Array.from({ length: N + 1 }, (_, i) => cx - 300 + (600 * i) / N);
  const cxVals = [...xs, xs[N]].map(n).join(';');
  const cyVals = [...xs, xs[N]].map((x) => n(yH(x))).join(';');

  const ticks = [];
  for (let i = 0; i <= 17; i++) ticks.push(`M${n(56 + (734 * i) / 17)} ${base}v5`);
  const tickPath = ticks.join('');

  const legendItems = [
    ['f(t)', th.amber],
    ['g(t-τ)', th.violet],
    ['(f * g)(t)', th.hi],
  ];
  let lx = 790;
  const legend = [];
  for (const [label, color] of legendItems.reverse()) {
    const w = tw(label, { family: MONO, size: 10, spacing: 0.2 });
    lx -= w;
    legend.push(
      `<text x="${n(lx)}" y="252" font-family="${MONO}" font-size="10" letter-spacing=".2" fill="${th.low}">${esc(label)}</text>`,
    );
    lx -= 8;
    legend.push(`<path d="M${n(lx - 14)} 248.5h14" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`);
    lx -= 18;
  }

  const tw1 = tw(C.profile.cn, { size: 88, weight: 600 });
  const rx = 56 + tw1 + 26;
  const enW = tw(C.profile.en, { size: 30, weight: 300 });

  const twinkles = [
    [610, 48, 1.1, 3.2, 0],
    [688, 96, 0.9, 4.1, 1.1],
    [742, 40, 1.2, 3.7, 0.6],
    [796, 120, 0.8, 4.6, 1.9],
    [540, 86, 0.8, 3.4, 2.4],
  ]
    .map(
      ([x, y, r, d, b]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${th.hi}"><animate attributeName="opacity" values=".15;.8;.15" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`,
    )
    .join('');

  return svg(
    W,
    H,
    `<defs>
    ${duskGrad(th)}
    <radialGradient id="glow"><stop offset="0" stop-color="${th.amber}" stop-opacity=".5"/><stop offset=".45" stop-color="${th.rose}" stop-opacity=".22"/><stop offset="1" stop-color="${th.violet}" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow2"><stop offset="0" stop-color="${th.indigo}" stop-opacity=".35"/><stop offset="1" stop-color="${th.indigo}" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${th.dot}" fill-opacity="${th.dotOp}"/></pattern>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="18"/></clipPath>
    <clipPath id="reveal"><rect x="0" y="0" width="123" height="${H}"><animate attributeName="width" values="123;723;723" keyTimes="0;${slide};1" dur="${dur}s" repeatCount="indefinite"/></rect></clipPath>
  </defs>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${th.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#grid)"/>
    <ellipse cx="660" cy="410" rx="460" ry="200" fill="url(#glow)"><animate attributeName="opacity" values=".55;.95;.55" dur="8s" repeatCount="indefinite"/></ellipse>
    <ellipse cx="120" cy="-30" rx="320" ry="170" fill="url(#glow2)"><animate attributeName="opacity" values=".5;.9;.5" dur="11s" repeatCount="indefinite"/></ellipse>
    ${twinkles}

    <circle cx="60" cy="62" r="3" fill="${th.amber}"><animate attributeName="opacity" values="1;.2;1" dur="2.4s" repeatCount="indefinite"/></circle>
    <text x="72" y="66" font-family="${MONO}" font-size="11" letter-spacing="2.4" fill="${th.low}">${esc(C.profile.label)}</text>

    <text x="56" y="170" font-family="${SANS}" font-size="88" font-weight="600" fill="url(#dusk)">${esc(C.profile.cn)}</text>
    <text x="${n(rx)}" y="142" font-family="${SANS}" font-size="30" font-weight="300" fill="${th.mid}">${esc(C.profile.en)}</text>
    <text x="${n(rx + 2)}" y="168" font-family="${MONO}" font-size="13" letter-spacing="1.6" fill="${th.low}">${esc(C.profile.handle)}</text>
    <path d="M${n(rx - 14)} 118v54" stroke="${th.hair}" stroke-width="1"/>
    <text x="56" y="216" font-family="${SANS}" font-size="17" fill="${th.mid}">${esc(C.profile.tagline)}</text>

    ${legend.join('')}

    <g>
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.06;.84;.93;1" dur="${dur}s" repeatCount="indefinite"/>
      <path d="M56 ${base}H790" stroke="${th.hair}" stroke-width="1"/>
      <path d="${tickPath}" stroke="${th.hair}" stroke-width="1"/>
      <path d="${dH}" stroke="${th.low}" stroke-opacity=".3" stroke-width="1.4"/>
      <path d="${dP}" stroke="${th.amber}" stroke-width="1.8" stroke-linecap="round"/>
      <g clip-path="url(#reveal)">
        <path d="${dH}" stroke="url(#dusk)" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <g>
        <animateTransform attributeName="transform" type="translate" values="-300 0;300 0;300 0" keyTimes="0;${slide};1" dur="${dur}s" repeatCount="indefinite"/>
        <path d="M${cx} 240V${base}" stroke="${th.violet}" stroke-opacity=".3" stroke-dasharray="2 4"/>
        <path d="${dP}" stroke="${th.violet}" stroke-width="1.8" stroke-linecap="round"/>
      </g>
      <circle r="3.2" fill="${th.hi}">
        <animate attributeName="cx" values="${cxVals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>
        <animate attributeName="cy" values="${cyVals}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.06;.84;.93;1" dur="${dur}s" repeatCount="indefinite"/>
      </circle>
    </g>
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="17.5" stroke="${th.hair}"/>`,
  );
}

/* ---------- "now" rotator: soft wipe reveal, font-metric independent ---------- */

function now(th) {
  const W = 846;
  const H = 46;
  const x0 = 56;
  const label = '现在在做';
  const lw = tw(label, { family: MONO, size: 10.5, spacing: 1.2 });
  const pillW = 14 + 8 + lw + 14;
  const tx = x0 + pillW + 20;
  const step = 3.6;
  const cycle = step * C.profile.now.length;

  const defs = [
    `<linearGradient id="soft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>`,
  ];
  const body = [];

  C.profile.now.forEach((phrase, i) => {
    const w = tw(phrase, { size: 15 });
    const t0 = (i * step) / cycle;
    const reveal = t0 + 0.9 / cycle;
    const fadeIn = t0 + 0.25 / cycle;
    const out = t0 + 3.1 / cycle;
    const outEnd = t0 + 3.55 / cycle;
    const T = tx + w + 8;
    const moveKt = i === 0 ? `0;${n4(reveal)};1` : `0;${n4(t0)};${n4(reveal)};1`;
    const moveVals = i === 0 ? `0 0;${n(T)} 0;${n(T)} 0` : `0 0;0 0;${n(T)} 0;${n(T)} 0`;
    const opKt = i === 0 ? `0;${n4(fadeIn)};${n4(out)};${n4(outEnd)};1` : `0;${n4(t0)};${n4(fadeIn)};${n4(out)};${n4(outEnd)};1`;
    const opVals = i === 0 ? '0;1;1;0;0' : '0;0;1;1;0;0';
    defs.push(
      `<mask id="m${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <g><animateTransform attributeName="transform" type="translate" values="${moveVals}" keyTimes="${moveKt}" dur="${cycle}s" repeatCount="indefinite"/>
        <rect x="-2400" y="0" width="2400" height="${H}" fill="#fff"/>
        <rect x="0" y="0" width="44" height="${H}" fill="url(#soft)"/>
      </g>
    </mask>`,
    );
    body.push(
      `<text x="${n(tx)}" y="30" font-family="${SANS}" font-size="15" fill="${th.hi}" mask="url(#m${i})">${esc(phrase)}<animate attributeName="opacity" values="${opVals}" keyTimes="${opKt}" dur="${cycle}s" repeatCount="indefinite"/></text>`,
    );
  });

  return svg(
    W,
    H,
    `<defs>${defs.join('')}</defs>
    <rect x="${x0}" y="12" width="${n(pillW)}" height="22" rx="11" fill="${th.chipFill}" fill-opacity="${th.chipFillOp}" stroke="${th.hair}"/>
    <circle cx="${x0 + 14}" cy="23" r="2.6" fill="${th.amber}"><animate attributeName="opacity" values="1;.25;1" dur="2.2s" repeatCount="indefinite"/></circle>
    <text x="${n(x0 + 22)}" y="27" font-family="${MONO}" font-size="10.5" letter-spacing="1.2" fill="${th.mid}">${esc(label)}</text>
    ${body.join('')}`,
  );
}

/* ---------- waves ---------- */

function footer(th) {
  const W = 846;
  const H = 96;
  const L1 = 220;
  const L2 = 140;
  const line = 'KEEP BUILDING · KEEP SHIPPING';
  const lw = tw(line, { family: MONO, size: 11, spacing: 3 });
  return svg(
    W,
    H,
    `<defs>${duskGrad(th)}
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="m"><rect width="${W}" height="${H}" fill="url(#edge)"/></mask></defs>
    <g mask="url(#m)">
      <g><animateTransform attributeName="transform" type="translate" from="0 0" to="${-L1} 0" dur="14s" repeatCount="indefinite"/>
        <path d="${wave(26, 6, L1, -L1, W + L1)}" stroke="url(#dusk)" stroke-width="1.3" stroke-opacity=".85" stroke-linecap="round"/>
      </g>
      <g><animateTransform attributeName="transform" type="translate" from="${-L2} 0" to="0 0" dur="19s" repeatCount="indefinite"/>
        <path d="${wave(34, 4, L2, -L2, W + L2)}" stroke="${th.low}" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>
      </g>
    </g>
    <text x="${n((W - lw) / 2)}" y="74" font-family="${MONO}" font-size="11" letter-spacing="3" fill="${th.low}">${esc(line)}</text>`,
  );
}

/* ---------- card covers (identical art in both themes) ---------- */

const CW = 414;
const CH = 246;
const COVER = 132;

function coverDusk() {
  const c = CW / 2;
  const lamps = [
    [c - 21, 116, 2.6, 0],
    [c - 9, 108, 2.1, 1.2],
    [c + 1, 100, 1.7, 2.4],
  ]
    .map(
      ([x, y, r, b]) =>
        `<g><animate attributeName="opacity" values=".3;1;.3" dur="3.6s" begin="${b}s" repeatCount="indefinite"/>
        <path d="M${n(x)} ${y}V132" stroke="#3A2E5C" stroke-width="1.4"/>
        <circle cx="${n(x)}" cy="${y}" r="${r * 3.2}" fill="url(#lg)"/>
        <circle cx="${n(x)}" cy="${y}" r="${r}" fill="#FFE7B0"/></g>`,
    )
    .join('');
  const stars = [
    [c - 157, 24, 0.9, 3.4, 0.3],
    [c - 99, 44, 0.7, 4.2, 1.4],
    [c - 41, 20, 0.8, 3.8, 2.1],
    [c + 135, 30, 0.9, 4.6, 0.9],
    [c + 185, 58, 0.7, 3.6, 1.7],
  ]
    .map(
      ([x, y, r, d, b]) =>
        `<circle cx="${n(x)}" cy="${y}" r="${r}" fill="#FFF4DC"><animate attributeName="opacity" values=".2;.85;.2" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`,
    )
    .join('');
  const sx = c + 75;
  return `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12122E"/><stop offset=".42" stop-color="#3E2A5E"/><stop offset=".68" stop-color="#B84C74"/><stop offset=".86" stop-color="#FF9A62"/><stop offset="1" stop-color="#FFD79A"/></linearGradient>
      <radialGradient id="sg"><stop offset="0" stop-color="#FFF0C8" stop-opacity=".95"/><stop offset=".45" stop-color="#FFC27A" stop-opacity=".45"/><stop offset="1" stop-color="#FF9A62" stop-opacity="0"/></radialGradient>
      <radialGradient id="lg"><stop offset="0" stop-color="#FFD79A" stop-opacity=".85"/><stop offset="1" stop-color="#FF9A62" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${CW}" height="${COVER}" fill="url(#sky)"/>
    ${stars}
    <circle cx="${n(sx)}" cy="92" r="54" fill="url(#sg)"><animate attributeName="opacity" values=".6;1;.6" dur="7s" repeatCount="indefinite"/></circle>
    <circle cx="${n(sx)}" cy="92" r="14" fill="#FFF3D4"/>
    <path d="M0 100C48 90 96 96 148 94S${n(sx - 56)} 86 ${n(sx)} 96 ${n(CW - 48)} 92 ${CW} 98V132H0Z" fill="#17122B"/>
    <path d="M${n(c - 19)} 132L${n(c + 15)} 98H${n(c + 23)}L${n(c + 55)} 132Z" fill="#2A2145"/>
    <path d="M${n(c + 19)} 98V132" stroke="#FFD79A" stroke-opacity=".4" stroke-dasharray="2 6"/>
    ${lamps}
    <g><animateTransform attributeName="transform" type="translate" from="${CW + 36} 26" to="-50 16" dur="24s" repeatCount="indefinite"/>
      <path d="M0 0q5-5 10 0q5-5 10 0" stroke="#FFE9C8" stroke-opacity=".85" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M24 9q4-4 8 0q4-4 8 0" stroke="#FFE9C8" stroke-opacity=".6" stroke-width="1.2" stroke-linecap="round"/>
    </g>`;
}

function coverGather() {
  const c = CW / 2;
  const lines = [
    [40, 122],
    [54, 96],
    [68, 110],
    [82, 84],
    [96, 100],
  ]
    .map(([y, w]) => `<path d="M${n(c - 51)} ${y}h${w}" stroke="#2E3A50" stroke-width="3" stroke-linecap="round"/>`)
    .join('');
  return `<defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0E131D"/><stop offset="1" stop-color="#1A2334"/></linearGradient>
      <linearGradient id="hl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFB86B"/><stop offset="1" stop-color="#F0578C"/></linearGradient>
    </defs>
    <rect width="${CW}" height="${COVER}" fill="url(#bg)"/>
    <g transform="rotate(-7 ${c} 70)"><rect x="${n(c - 79)}" y="24" width="150" height="100" rx="9" fill="#0C1119" stroke="#28324A"/></g>
    <g transform="rotate(4 ${c} 70)"><rect x="${n(c - 71)}" y="22" width="150" height="100" rx="9" fill="#101723" stroke="#2E3A52"/></g>
    <rect x="${n(c - 65)}" y="20" width="150" height="100" rx="9" fill="#151D2C" stroke="#3A4763"/>
    ${lines}
    <rect x="${n(c - 53)}" y="63.5" width="0" height="9" rx="4.5" fill="url(#hl)" fill-opacity=".9"><animate attributeName="width" values="0;112;112;0" keyTimes="0;.42;.82;1" dur="5.5s" repeatCount="indefinite"/></rect>
    <path d="M${n(c + 67)} 20h11v27l-5.5-6.5-5.5 6.5z" fill="#FFB86B"/>
    <g transform="translate(${n(c + 127)} 44)"><path d="M0-9l2.2 6.8L9 0 2.2 2.2 0 9l-2.2-6.8L-9 0l6.8-2.2z" fill="#8B6CFF"><animate attributeName="opacity" values=".35;1;.35" dur="3.2s" repeatCount="indefinite"/></path></g>`;
}

function coverPixelsound() {
  const c = CW / 2;
  const bars = 26;
  const bw = 6;
  const gap = 4;
  const x0 = c - (bars * (bw + gap) - gap) / 2;
  const baseY = 104;
  const rects = [];
  for (let i = 0; i < bars; i++) {
    const env = 0.5 + 0.5 * Math.sin(i * 0.9) * Math.cos(i * 0.37);
    const mid = 0.55 + 0.45 * Math.sin((Math.PI * i) / (bars - 1));
    const h = 12 + 50 * env * mid;
    const d = (1.3 + ((i * 7) % 9) * 0.13).toFixed(2);
    const b = ((i * 5) % 11) * 0.09;
    rects.push(
      `<g transform="translate(0 ${baseY})"><rect x="${n(x0 + i * (bw + gap))}" y="${n(-h)}" width="${bw}" height="${n(h)}" rx="1.6" fill="url(#bar)"><animateTransform attributeName="transform" type="scale" values="1 1;1 .38;1 1" dur="${d}s" begin="${b.toFixed(2)}s" repeatCount="indefinite"/></rect></g>`,
    );
  }
  return `<defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0F0F20"/><stop offset="1" stop-color="#1C1838"/></linearGradient>
      <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB86B"/><stop offset=".55" stop-color="#F0578C"/><stop offset="1" stop-color="#8B6CFF"/></linearGradient>
    </defs>
    <rect width="${CW}" height="${COVER}" fill="url(#bg)"/>
    <rect x="${n(c - 141)}" y="24" width="282" height="92" rx="11" fill="#FFFFFF" fill-opacity=".03" stroke="#2C3352"/>
    ${rects.join('')}
    <g><animateTransform attributeName="transform" type="translate" from="0 0" to="264 0" dur="7s" repeatCount="indefinite"/>
      <path d="M${n(c - 129)} 30V110" stroke="#F2F5F9" stroke-opacity=".55" stroke-width="1"/>
      <path d="M${n(c - 134)} 30h10l-5 6z" fill="#F2F5F9" fill-opacity=".7"/>
    </g>`;
}

function coverJepa() {
  const rnd = seeded(42);
  const x0 = 64;
  const y0 = 112;
  const x1 = 356;
  const y1 = 24;
  const dots = [];
  for (let i = 0; i < 24; i++) {
    const sx = 56 + rnd() * 310;
    const sy = 14 + rnd() * 100;
    const t = 0.06 + rnd() * 0.88;
    const off = (rnd() - 0.5) * 16;
    const tx = x0 + (x1 - x0) * t - off * 0.28;
    const ty = y0 + (y1 - y0) * t + off * 0.96;
    const begin = (i * 0.28).toFixed(2);
    const color = i % 3 === 0 ? '#FFB86B' : i % 3 === 1 ? '#F0578C' : '#8B6CFF';
    dots.push(
      `<circle r="${i % 4 === 0 ? 2.8 : 2.1}" fill="${color}">
        <animate attributeName="cx" values="${n(sx)};${n(tx)};${n(tx)}" keyTimes="0;.5;1" dur="7s" begin="${begin}s" repeatCount="indefinite"/>
        <animate attributeName="cy" values="${n(sy)};${n(ty)};${n(ty)}" keyTimes="0;.5;1" dur="7s" begin="${begin}s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;.95;.95;0" keyTimes="0;.1;.86;1" dur="7s" begin="${begin}s" repeatCount="indefinite"/>
      </circle>`,
    );
  }
  return `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0C1220"/><stop offset="1" stop-color="#18233A"/></linearGradient></defs>
    <rect width="${CW}" height="${COVER}" fill="url(#bg)"/>
    <path d="M50 118H370M50 118V14" stroke="#2A3550" stroke-width="1"/>
    <path d="M${x0} ${y0}L${x1} ${y1}" stroke="#F0578C" stroke-opacity=".16" stroke-width="6" stroke-linecap="round"/>
    <path d="M${x0} ${y0}L${x1} ${y1}" stroke="#F0578C" stroke-opacity=".85" stroke-width="1.3" stroke-dasharray="3 5"/>
    ${dots.join('')}`;
}

function coverRadar() {
  const cx = CW / 2;
  const cy = 66;
  const blips = [
    [26, 40, 0.11],
    [92, 40, 0.26],
    [150, 44, 0.42],
    [215, 40, 0.6],
    [300, 42, 0.83],
  ]
    .map(([deg, r, phase]) => {
      const x = n(cx + r * Math.cos((deg * Math.PI) / 180));
      const y = n(cy + r * Math.sin((deg * Math.PI) / 180));
      return `<circle cx="${x}" cy="${y}" r="2.4" fill="#FFB86B"><animate attributeName="opacity" values=".25;1;.25" dur="5s" begin="${n(phase * 5)}s" repeatCount="indefinite"/></circle>`;
    })
    .join('');
  return `<defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A1320"/><stop offset="1" stop-color="#12283A"/></linearGradient>
      <linearGradient id="sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6C7BFF" stop-opacity="0"/><stop offset="1" stop-color="#6C7BFF" stop-opacity=".42"/></linearGradient>
    </defs>
    <rect width="${CW}" height="${COVER}" fill="url(#bg)"/>
    <path d="M${n(cx - 60)} ${cy}H${n(cx + 60)}M${n(cx)} ${cy - 60}V${cy + 60}" stroke="#2A3E58" stroke-width="1"/>
    <circle cx="${n(cx)}" cy="${cy}" r="20" stroke="#2A3E58"/><circle cx="${n(cx)}" cy="${cy}" r="40" stroke="#2A3E58"/><circle cx="${n(cx)}" cy="${cy}" r="58" stroke="#2A3E58"/>
    <g transform="translate(${n(cx)} ${cy})"><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="5s" repeatCount="indefinite"/>
      <path d="M0 0L58 0A58 58 0 0 0 50.2-29Z" fill="url(#sw)"/>
      <path d="M0 0H58" stroke="#FFB86B" stroke-opacity=".85" stroke-width="1.2"/>
    </g></g>
    ${blips}
    <circle cx="${n(cx)}" cy="${cy}" r="2.6" fill="#F2F5F9"/>`;
}

function coverAgent3d() {
  const PHI = (1 + Math.sqrt(5)) / 2;
  const raw = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) raw.push([0, a, b * PHI], [a, b * PHI, 0], [a * PHI, 0, b]);
  const V = raw.map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  });
  const edges = [];
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++) if (Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) < 1.1) edges.push([i, j]);

  const c = CW / 2;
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
    return [c + X * 46 * k, 68 + Y * 46 * k, Z2];
  };

  const K = 12;
  const frames = Array.from({ length: K + 1 }, (_, i) => (i * 2 * Math.PI) / K);
  const dVals = frames
    .map((ang) =>
      edges
        .map(([i, j]) => {
          const a = proj(V[i], ang);
          const b = proj(V[j], ang);
          return `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;
        })
        .join(''),
    )
    .join(';');
  const dots = V.map((v) => {
    const pts = frames.map((ang) => proj(v, ang));
    return `<circle r="1.7" fill="#F2F5F9">
      <animate attributeName="cx" values="${pts.map((p) => n(p[0])).join(';')}" dur="18s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="${pts.map((p) => n(p[1])).join(';')}" dur="18s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="${pts.map((p) => n(0.25 + 0.75 * (1 - (p[2] + 1) / 2))).join(';')}" dur="18s" repeatCount="indefinite"/>
    </circle>`;
  }).join('');

  return `<defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#110E21"/><stop offset="1" stop-color="#241A40"/></linearGradient>
      <linearGradient id="wf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB86B"/><stop offset=".5" stop-color="#F0578C"/><stop offset="1" stop-color="#8B6CFF"/></linearGradient>
      <radialGradient id="gl"><stop offset="0" stop-color="#8B6CFF" stop-opacity=".45"/><stop offset="1" stop-color="#8B6CFF" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${CW}" height="${COVER}" fill="url(#bg)"/>
    <circle cx="${n(c)}" cy="68" r="64" fill="url(#gl)"><animate attributeName="opacity" values=".5;1;.5" dur="6s" repeatCount="indefinite"/></circle>
    <path d="M${n(c - 59)} 22h-8v8M${n(c + 59)} 22h8v8M${n(c - 59)} 114h-8v-8M${n(c + 59)} 114h8v-8" stroke="#3A3160" stroke-width="1.2"/>
    <path stroke="url(#wf)" stroke-width="1.15" stroke-linejoin="round"><animate attributeName="d" values="${dVals}" dur="18s" repeatCount="indefinite"/></path>
    ${dots}`;
}

const COVERS = {
  dusk: coverDusk,
  gather: coverGather,
  pixelsound: coverPixelsound,
  jepa: coverJepa,
  radar: coverRadar,
  agent3d: coverAgent3d,
};

function card(th, p, compact = false) {
  const m = compact
    ? { title: 26, titleY: 180, chip: 15, chipH: 30, chipPad: 14, chipY: 200, chipGap: 8 }
    : { title: 17, titleY: 166, chip: 10, chipH: 22, chipPad: 9, chipY: 206, chipGap: 6 };
  let cx = 20;
  const chips = p.chips
    .map((c) => {
      const w = tw(c, { family: MONO, size: m.chip }) + m.chipPad * 2;
      const s = `<rect x="${n(cx)}" y="${m.chipY}" width="${n(w)}" height="${m.chipH}" rx="${compact ? 8 : 6}" fill="${th.chipFill}" fill-opacity="${th.chipFillOp}" stroke="${th.hair}"/><text x="${n(cx + m.chipPad)}" y="${n(m.chipY + m.chipH / 2 + m.chip * 0.36)}" font-family="${MONO}" font-size="${m.chip}" fill="${th.mid}">${esc(c)}</text>`;
      cx += w + m.chipGap;
      return s;
    })
    .join('');
  return svg(
    CW,
    CH,
    `<defs>
    <clipPath id="card"><rect width="${CW}" height="${CH}" rx="14"/></clipPath>
    <clipPath id="cover"><path d="M14 0H${CW - 14}A14 14 0 0 1 ${CW} 14V${COVER}H0V14A14 14 0 0 1 14 0Z"/></clipPath>
  </defs>
  <g clip-path="url(#card)">
    <rect width="${CW}" height="${CH}" fill="${th.panel}"/>
    <g clip-path="url(#cover)">${COVERS[p.id]()}</g>
    <path d="M0 ${COVER}H${CW}" stroke="${th.hair}"/>
    <text x="20" y="${m.titleY}" font-family="${SANS}" font-size="${m.title}" font-weight="600" fill="${th.hi}">${esc(p.title)}</text>
    ${compact ? '' : `<text x="20" y="190" font-family="${SANS}" font-size="12.5" fill="${th.mid}">${esc(p.line)}</text>`}
    ${chips}
    <text x="${CW - 20}" y="${n(m.chipY + m.chipH / 2 + m.chip * 0.36)}" text-anchor="end" font-family="${MONO}" font-size="${compact ? 16 : 11}" fill="${th.low}">→</text>
  </g>
  <rect x=".5" y=".5" width="${CW - 1}" height="${CH - 1}" rx="13.5" stroke="${th.hair}"/>`,
  );
}

/* ---------- stack panel ---------- */

function stackPanel(th) {
  const W = 846;
  const padY = 26;
  const rowH = 38;
  const H = padY * 2 + rowH * C.stack.length;
  const rows = C.stack
    .map((row, i) => {
      const y = padY + i * rowH + 26;
      let x = 176;
      const chips = row.items
        .map((item) => {
          const w = tw(item, { size: 12 }) + 24;
          const s = `<rect x="${n(x)}" y="${n(y - 17)}" width="${n(w)}" height="26" rx="7" fill="${th.chipFill}" fill-opacity="${th.chipFillOp}" stroke="${th.hair}"/><text x="${n(x + 12)}" y="${n(y)}" font-family="${SANS}" font-size="12" fill="${th.mid}">${esc(item)}</text>`;
          x += w + 8;
          return s;
        })
        .join('');
      return `<text x="44" y="${n(y - 1)}" font-family="${MONO}" font-size="10.5" letter-spacing="1.4" fill="${th.low}">${esc(row.label)}</text>${chips}`;
    })
    .join('');
  return svg(
    W,
    H,
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${th.panel}" stroke="${th.hair}"/>
    ${rows}`,
  );
}

/* ---------- heading icons ---------- */

const ICONS = {
  work: (c) =>
    `<path d="M9 1.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5L1.5 9l5.5-2z" fill="${c}"><animate attributeName="opacity" values="1;.4;1" dur="3.2s" repeatCount="indefinite"/></path>`,
  index: (c) =>
    `<path stroke="${c}" stroke-width="1.6" stroke-linecap="round"><animate attributeName="d" values="M2.5 5h13M2.5 9h13M2.5 13h8;M2.5 5h13M2.5 9h8M2.5 13h13;M2.5 5h13M2.5 9h13M2.5 13h8" dur="4s" repeatCount="indefinite"/></path>`,
  stack: (c) =>
    `<g stroke="${c}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M9 2l6.5 3.2L9 8.4 2.5 5.2z" fill="${c}" fill-opacity=".18"><animate attributeName="opacity" values="1;.55;1" dur="3.6s" repeatCount="indefinite"/></path><path d="M2.5 9.2L9 12.4l6.5-3.2M2.5 12.9L9 16l6.5-3.1"/></g>`,
  auto: (c) =>
    `<circle cx="9" cy="9" r="2.1" fill="${c}"/><path d="M9 2.6a6.4 6.4 0 1 1-6.4 6.4" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 9 9" to="360 9 9" dur="7s" repeatCount="indefinite"/></path>`,
};

const icon = (name) => svg(18, 18, ICONS[name](ICON_ACCENT));

/* ---------- render everything ---------- */

function renderAll() {
  const files = {};
  for (const [theme, th] of Object.entries(T)) {
    files[`hero-${theme}.svg`] = hero(th);
    files[`now-${theme}.svg`] = now(th);
    files[`footer-${theme}.svg`] = footer(th);
    files[`stack-${theme}.svg`] = stackPanel(th);
    for (const p of C.cards) {
      files[`card-${p.id}-${theme}.svg`] = card(th, p);
      files[`card-${p.id}-${theme}-m.svg`] = card(th, p, true);
    }
  }
  for (const name of Object.keys(ICONS)) files[`icon-${name}.svg`] = icon(name);
  return files;
}

/* ---------- README ---------- */

function readme(files) {
  const hash = (name) => createHash('sha1').update(files[name]).digest('hex').slice(0, 6);
  const url = (name) => `${RAW}/${name}?v=${hash(name)}`;
  const themed = (base, alt, width = '100%') =>
    `<picture>
    <source media="(prefers-color-scheme: dark)" srcset="${url(`${base}-dark.svg`)}">
    <img src="${url(`${base}-light.svg`)}" width="${width}" alt="${esc(alt)}">
  </picture>`;
  const themedCard = (base, alt) =>
    `<picture>
    <source media="(prefers-color-scheme: dark) and (min-width: 701px)" srcset="${url(`${base}-dark.svg`)}">
    <source media="(min-width: 701px)" srcset="${url(`${base}-light.svg`)}">
    <source media="(prefers-color-scheme: dark)" srcset="${url(`${base}-dark-m.svg`)}">
    <img src="${url(`${base}-light-m.svg`)}" width="49%" alt="${esc(alt)}">
  </picture>`;
  const iconTag = (name) => `<img src="${url(`icon-${name}.svg`)}" width="16" alt="">`;
  const repo = (name) => `https://github.com/hhxpoint/${name}`;

  const cardRows = [];
  for (let i = 0; i < C.cards.length; i += 2) {
    const pair = C.cards.slice(i, i + 2).map(
      (p) =>
        `<a href="${p.url}">${themedCard(`card-${p.id}`, `${p.title} — ${p.line}`)}</a>`,
    );
    cardRows.push(`<p align="center">\n  ${pair.join('\n  ')}\n</p>`);
  }

  const table = (groups) => {
    const rows = [];
    for (const g of groups) {
      g.rows.forEach(([name, desc, tech], i) => {
        rows.push(`| ${i === 0 ? `**${g.name}**` : ''} | [${name}](${repo(name)}) | ${desc} | ${tech} |`);
      });
    }
    return rows.join('\n');
  };

  const archive = C.archiveRows.map(([name, desc, tech]) => `| [${name}](${repo(name)}) | ${desc} | ${tech} |`).join('\n');

  return `<p align="center">
  ${themed('hero', `${C.profile.handle} · ${C.profile.cn} — ${C.profile.tagline}`, '100%')}
</p>

<p align="center">
  ${themed('now', '现在在做：' + C.profile.now.join(' / '), '100%')}
</p>

> 独立开发者 / 计算机专业学生。喜欢把想法做成**能运行、能演示、有文档**的完整项目：微信小程序、RAG / 知识图谱、在线判题、Web 全栈、代码渲染的手绘世界，以及每天自动更新的 AI 情报雷达。

<p align="center">
  <a href="https://hhxpoint.github.io">个人站</a> ·
  <a href="${repo('open-source-showcase')}">开源索引</a> ·
  <a href="https://github.com/hhxpoint?tab=repositories">全部仓库</a>
</p>

## ${iconTag('work')} 精选作品

${cardRows.join('\n\n')}

## ${iconTag('index')} 项目索引

| 分类 | 项目 | 一句话 | 技术 |
|---|---|---|---|
${table(C.indexGroups)}

<details>
<summary>课程项目与归档</summary>

| 项目 | 一句话 | 技术 |
|---|---|---|
${archive}

</details>

完整索引与迁移记录见 [open-source-showcase](${repo('open-source-showcase')})；仓库索引只列出当前维护的项目，早期练习与旧版博客已归档。

## ${iconTag('stack')} 技术栈

<p align="center">
  ${themed('stack', '技术栈：' + C.stack.map((s) => `${s.label} ${s.items.join(' / ')}`).join('；'), '100%')}
</p>

## ${iconTag('auto')} 我在做什么

- 把课程项目、个人工具与 Web / 小程序作品整理成**可复现的开源项目**
- 关注：AI 应用（RAG / Agent）、全栈 Web、微信生态、开发者体验
- 每个项目尽量包含：README、环境要求、运行 / 构建 / 测试、截图、目录结构、License
- 代码以 MIT 为主，第三方主题、数据集与素材遵循原许可；部分课程 / 团队项目因版权或数据隐私未公开

<p align="center">
  ${themed('footer', 'Keep building. Keep shipping.', '100%')}
</p>
`;
}

/* ---------- main ---------- */

const args = process.argv.slice(2);
specs = [];
renderAll();
let measured = false;
try {
  measured = await measure();
} catch (err) {
  console.warn(`! text metrics unavailable, using estimates (${err.message})`);
}
specs = [];
const files = renderAll();

rmSync(ASSETS, { recursive: true, force: true });
mkdirSync(ASSETS, { recursive: true });
for (const [name, content] of Object.entries(files)) writeFileSync(join(ASSETS, name), content);
writeFileSync(join(ROOT, 'README.md'), readme(files));

const total = Object.values(files).reduce((a, s) => a + Buffer.byteLength(s), 0);
console.log(`assets: ${Object.keys(files).length} files, ${(total / 1024).toFixed(1)} KB, metrics: ${measured ? 'measured' : 'estimated'}`);
