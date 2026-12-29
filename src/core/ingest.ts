import type { Box, Line, PageInfo } from './types.ts';
import { buildLines, dropFurniture, type Item } from './lines.ts';
import { parsePaper, type Parsed } from './parser.ts';

export interface Canvas2D { width: number; height: number; getContext(t: '2d', o?: any): any }
export interface OcrLine { text: string; conf?: number; confidence?: number; bbox: { x0: number; y0: number; x1: number; y1: number }; words?: { text: string; bbox: { x0: number; y0: number; x1: number; y1: number } }[] }
export interface Env {
  createCanvas(w: number, h: number): Canvas2D;
  toDataUrl(c: Canvas2D): Promise<string>;
  ocr(c: Canvas2D): Promise<OcrLine[]>;
  progress?(done: number, total: number, stage: string): void;
}
export interface IngestResult { questions: (Parsed & { image?: string; optionImages?: string[] })[]; method: 'text' | 'ocr'; pages: number }

const OCR_SCALE = 2.6, CROP_SCALE = 1.7;

/** Darkest channel per pixel: turns red/green marks into plain ink and fades light watermarks to white. */
function toInk(c: Canvas2D) {
  const g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { let v = Math.min(d[i], d[i + 1], d[i + 2]); v = v > 185 ? 255 : v; d[i] = d[i + 1] = d[i + 2] = v; }
  g.putImageData(im, 0, 0);
}

export function ocrToItems(lines: OcrLine[], scale: number): Item[] {
  // On a tilted scan the end of one line sits level with the start of the next. Measure the tilt and level the lines.
  const long = lines.filter(l => (l.words?.length ?? 0) > 5 && l.bbox.x1 - l.bbox.x0 > 170 * scale), mid = (w: { bbox: { y0: number; y1: number } }) => (w.bbox.y0 + w.bbox.y1) / 2;
  const slopes = long.map(l => { const w = l.words!, a = w.slice(0, 3), b = w.slice(-3), av = (x: number[]) => x.reduce((p, v) => p + v, 0) / x.length; return (av(b.map(mid)) - av(a.map(mid))) / (av(b.map(x => x.bbox.x0)) - av(a.map(x => x.bbox.x0))); }).sort((a, b) => a - b);
  const tilt = slopes.length > 5 && Math.abs(slopes[slopes.length >> 1]) > 0.005 ? slopes[slopes.length >> 1] : 0, centre = 297 * scale;
  return lines.flatMap(l => {
    const lean = tilt * (l.bbox.x1 - l.bbox.x0), h = Math.min(16, Math.max(6, (l.bbox.y1 - l.bbox.y0 - Math.abs(lean)) / scale));
    const y = tilt ? ((l.bbox.y0 + l.bbox.y1) / 2 - tilt * ((l.bbox.x0 + l.bbox.x1) / 2 - centre)) / scale + h / 2 : l.bbox.y1 / scale;
    // Two short rows are sometimes returned as one line: give stray words their own height.
    const words = l.words ?? [], tall = words.map(w => w.bbox.y1 - w.bbox.y0).sort((a, b) => a - b)[words.length >> 1] ?? 0, level = (w: { bbox: { x0: number; x1: number; y0: number; y1: number } }) => mid(w) - tilt * ((w.bbox.x0 + w.bbox.x1) / 2 - centre);
    const split = l.conf !== undefined || l.confidence !== undefined ? l.bbox.y1 - l.bbox.y0 - Math.abs(lean) > tall * 2.1 && words.length > 5 : false;
    if (split) return words.map(w => ({ str: w.text + ' ', x: w.bbox.x0 / scale, y: (level(w) + tall / 2) / scale, w: (w.bbox.x1 - w.bbox.x0) / scale, h: Math.min(16, Math.max(6, tall / scale)), conf: l.conf ?? l.confidence }));
    return (l.words?.length ? l.words : [l]).map(w => ({ str: w.text + ' ', x: w.bbox.x0 / scale, y, w: (w.bbox.x1 - w.bbox.x0) / scale, h, conf: l.conf ?? l.confidence }));
  });
}

