// TABULA I — the observation plate. Regenerated on a schedule by .github/workflows/metrics.yml
// so the numbers on the profile are real and current, not a snapshot frozen in the repo.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { Doc } from './type.mjs';
import { PAPER, PAPER_HI, INK, INK_SOFT, SEPIA, RED, f, sline, hatch, hatchSvg, rubric, seal, paper, frame, plateHeader } from './ink.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const USER = process.env.METRICS_USER || 'hhxpoint';

function token() {
  // A PAT sees private contributions; the default Actions token only sees public ones.
  if (process.env.METRICS_PAT) return process.env.METRICS_PAT;
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
  } catch {
    throw new Error('no GitHub token: set GITHUB_TOKEN or log in with gh');
  }
}

async function api(path, { graphql = false } = {}) {
  const res = await fetch(graphql ? 'https://api.github.com/graphql' : `https://api.github.com${path}`, {
    method: graphql ? 'POST' : 'GET',
    headers: {
      authorization: `Bearer ${token()}`,
      'user-agent': 'hhxpoint-profile-metrics',
      accept: graphql ? 'application/json' : 'application/vnd.github+json',
    },
    body: graphql ? JSON.stringify({ query: path }) : undefined,
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

export async function fetchMetrics() {
  const gql = await api(
    `{ user(login: "${USER}") {
      contributionsCollection {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
      }
      followers { totalCount }
    } }`,
    { graphql: true },
  );
  const u = gql.data.user;

  let stars = 0;
  let repos = 0;
  for (let page = 1; page <= 5; page++) {
    const list = await api(`/users/${USER}/repos?per_page=100&type=owner&page=${page}`);
    if (!list.length) break;
    for (const r of list) {
      repos += 1;
      if (!r.fork) stars += r.stargazers_count;
    }
  }

  const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) streak += 1;
    else if (i === days.length - 1) continue;
    else break;
  }

  return {
    user: USER,
    stars,
    repos,
    commits: u.contributionsCollection.totalCommitContributions,
    pulls: u.contributionsCollection.totalPullRequestContributions,
    issues: u.contributionsCollection.totalIssueContributions,
    total: u.contributionsCollection.contributionCalendar.totalContributions,
    streak,
    weeks: u.contributionsCollection.contributionCalendar.weeks,
    observed: new Date().toISOString().slice(0, 10),
  };
}

const level = (count, max) => (count <= 0 ? 0 : Math.min(4, 1 + Math.floor((count / Math.max(1, max)) * 4)));

const CELLS = [
  (c) => `<g id="c0"><rect x="${f(c / 2)}" y="${f(c / 2)}" width="${f(c - 1)}" height="${f(c - 1)}" fill="none" stroke="${INK}" stroke-width="0.4" opacity="0.28"/></g>`,
  (c) => `<g id="c1"><rect x="${f(c / 2)}" y="${f(c / 2)}" width="${f(c - 1)}" height="${f(c - 1)}" fill="${PAPER_HI}" stroke="${INK}" stroke-width="0.5"/><path d="M${f(c * 0.18)} ${f(c * 0.82)}L${f(c * 0.82)} ${f(c * 0.18)}" stroke="${INK}" stroke-width="0.5"/></g>`,
  (c) => `<g id="c2"><rect x="${f(c / 2)}" y="${f(c / 2)}" width="${f(c - 1)}" height="${f(c - 1)}" fill="${PAPER_HI}" stroke="${INK}" stroke-width="0.5"/><path d="M${f(c * 0.18)} ${f(c * 0.82)}L${f(c * 0.82)} ${f(c * 0.18)}M${f(c * 0.18)} ${f(c * 0.5)}L${f(c * 0.5)} ${f(c * 0.18)}M${f(c * 0.5)} ${f(c * 0.82)}L${f(c * 0.82)} ${f(c * 0.5)}" stroke="${INK}" stroke-width="0.5"/></g>`,
  (c) => `<g id="c3"><rect x="${f(c / 2)}" y="${f(c / 2)}" width="${f(c - 1)}" height="${f(c - 1)}" fill="${PAPER_HI}" stroke="${INK}" stroke-width="0.5"/><path d="M${f(c * 0.18)} ${f(c * 0.82)}L${f(c * 0.82)} ${f(c * 0.18)}M${f(c * 0.18)} ${f(c * 0.5)}L${f(c * 0.5)} ${f(c * 0.18)}M${f(c * 0.5)} ${f(c * 0.82)}L${f(c * 0.82)} ${f(c * 0.5)}M${f(c * 0.18)} ${f(c * 0.68)}L${f(c * 0.68)} ${f(c * 0.18)}M${f(c * 0.32)} ${f(c * 0.82)}L${f(c * 0.82)} ${f(c * 0.32)}" stroke="${INK}" stroke-width="0.5"/></g>`,
  (c) => `<g id="c4"><rect x="${f(c / 2)}" y="${f(c / 2)}" width="${f(c - 1)}" height="${f(c - 1)}" fill="${INK}" stroke="${INK}" stroke-width="0.5"/></g>`,
];

export function metricsPlate(m, { w = 846, mobile = false } = {}) {
  const cell = mobile ? 5.4 : 13;
  const weeks = m.weeks.length;
  const gridW = weeks * cell;
  const gx = (w - gridW) / 2;
  const statsY = mobile ? 66 : 74;
  const gridY = mobile ? 214 : 196;
  const h = mobile ? 372 : 330;
  const doc = new Doc(w, h);
  paper(doc);
  frame(doc, { inset: mobile ? 10 : 14, crosses: !mobile });
  plateHeader(doc, {
    tabula: 'TABULA I',
    title: 'observationes',
    folio: mobile ? null : 'f. 2.',
    y: mobile ? 32 : 40,
    x0: mobile ? 22 : 34,
    x1: w - (mobile ? 22 : 34),
  });

  const max = Math.max(1, ...m.weeks.flatMap((wk) => wk.contributionDays.map((d) => d.contributionCount)));
  const stats = [
    [m.stars.toLocaleString('en-US'), 'STELLAE', '星标'],
    [m.commits.toLocaleString('en-US'), 'COMMISSA', '近一年提交'],
    [String(m.pulls), 'PULLS', '近一年 PR'],
    [String(m.streak), 'SERIES', '连续天数'],
  ];

  if (mobile) {
    stats.forEach(([value, latin, cn], i) => {
      const x = 24 + (i % 2) * 132;
      const y = statsY + Math.floor(i / 2) * 62;
      doc.text(value, x, y + 26, { font: 'italic', size: 30, fill: INK });
      doc.text(latin, x, y + 42, { font: 'mono', size: 8, fill: SEPIA, tracking: 0.16 });
      doc.text(cn, x, y + 56, { font: 'serif', size: 10.5, fill: INK_SOFT });
    });
  } else {
    stats.forEach(([value, latin, cn], i) => {
      const x = 46 + i * 136;
      doc.text(value, x, statsY + 34, { font: 'italic', size: 40, fill: INK });
      doc.text(latin, x, statsY + 52, { font: 'mono', size: 9, fill: SEPIA, tracking: 0.18 });
      doc.text(cn, x, statsY + 68, { font: 'serif', size: 11.5, fill: INK_SOFT });
      doc.raw(`<path d="${sline(x, statsY + 78, x + 112, statsY + 78, 701 + i, 0.3, 3)}" stroke="${INK}" stroke-width="0.4" opacity="0.4" fill="none"/>`);
    });
    rubric(doc, '日拱一卒', w - 190, 96, { rot: -3, gloss: 'cotidie paulum', size: 21, arrowTo: [gx + gridW - 40, gridY - 12], seed: 711 });
  }

  // month marks
  const months = [];
  m.weeks.forEach((wk, i) => {
    const d = wk.contributionDays[0].date;
    if (d.slice(8, 10) === '01' || i === 0) months.push([i, d]);
  });
  const LATIN_MONTHS = ['Ian', 'Feb', 'Mar', 'Apr', 'Mai', 'Iun', 'Iul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (const [i, d] of months) {
    doc.text(LATIN_MONTHS[Number(d.slice(5, 7)) - 1], gx + i * cell, gridY - 6, { font: 'italic', size: mobile ? 8 : 10, fill: SEPIA });
  }

  CELLS.forEach((make, i) => doc.def(`c${i}`, make(cell)));
  doc.raw(`<path d="${sline(gx - 4, gridY + 7 * cell + 3, gx + gridW + 4, gridY + 7 * cell + 3, 721, 0.3, 6)}" stroke="${INK}" stroke-width="0.5" opacity="0.5" fill="none"/>`);

  m.weeks.forEach((wk, wi) => {
    const begin = (wi * 0.045).toFixed(3);
    doc.raw(`<g><animate attributeName="opacity" values="0;1" dur="0.5s" begin="${begin}s" fill="freeze"/>`);
    wk.contributionDays.forEach((d, di) => {
      doc.raw(`<use href="#c${level(d.contributionCount, max)}" x="${f(gx + wi * cell)}" y="${f(gridY + di * cell)}"/>`);
    });
    doc.raw('</g>');
  });

  const last = m.weeks[m.weeks.length - 1].contributionDays.slice(-1)[0];
  const lastIdx = m.weeks[m.weeks.length - 1].contributionDays.length - 1;
  doc.raw(`<rect x="${f(gx + (weeks - 1) * cell - 1)}" y="${f(gridY + lastIdx * cell - 1)}" width="${f(cell + 2)}" height="${f(cell + 2)}" fill="none" stroke="${RED}" stroke-width="1"><animate attributeName="opacity" values="1;.25;1" dur="2.4s" repeatCount="indefinite"/></rect>`);
  doc.raw(`<g><animateTransform attributeName="transform" type="translate" from="0 0" to="${f(gridW)} 0" dur="11s" repeatCount="indefinite"/><path d="${sline(gx, gridY - 4, gx, gridY + 7 * cell + 2, 731, 0.2, 2)}" stroke="${RED}" stroke-width="0.7" opacity="0.75" fill="none"/></g>`);

  const scope = process.env.METRICS_PAT ? '' : ' · 公开活动';
  doc.text(`obs. ${m.observed} · 每日自动更新${scope}`, w - (mobile ? 24 : 40), h - (mobile ? 24 : 28), { font: 'mono', size: mobile ? 8 : 9, fill: SEPIA, tracking: 0.12, anchor: 'end' });
  if (mobile) doc.text('日拱一卒', 24, h - 58, { font: 'brush', size: 18, fill: RED, rotate: -3 });
  else seal(doc, 40, h - 62, 26, '卷积', 741);

  return doc.svg({ title: `观测记录 · 星标 ${m.stars} · 提交 ${m.commits} · PR ${m.pulls} · 连续 ${m.streak} 天` });
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isCli) {
  const data = await fetchMetrics();
  const out = join(ROOT, 'assets');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'metrics.svg'), metricsPlate(data));
  writeFileSync(join(out, 'metrics-m.svg'), metricsPlate(data, { w: 308, mobile: true }));
  console.log(`metrics obs. ${data.observed}: stars ${data.stars} · commits ${data.commits} · pulls ${data.pulls} · issues ${data.issues} · streak ${data.streak} · repos ${data.repos}`);
}
