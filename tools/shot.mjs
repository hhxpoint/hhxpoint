// usage: node --experimental-websocket tools/shot.mjs <svg> <out.png> [delayMs] [width] [height]
import { launch, sleep } from './lib/cdp.mjs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [file, out, delay = '1500', w = '414', h = '246'] = process.argv.slice(2);
const b = await launch({ port: 9444, width: Number(w), height: Number(h), scale: 2 });
try {
  await b.goto(pathToFileURL(resolve(file)).href);
  await sleep(Number(delay));
  await b.screenshot(out, { fullPage: false });
} finally { await b.close(); }