/** OCR often reads "(b)" as "(0)" and "(c)" as "(०)" or "(e)". When a clear (a) and (d) stand either side of two odd labels, put the letters back. */
export function fixLabels(lines: Line[]) {
  for (const l of lines) l.text = l.text.replace(/^(?:[^\w(]{1,2}\s*|[A-Z]\s{2,})?(\d)\s?(\d?)\s?[.,]\s+(?=[A-Z“‘"'])/, '$1$2. ');
  const caps = lines.filter(l => /\([A-D]\)/.test(l.text)).length; // "D) x", "(D x", "{D) x" and "(©) x" in a paper that uses (A) (B) (C) (D)
  if (caps > lines.length * 0.12) for (const l of lines) l.text = l.text.replace(/(^|\s)[({\[]?\s?[©¢]\s?[)}\]]?(?=\s)/g, '$1(C)').replace(/(^|\s)[{\[]?([A-D])[)}\]](?=\s|$)/g, '$1($2)').replace(/(^|\s{2,})[({\[]([A-D])\s(?=\S)/g, '$1($2) ').replace(/^[^\w(]{0,2}[a-zA-Z]?\W?\s+(?=\([A-D]\))/, '');
  const START = /^\(\s?([^\s()]{1,2})[)\s]\s*/; // four lines in a row that start with a bracket, at least one of them read correctly
  for (let i = 0; i + 3 < lines.length; i++) {
    const m = [0, 1, 2, 3].map(j => lines[i + j].text.match(START)); if (m.some(x => !x) || lines[i + 4]?.text.match(START)?.[1] === 'd') continue;
    const set = ['abcd', 'ABCD', '1234'].find(c => m.some((x, j) => x![1] === c[j]) && !m.some((x, j) => c.includes(x![1]) && x![1] !== c[j])); if (!set) continue;
    m.forEach((x, j) => { lines[i + j].text = `(${set[j]}) ` + lines[i + j].text.slice(x![0].length); }); i += 3;
  }
  const T = /\(([^\s()]{1,2})\)/g, tok = lines.flatMap((l, i) => [...l.text.matchAll(T)].map(m => ({ i, at: m.index!, s: m[0], v: m[1] })));
  const edits: { i: number; at: number; len: number; to: string }[] = [];
  for (let k = 0; k + 3 < tok.length; k++) for (const set of ['abcd', 'ABCD', '1234', 'कखगघ']) {
    if (tok[k].v !== set[0] || tok[k + 3].v !== set[3] || tok[k + 3].i - tok[k].i > 9) continue;
    for (const j of [1, 2]) { const t = tok[k + j]; if (t.v !== set[j]) edits.push({ i: t.i, at: t.at, len: t.s.length, to: `(${set[j]})` }); }
  }
  for (const e of edits.reverse()) { const l = lines[e.i]; l.text = l.text.slice(0, e.at) + e.to + l.text.slice(e.at + e.len); }
}

/** Two-language papers print each question in English, options included, and then again in the state language. Mark the repeat. */
export function markSecondLanguage(lines: Line[]) {
  const poor = (l: Line) => (l.conf ?? 100) < 55 && l.text.length > 6; if (lines.filter(poor).length < Math.max(12, lines.length * 0.1)) return;
  const clear = (x?: Line) => !!x && (x.conf ?? 100) >= 80 && x.text.length > 20 && !/^\W*\(/.test(x.text), opts = (x?: Line) => /^\W*\(A\)/.test(x?.text ?? '');
  let last = 0, ended = false, alt = false;
  for (const [i, l] of lines.entries()) {
    const n = +(l.text.match(/^\W{0,3}(\d{1,3})\s*[.,]\s*\S/)?.[1] ?? 0), good = (l.conf ?? 100) >= 70;
    if (good && /^(?:Instructions?|Directions?)\s*:/i.test(l.text)) { alt = false; ended = true; }
    else if (good && n > last && n <= last + 3 && (ended || alt || !last)) { last = n; ended = alt = false; }
    else if (alt && clear(l) && (clear(lines[i + 1]) || opts(lines[i + 1])) && (n || poor(lines[i - 1]) || lines[i - 1].page !== l.page)) { // its number was lost or misread
      last++; l.text = `${last}. ` + l.text.replace(/^\W{0,3}\d{1,3}\s*[.,]\s*/, ''); ended = alt = false;
    } else if (alt && n > 5 && /^\W{0,3}\d+\s*[.,]\s*[A-Z][a-z]/.test(l.text) && (n === last + 1 || (good && n % 10 === (last + 1) % 10))) { // "80." for 30, or a short faint first line
      last++; l.text = l.text.replace(/^\W{0,3}\d{1,3}/, String(last)); ended = alt = false;
    } else if (ended && poor(l) && !/^\W{0,2}[A-D]\W?\)/.test(l.text)) alt = true;
    if (/(?:^|\s)\(?D\)/.test(l.text) && !alt) ended = true;
    if (alt) l.alt = true;
  }
}

/** OCR drops underlines and mangles maths, so those questions keep a picture of the original. */
function ocrDoubt(q: Parsed) {
  // "Match the lists" options are small tables (a b c d over 3 1 4 2) that OCR cannot keep in order: show them as printed.
  if ((q.conf ?? 100) < 80 || q.contextRegion) q.needsImage = true;
  // Roman numerals and stray marks are misread too often to trust. The picture shows them correctly.
  if ((q.conf ?? 100) < 100) q.options = q.options.map(o => o.replace(/\s*\b\d{0,2}\s*\[?\s*P\s?\.\s?T\s?\.?\s?O?\b.*$/, '').replace(/^[1l]t is\b/, 'It is').replace(/\bItis\b/, 'It is').replace(/(\bonly|\d)\s+[^\d\s%°]{1,2}$/, '$1').replace(/\s+[^\w\s)\]”"%°.?!]+$/, ''));
  if ((q.conf ?? 100) < 70 || q.options.some(o => /\byand\b|,\s?[B0o] and\b|\band [08§B]$/.test(o))) { q.options = q.options.map((_, i) => 'ABCDE'[i]); q.needsImage = true; }
  const lens = q.options.map(o => o.length).sort((a, b) => a - b); // words of the second language stuck to the last option
  if ((q.conf ?? 100) < 100 && lens[lens.length - 2] <= 8 && lens[lens.length - 1] > 16) { q.options = q.options.map((_, i) => 'ABCDE'[i]); q.needsImage = true; }
  const sums = /[=+×÷√^{}|<>]|\b(?:fraction|value of|series|equation)\b/i.test(q.text);
  if ((q.conf ?? 100) < 100 && q.options.some(o => /\d-\d/.test(o) && !/\d{4}\s?-\s?\d/.test(o) || /\b(?:I{2,3}|IV|Iand|HT)\b/.test(o) || /[§°]\S|[^\x20-\x7e‘’“”–—°₹]/.test(o) || (sums && !/^[\d.,: ]+$/.test(o) && /\d|^\W|^\w{1,2}$/.test(o)))) { q.options = q.options.map((_, i) => 'ABCDE'[i]); q.needsImage = true; }
  if ((q.conf ?? 100) < 100 && q.options.some(o => /\(?\b[il1]{1,4}\)|\(\W?[ivl]{0,3}\W?\)|[@~=<>{}|©»«]|^\W*$/i.test(o))) { q.options = q.options.map((_, i) => 'ABCDE'[i]); q.needsImage = true; }
  if (q.options.length === 4 && (/\bmatch (?:the|list|each|following)\b/i.test(q.text) || q.options.filter(o => /\ba\s+b\s+c\b/i.test(o)).length >= 2 || new Set(q.options.map(o => o.toLowerCase())).size < 4)) { q.options = [...'ABCD']; q.needsImage = true; }
  if (/blank|=|√|\^|[+×÷]/i.test(q.text) || q.options.filter(o => /\d/.test(o)).length >= 2 || q.options.some(o => /[|~\\_{}<>]|^\W|\d\. *\d+ +\d\. /.test(o) || !o.trim())) q.needsImage = true;
}

const isSheet = (raw: string) => ((raw.match(/\bAns\s+1\s*\./g)?.length ?? 0) > 9 && (raw.match(/\bSection\s*:/g)?.length ?? 0) > 1) || (raw.match(/Chosen\s*Option/gi)?.length ?? 0) > 2 || (raw.match(/Question\s*ID/gi)?.length ?? 0) > 5;

async function render(env: Env, page: any, scale: number): Promise<Canvas2D> {
  const vp = page.getViewport({ scale }), c = env.createCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
  await page.render({ canvas: c, canvasContext: c.getContext('2d', { willReadFrequently: true }), viewport: vp }).promise;
  return c;
}

export async function ingestPdf(doc: any, env: Env): Promise<IngestResult> {
  const pages: PageInfo[] = [], items: Item[][] = [];
  let chars = 0, raw = '';
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n), vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    items.push(tc.items.filter((i: any) => 'str' in i).map((i: any) => {
      const [x, y] = vp.convertToViewportPoint(i.transform[4], i.transform[5]);
      return { str: i.str, x, y, w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || i.height || 10 };
    }));
    pages.push({ width: vp.width, height: vp.height, cols: 1, mid: vp.width / 2 });
    const s = tc.items.map((i: any) => i.str ?? '').join(' '); chars += s.length; raw += s + '\n';
  }
  const scanned = chars / doc.numPages < 90;
  let lines: Line[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    if (scanned) {
      const c = await render(env, await doc.getPage(n), OCR_SCALE); toInk(c);
      const found = await env.ocr(c); raw += found.map(l => l.text).join('\n') + '\n';
      items[n - 1] = ocrToItems(found, OCR_SCALE); c.width = c.height = 1;
      env.progress?.(n, doc.numPages, 'Reading scanned page');
    }
  }
  const sheet = isSheet(raw);
  for (let n = 1; n <= doc.numPages; n++) {
    const r = buildLines(items[n - 1], n, pages[n - 1].width, pages[n - 1].height, sheet);
    pages[n - 1] = r.info; lines.push(...r.lines);
  }
  // A booklet keeps one layout. Pages that disagree with the rest were misjudged, so read them again the way the others are set.
  if (scanned && pages.length > 5) {
    const two = pages.filter(p => p.cols === 2).length / pages.length, set = two > 0.55 ? 2 : two < 0.4 ? 1 : 0;
    if (set) { lines = []; for (let n = 1; n <= doc.numPages; n++) { const r = buildLines(items[n - 1], n, pages[n - 1].width, pages[n - 1].height, sheet, set as 1 | 2); pages[n - 1] = r.info; lines.push(...r.lines); } }
  }
  lines = dropFurniture(lines, pages);
  if (scanned) { fixLabels(lines); markSecondLanguage(lines); }
  const parsed = parsePaper(lines, pages, sheet);
  if (scanned) parsed.forEach(ocrDoubt);
  return { questions: await addPictures(parsed, sheet, scanned, env, n => doc.getPage(n)), method: scanned ? 'ocr' : 'text', pages: doc.numPages };
}

export async function ingestImages(images: Canvas2D[], env: Env): Promise<IngestResult> {
  const pages: PageInfo[] = []; let lines: Line[] = []; let raw = '';
  for (let n = 0; n < images.length; n++) {
    const src = images[n], scale = src.width / 595, copy = env.createCanvas(src.width, src.height);
    copy.getContext('2d').drawImage(src, 0, 0); toInk(copy);
    const found = await env.ocr(copy); raw += found.map(l => l.text).join('\n');
    const r = buildLines(ocrToItems(found, scale), n + 1, src.width / scale, src.height / scale);
    pages.push(r.info); lines.push(...r.lines); env.progress?.(n + 1, images.length, 'Reading photo');
  }
  lines = dropFurniture(lines, pages);
  fixLabels(lines);
  const sheet = isSheet(raw), parsed = parsePaper(lines, pages, sheet); parsed.forEach(ocrDoubt);
  const fake = (n: number) => ({ getViewport: ({ scale }: any) => ({ width: 595 * scale, height: pages[n - 1].height * scale }), render: ({ canvasContext, viewport }: any) => { canvasContext.drawImage(images[n - 1], 0, 0, viewport.width, viewport.height); return { promise: Promise.resolve() }; } });
  return { questions: await addPictures(parsed, sheet, true, env, async n => fake(n)), method: 'ocr', pages: images.length };
}

async function addPictures(parsed: Parsed[], sheet: boolean, scanned: boolean, env: Env, getPage: (n: number) => Promise<any>): Promise<IngestResult['questions']> {
  const cache = new Map<number, Canvas2D>(); let floor = 0;
  const get = async (n: number) => {
    if (!cache.has(n)) { cache.set(n, await render(env, await getPage(n), CROP_SCALE)); }
    for (const k of cache.keys()) if (k < n - 3 && k > floor) { cache.get(k)!.width = 1; cache.delete(k); }
    return cache.get(n)!;
  };
  const crop = async (boxes: Box[]): Promise<string | undefined> => {
    const parts: Canvas2D[] = [];
    for (const b of boxes) {
      const src = await get(b.page), x = Math.max(0, b.x0 * CROP_SCALE), y = b.y0 * CROP_SCALE, w = Math.min(src.width - x, (b.x1 - b.x0) * CROP_SCALE), h = Math.min(src.height - y, (b.y1 - b.y0) * CROP_SCALE);
      if (w < 8 || h < 8) continue;
      const c = env.createCanvas(Math.floor(w), Math.floor(h)); c.getContext('2d').drawImage(src, x, y, c.width, c.height, 0, 0, c.width, c.height); toInk(c);
      const t = trim(c, env); if (t) parts.push(t);
    }
    if (!parts.length) return;
    const W = Math.max(...parts.map(p => p.width)), H = parts.reduce((a, p) => a + p.height + 6, 0), out = env.createCanvas(W, H), g = out.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); let y = 0;
    for (const p of parts) { g.drawImage(p, 0, y); y += p.height + 6; }
    return env.toDataUrl(out);
  };

  /** Move the top and bottom of each cut to a blank row, so a tall fraction is not sliced. */
  const blankEdges = async (boxes: Box[]): Promise<Box[]> => {
    const S = CROP_SCALE, res: Box[] = [];
    for (const b of boxes) {
      const src = await get(b.page), x = b.x0 * S + 4 | 0, w = Math.max(4, Math.min(src.width, b.x1 * S) - x - 4 | 0), H = src.height, d = src.getContext('2d').getImageData(x, 0, w, H).data;
      const ink = (y: number) => { let n = 0; if (y < 0 || y >= H) return false; for (let k = (y * w + (w * 0.06 | 0)) * 4, e = (y * w + (w * 0.94 | 0)) * 4; k < e; k += 4) if (Math.min(d[k], d[k + 1], d[k + 2]) < 150 && ++n > 1) return true; return false; };
      const move = (at: number, dir: number, most: number) => { for (let n = 0; n <= most * S; n++) if (!ink(at + dir * n) && !ink(at + dir * n + 1)) return at + dir * n; return at; };
      res.push({ ...b, y0: move(Math.round(b.y0 * S), -1, 12) / S, y1: move(Math.round(b.y1 * S), 1, 12) / S });
    }
    return res;
  };

  /** Fractions and short formulas: one offset from every label that puts all the cuts in blank rows. */
  const evenCuts = async (boxes: Box[]): Promise<Box[] | null> => {
    const S = CROP_SCALE, res: Box[] = [], median = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1];
    const gaps = boxes.slice(1).flatMap((b, i) => b.page === boxes[i].page ? [(b.y0 - boxes[i].y0) * S] : []); if (!gaps.length) return null;
    const rest = gaps.slice(1); if (rest.length > 1 && Math.max(...rest) > Math.min(...rest) * 1.3) return null; // uneven heights: a shared offset would cut wrongly
    const G = median(gaps), x0 = Math.max(...boxes.map(b => b.labelX1!)) + 1;
    for (const page of new Set(boxes.map(b => b.page))) {
      const src = await get(page), L = boxes.filter(b => b.page === page).map(b => b.y0 * S), x = x0 * S | 0, w = Math.max(4, src.width * 0.62 - x | 0), H = src.height;
      const d = src.getContext('2d').getImageData(x, 0, w, H).data, ink = new Uint8Array(H), room = new Uint8Array(H);
      for (let y = 0; y < H; y++) for (let k = y * w * 4, e = k + w * 4; k < e; k += 4) if (Math.min(d[k], d[k + 1], d[k + 2]) < 150) { ink[y] = 1; break; }
      const reach = (y: number, dir: number) => { let n = 0; while (n < 9 && y + dir * n >= 0 && y + dir * n < H && !ink[y + dir * n]) n++; return n; };
      for (let y = 0; y < H; y++) room[y] = Math.min(reach(y, -1), reach(y, 1));
      const n = L.length, least = Math.min(G, ...L.slice(1).map((y, i) => y - L[i])), label = 9 * S; let best = -1e9, pick: number[] | null = null;
      for (let t = 0; t <= least - label; t++) for (const c of [[...L.map(y => y - t), L[n - 1] + G - t], [L[0] - G + label + t, ...L.map(y => y + label + t)]]) {
        const at = c.map(y => Math.round(Math.min(H - 1, Math.max(0, y)))), r = at.map(y => room[y]), score = r.reduce((p, v) => p + (v ? v : -20), 0) - t * 0.02;
        if (score > best) { best = score; pick = r.every(v => v > 0) ? at : null; }
      }
      if (!pick) return null;
      for (let i = 0; i < n; i++) res.push({ page, x0, x1: src.width * 0.62 / S, y0: pick[i] / S, y1: pick[i + 1] / S });
    }
    return res;
  };

  /** Response sheets centre each picture option on its "1." label. Grow outwards from the label to blank rows about
   *  as far above as below. Returns null when a figure runs over a page edge or into its neighbour. */
  const optionCuts = async (boxes: Box[]): Promise<Box[] | null> => {
    const S = CROP_SCALE, res: Box[] = [], x0 = Math.max(...boxes.map(b => b.labelX1!)) + 1;
    const gaps = boxes.slice(1).flatMap((b, i) => b.page === boxes[i].page ? [b.y0 - boxes[i].y0] : []).sort((a, b) => a - b);
    if (gaps.length && gaps[gaps.length >> 1] < 40) return evenCuts(boxes);
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i], src = await get(b.page), x = x0 * S | 0, w = Math.max(4, src.width * 0.54 - x | 0), H = src.height, mid = (b.y0 + 4.5) * S;
      const prev = boxes[i - 1]?.page === b.page ? boxes[i - 1].y0 * S : H * 0.075, next = boxes[i + 1]?.page === b.page ? (boxes[i + 1].y0 + 8) * S : H * 0.985;
      const from = Math.max(0, prev | 0), to = Math.min(H, Math.ceil(next)), d = src.getContext('2d').getImageData(x, from, w, to - from).data;
      const ink = (y: number) => { if (y < from || y >= to) return true; for (let k = (y - from) * w * 4, e = k + w * 4; k < e; k += 4) if (Math.min(d[k], d[k + 1], d[k + 2]) < 150) return true; return false; };
      const edges = (dir: number) => { const out: { h: number; room: number }[] = []; for (let h = Math.round(6 * S); ; h++) { const y = Math.round(mid) + dir * h; if (y < from || y >= to) return out; if (ink(y)) continue; let n = 1; while (y + dir * n >= from && y + dir * n < to && !ink(y + dir * n)) n++; out.push({ h, room: n }); h += n; } };
      let best = 1e9, cut: [number, number] | null = null;
      for (const u of edges(-1)) for (const v of edges(1)) { const c = Math.abs(u.h - v.h) + 0.15 * (u.h + v.h) - 0.8 * Math.min(u.room, v.room, 6); if (c < best) { best = c; cut = [u.h + Math.min(u.room - 1, 3), v.h + Math.min(v.room - 1, 3)]; } }
      if (!cut || Math.abs(cut[0] - cut[1]) > 14 * S) return null;
      const box = { page: b.page, x0, x1: src.width * 0.54 / S, y0: (Math.round(mid) - cut[0]) / S, y1: (Math.round(mid) + cut[1]) / S }, last = res[res.length - 1];
      if (last?.page === b.page && last.y1 > box.y0 + 3) return null;
      res.push(box);
    }
    return res;
  };

  const out: IngestResult['questions'] = [];
  for (const q of parsed) {
    const r: IngestResult['questions'][number] = { ...q };
    // On response sheets the right option is printed in green. "Chosen Option" is only what that candidate picked.
    if (sheet && q.answer === null && q.optionBoxes.length) {
      const green: number[] = [];
      for (const b of q.optionBoxes) green.push(greenInk(await get(b.page), { ...b, x0: b.x0 - 24, y1: Math.min(b.y1, b.y0 + 30) }));
      const top = Math.max(...green), i = green.indexOf(top), rest = Math.max(...green.filter((_, k) => k !== i));
      if (top > 14 && rest < top * 0.35) { r.answer = i; r.answerFrom = 'colour'; }
    }
    if (q.needsImage || scanned) {
      const blank = q.options.every((o, i) => o === 'ABCDE'[i]), part = q.partBlank && !blank; // some options are pictures and some are words: neither way of showing them would be complete
      if (sheet) {
        const cuts = blank && q.optionBoxes.length ? await optionCuts(q.optionBoxes) : null;
        const stem = q.stemRegion.map(b => ({ ...b, x0: q.startX - 2, x1: b.x1 * 0.92 }));
        const last = stem[stem.length - 1], first = cuts?.[0];
        if (last && first && last.page === first.page) last.y1 = Math.max(last.y0 + 8, first.y0 - 1);
        if (part) r.options = r.options.map((_, i) => 'ABCDE'[i]);
        else if (!blank || cuts) r.image = await crop(stem);
        if (cuts) { r.optionImages = []; for (const b of cuts) r.optionImages.push(await crop([b]) ?? ''); }
      } else r.image = await crop(scanned ? await blankEdges([...(q.contextRegion ?? []), ...q.region]) : [...(q.contextRegion ?? []), ...q.region]);
    }
    out.push(r);
  }
  for (const c of cache.values()) c.width = 1;
  return out;
}

function greenInk(c: Canvas2D, b: Box): number {
  const x = Math.max(0, b.x0 * CROP_SCALE | 0), y = Math.max(0, b.y0 * CROP_SCALE | 0), w = Math.min(c.width - x, (b.x1 - b.x0) * CROP_SCALE | 0), h = Math.min(c.height - y, (b.y1 - b.y0) * CROP_SCALE | 0);
  if (w < 1 || h < 1) return 0;
  const d = c.getContext('2d').getImageData(x, y, w, h).data; let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 90 && d[i + 1] > d[i] + 45 && d[i + 1] > d[i + 2] + 45) n++;
  return n;
}

function trim(c: Canvas2D, env: Env): Canvas2D | null {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4] < 170) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0 || y1 <= y0) return null;
  x0 = Math.max(0, x0 - 6); y0 = Math.max(0, y0 - 4); const w = Math.min(c.width - x0, x1 - x0 + 12), h = Math.min(c.height - y0, y1 - y0 + 8), o = env.createCanvas(w, h);
  o.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h); return o;
}
