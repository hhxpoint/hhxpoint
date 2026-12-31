import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, sleep } from './lib/cdp.mjs';
const src = readFileSync('.preview/page-dark.html', 'utf8').replace('<head>', '<head><meta name="viewport" content="width=device-width,initial-scale=1">');
writeFileSync('.preview/page-dark-mobile.html', src);
const b = await launch({ port: 9466, width: 390, height: 900, scale: 2 });
try {
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 900, deviceScaleFactor: 2, mobile: true });
  await b.goto(pathToFileURL(join(process.cwd(), '.preview/page-dark-mobile.html')).href);
  await sleep(500);
  const w = await b.eval(`document.querySelector('.markdown-body').getBoundingClientRect().width`);
  const h = await b.eval('document.body.scrollHeight');
  console.log('mobile markdown width', Math.round(w), 'page height', h);
  for (const [name, y, hh] of [['m-top', 0, 760], ['m-cards', 700, 900], ['m-index', 1600, 900]]) {
    const { data } = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y, width: 390, height: Math.min(hh, h - y), scale: 1 } });
    writeFileSync(join('.preview', `${name}.png`), Buffer.from(data, 'base64'));
  }
} finally { await b.close(); }
