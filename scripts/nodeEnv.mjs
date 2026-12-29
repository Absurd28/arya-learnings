import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { createCanvas } from '@napi-rs/canvas'; import { createWorker } from 'tesseract.js';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
const root = path.resolve(import.meta.dirname, '..');
const cacheDir = path.join(root, 'node_modules/.cache/ocr'); fs.mkdirSync(cacheDir, { recursive: true });
let worker;
export async function getOcr() {
  worker ??= createWorker('eng', 1, { langPath: path.join(root, 'node_modules/@tesseract.js-data/eng/4.0.0_best_int'), cachePath: path.join(root, 'node_modules/.cache'), cacheMethod: 'none' });
  return worker;
}
export const env = {
  createCanvas: (w, h) => createCanvas(w, h),
  toDataUrl: async c => 'data:image/webp;base64,' + (await c.encode('webp', 60)).toString('base64'),
  ocr: async c => {
    const png = c.toBuffer('image/png'), f = path.join(cacheDir, crypto.createHash('sha1').update(png).digest('hex') + '.json');
    if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
    const w = await getOcr(), r = await w.recognize(png, {}, { blocks: true });
    const lines = (r.data.blocks ?? []).flatMap(b => b.paragraphs.flatMap(p => p.lines)).map(l => ({ text: l.text, conf: Math.round(l.confidence), bbox: l.bbox, words: l.words.map(x => ({ text: x.text, bbox: x.bbox })) }));
    fs.writeFileSync(f, JSON.stringify(lines)); return lines;
  },
};
export const openPdf = f => getDocument({ data: new Uint8Array(fs.readFileSync(f)), isEvalSupported: false, verbosity: 0 }).promise;
export const closeOcr = async () => { if (worker) await (await worker).terminate(); };
