import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { launch, sleep } from './lib/cdp.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, '.preview');
const RAW_PREFIX = 'https://raw.githubusercontent.com/hhxpoint/hhxpoint/main/assets/';
const OUT_PREFIX = 'https://raw.githubusercontent.com/hhxpoint/hhxpoint/output/';

const CSS = `
:root {
  --bgColor-default: #ffffff; --bgColor-muted: #f6f8fa; --fgColor-default: #1f2328;
  --fgColor-muted: #59636e; --borderColor-default: #d1d9e0; --borderColor-muted: #d1d9e0;
  --fgColor-accent: #0969da; --borderColor-accent-emphasis: #0969da;
}
[data-theme="dark"] {
  --bgColor-default: #0d1117; --bgColor-muted: #151b23; --fgColor-default: #e6edf3;
  --fgColor-muted: #9198a1; --borderColor-default: #3d444d; --borderColor-muted: #3d444d;
  --fgColor-accent: #4493f8;
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bgColor-default); }
.card { width: min(896px, calc(100vw - 32px)); margin: 24px auto; padding: 24px; border: 1px solid var(--borderColor-default); border-radius: 6px; }
.markdown-body { font-family: "Mona Sans VF", -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
  font-size: 14px; line-height: 1.5; color: var(--fgColor-default); word-wrap: break-word; }
.markdown-body > *:first-child { margin-top: 0 !important; }
.markdown-body > *:last-child { margin-bottom: 0 !important; }
.markdown-body h1, .markdown-body h2 { padding-bottom: .3em; border-bottom: 1px solid var(--borderColor-muted); font-weight: 600; }
.markdown-body h1 { font-size: 2em; margin: .67em 0; }
.markdown-body h2 { font-size: 1.5em; margin: 24px 0 16px; }
.markdown-body h3 { font-size: 1.25em; margin: 24px 0 16px; font-weight: 600; }
.markdown-body p, .markdown-body ul, .markdown-body ol, .markdown-body table, .markdown-body blockquote, .markdown-body details { margin: 0 0 16px; }
.markdown-body ul { padding-left: 2em; }
.markdown-body li { margin-top: .25em; }
.markdown-body a { color: var(--fgColor-accent); text-decoration: none; }
.markdown-body a:hover { text-decoration: underline; }
.markdown-body img { max-width: 100%; box-sizing: content-box; }
.markdown-body hr { height: .25em; background-color: var(--borderColor-default); border: 0; margin: 24px 0; }
.markdown-body blockquote { padding: 0 1em; color: var(--fgColor-muted); border-left: .25em solid var(--borderColor-default); }
.markdown-body blockquote > :last-child { margin-bottom: 0; }
.markdown-body table { border-spacing: 0; border-collapse: collapse; display: block; width: max-content; max-width: 100%; overflow: auto; }
.markdown-body th, .markdown-body td { padding: 6px 13px; border: 1px solid var(--borderColor-default); }
.markdown-body th { font-weight: 600; }
.markdown-body tr:nth-child(2n) { background-color: var(--bgColor-muted); }
.markdown-body code { background: var(--bgColor-muted); padding: .2em .4em; border-radius: 6px; font-size: 85%; }
.markdown-body summary { cursor: pointer; font-weight: 600; }
.markdown-body details > *:last-child { margin-bottom: 0; }
`;

function renderMarkdown(md) {
  const payload = join(OUT, 'payload.json');
  writeFileSync(payload, JSON.stringify({ text: md, mode: 'gfm', context: 'hhxpoint/hhxpoint' }));
  return execFileSync('gh', ['api', 'markdown', '-X', 'POST', '--input', payload], { encoding: 'utf8', maxBuffer: 1 << 26 });
}

const md = readFileSync(join(ROOT, 'README.md'), 'utf8');
mkdirSync(OUT, { recursive: true });
let html = renderMarkdown(md);
html = html.replaceAll(RAW_PREFIX, pathToFileURL(join(ROOT, 'assets')).href + '/').replaceAll(OUT_PREFIX, pathToFileURL(join(ROOT, 'assets')).href + '/');

const b = await launch({ port: 9433, width: 960, height: 1400, scale: 1 });
try {
  for (const theme of ['dark', 'light']) {
    const page = `<!doctype html><html data-theme="${theme}"><head><meta charset="utf-8"><style>${CSS}</style></head>
<body><div class="card"><div class="markdown-body">${html}</div></div></body></html>`;
    const file = join(OUT, `page-${theme}.html`);
    writeFileSync(file, page);
    await b.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-color-scheme', value: theme }],
    });
    await b.goto(pathToFileURL(file).href);
    await sleep(400);

    const metrics = await b.eval(`(() => {
      const md = document.querySelector('.markdown-body');
      const imgs = [...md.querySelectorAll('img')];
      return { width: md.getBoundingClientRect().width, height: document.body.scrollHeight,
        imgs: imgs.length, broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.currentSrc.split('/').pop()) };
    })()`);
    console.log(theme, JSON.stringify(metrics));

    await b.send('Emulation.setDeviceMetricsOverride', { width: 960, height: metrics.height, deviceScaleFactor: 1, mobile: false });
    const shots = [
      ['top', 0, 900],
      ['cards', 700, 1100],
      ['index', 1700, 1200],
      ['tail', metrics.height - 1200, 1200],
    ];
    for (const [name, y, h] of shots) {
      const { data } = await b.send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: true,
        clip: { x: 0, y: Math.max(0, y), width: 960, height: Math.min(h, metrics.height - Math.max(0, y)), scale: 1.6 },
      });
      writeFileSync(join(OUT, `${theme}-${name}.png`), Buffer.from(data, 'base64'));
    }

    if (theme === 'dark') {
      const clip = { x: 32, y: 48, width: 896, height: 400, scale: 1.6 };
      const a = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
      await sleep(1800);
      const c = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
      writeFileSync(join(OUT, 'anim-a.png'), Buffer.from(a.data, 'base64'));
      writeFileSync(join(OUT, 'anim-b.png'), Buffer.from(c.data, 'base64'));
      console.log('hero frames differ (animation alive):', a.data !== c.data);
    }
  }

  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 900, deviceScaleFactor: 2, mobile: true });
  await b.goto(pathToFileURL(join(OUT, 'page-dark.html')).href);
  await sleep(300);
  const mob = await b.eval(`document.querySelector('.markdown-body').getBoundingClientRect().width`);
  const mobH = await b.eval(`document.body.scrollHeight`);
  console.log('mobile markdown width', mob, 'height', mobH);
  for (const [name, y, h] of [['m-top', 0, 800], ['m-cards', 700, 900]]) {
    const { data } = await b.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y, width: 390, height: Math.min(h, mobH - y), scale: 1 },
    });
    writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, 'base64'));
  }
} finally {
  await b.close();
}
