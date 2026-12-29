// node render.mjs <pdf> <page> <scale> <out.png>
import fs from 'node:fs'; import { createCanvas } from '@napi-rs/canvas';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
const [f, p, s, o] = process.argv.slice(2);
const doc = await getDocument({ data: new Uint8Array(fs.readFileSync(f)), isEvalSupported: false, verbosity: 0 }).promise;
const page = await doc.getPage(+p), vp = page.getViewport({ scale: +s });
const c = createCanvas(vp.width, vp.height);
await page.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp }).promise;
fs.writeFileSync(o, c.toBuffer('image/png')); console.log(o.split('/').pop(), vp.width | 0, vp.height | 0);
