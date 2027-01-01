import type { Env, IngestResult, OcrLine } from './ingest.ts';
import { ingestPdf, ingestImages } from './ingest.ts';
let worker: Promise<any> | null = null;
/** OCR runs from files served by this app. Nothing is uploaded or fetched from elsewhere. */
function ocrWorker() { return worker ??= import('tesseract.js').then(({ createWorker }) => createWorker(['eng', 'hin'], 1, { workerPath: '/ocr/worker.min.js', corePath: '/ocr', langPath: '/ocr', gzip: !import.meta.env.VITE_API, workerBlobURL: false, cacheMethod: 'none' } as any)).catch(e => { worker = null; throw e; }); }
const makeEnv = (progress: Env['progress']): Env => ({
  createCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; },
  async toDataUrl(c) { return (c as HTMLCanvasElement).toDataURL('image/webp', 0.6); },
  async ocr(c) { const w = await ocrWorker(), r = await w.recognize(c, {}, { blocks: true }); return (r.data.blocks ?? []).flatMap((b: any) => b.paragraphs.flatMap((p: any) => p.lines)) as OcrLine[]; },
  progress,
});
export async function readFiles(files: File[], progress: Env['progress']): Promise<IngestResult> {
  const env = makeEnv(progress), pdf = files.find(f => /\.pdf$/i.test(f.name) || f.type === 'application/pdf');
  if (pdf) {
    // The legacy build also runs in older browsers and Android WebViews, which lack newer functions such as Uint8Array.toHex.
    const [lib, url] = await Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')]); lib.GlobalWorkerOptions.workerSrc = url.default;
    const doc = await lib.getDocument({ data: new Uint8Array(await pdf.arrayBuffer()), isEvalSupported: false } as any).promise;
    try { return await ingestPdf(doc, env); } finally { void doc.cleanup(); }
  }
  const pics: HTMLCanvasElement[] = [];
  for (const f of files) { const b = await createImageBitmap(f), k = Math.min(1, 2400 / Math.max(b.width, b.height)) * (b.width < 1100 ? 1.6 : 1), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); pics.push(c); }
  return ingestImages(pics, env);
}
