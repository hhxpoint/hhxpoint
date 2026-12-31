import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './lib/cdp.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, '.preview');
mkdirSync(OUT, { recursive: true });

const url = process.argv[2] || 'https://github.com/hhxpoint';
const theme = process.argv[3] || 'dark';
const mobile = theme === 'mobile';
const scheme = mobile ? 'dark' : theme;

const b = await launch({
  port: 9455,
  width: mobile ? 390 : 1856,
  height: 1200,
  scale: 1,
  proxy: process.env.HTTPS_PROXY || 'http://127.0.0.1:7897',
});
try {
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
  if (mobile) await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 900, deviceScaleFactor: 2, mobile: true });
  await b.goto(url);
  await sleep(3000);

  const report = await b.eval(`(() => {
    const md = document.querySelector('.markdown-body');
    if (!md) return { error: 'no .markdown-body', title: document.title };
    const imgs = [...md.querySelectorAll('img')];
    return {
      title: document.title,
      mdWidth: Math.round(md.getBoundingClientRect().width),
      images: imgs.length,
      broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
      sources: imgs.map((i) => (i.currentSrc || i.src).split('/').pop()),
      pictureSources: [...md.querySelectorAll('picture source')].length,
      camo: imgs.filter((i) => (i.currentSrc || i.src).includes('camo')).length,
    };
  })()`);
  console.log(JSON.stringify(report, null, 1));

  const rect = await b.eval(`(() => { const r = document.querySelector('.markdown-body').getBoundingClientRect(); return { top: r.top + scrollY, height: r.height, left: r.left, width: r.width }; })()`);
  const x0 = mobile ? 0 : Math.round(rect.left - 20);
  const w0 = mobile ? 390 : Math.round(rect.width + 40);
  const top0 = Math.round(rect.top);
  const height = Math.round(rect.top + rect.height);
  const clip = { x: x0, y: top0, width: w0, height: 500, scale: mobile ? 1 : 1.4 };
  const a = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
  await sleep(1500);
  const c = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip });
  writeFileSync(join(OUT, `live-${theme}-a.png`), Buffer.from(a.data, 'base64'));
  writeFileSync(join(OUT, `live-${theme}-b.png`), Buffer.from(c.data, 'base64'));
  console.log('hero animates on live page:', a.data !== c.data);

  for (const [name, y, h] of [['top', top0, 1000], ['mid', top0 + 1000, 1200], ['tail', height - 900, 900]]) {
    const { data } = await b.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: x0, y, width: w0, height: Math.min(h, height - y), scale: mobile ? 1 : 1.4 },
    });
    writeFileSync(join(OUT, `live-${theme}-${name}.png`), Buffer.from(data, 'base64'));
  }
} finally {
  await b.close();
}
