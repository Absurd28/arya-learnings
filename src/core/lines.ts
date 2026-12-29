import type { Line, PageInfo } from './types.ts';

export interface Item { str: string; x: number; y: number; w: number; h: number; conf?: number }

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '–': '⁻', '+': '⁺', n: 'ⁿ', o: '°' };

/** Candidate details and per-question metadata printed on NTA/TCS response sheets. Never content. */
/** App-store badge and logo that OCR reads from page corners, e.g. "Addal247) GET Google ITON Play". */
const LOGO = /\s*(?:A\s?d\s?d?\s?a?[\w ]{0,5}\)?\s*(?:A\s+)?)?GET\s+Google\s+IT\s?ON(?:\s+Play)?|\s*Adda\s?247\s+Gi\b/g;
export const META = /^(?:Question\s*(?:ID|Type)\b|Option\s*\d\s*ID\b|Status\s*:|Chosen\s*Option\b|Marked\s*For\s*Review\b|Not\s*(?:Answered|Attempted|Visited)\b.{0,30}$|Answered$|Application\s*(?:Seq|No|Number)|Roll\s*(?:No|Number)|Hall\s*Ticket|Participant|Candidate(?:'|’)?s?\s*(?:Name|ID)|Test\s*(?:Cent(?:er|re)|Date|Time)\b|Post\s*Name|Registration\s*(?:No|Number)|Given\s*Answer\b|Note\s*:?\s*Options? shown in green)/i;

/** Response sheets with a narrow margin print "Q.12" and "Ans" one letter per line. */
function joinStacked(items: Item[]): Item[] {
  const out: Item[] = [];
  const real = items.filter(i => i.str.trim());
  for (let i = 0; i < real.length; i++) {
    const a = real[i], s = a.str.trim();
    const want = s === 'Q' ? /^\.?\d?$/ : s === 'A' ? /^[ns]$/ : null;
    if (want) {
      let j = i + 1, acc = s;
      while (j < real.length && want.test(real[j].str.trim()) && Math.abs(real[j].x + real[j].w / 2 - a.x - a.w / 2) < 5 && real[j].y > real[j - 1].y + 2) acc += real[j++].str.trim();
      if (/^Q\.\d*$/.test(acc) || acc === 'Ans') { out.push({ ...a, str: (acc === 'Q.' ? 'Q.#' : acc) + ' ' }); i = j - 1; continue; }
    }
    out.push(a);
  }
  return out;
}

export function buildLines(raw: Item[], page: number, width: number, height: number, sheet = false, columns?: 1 | 2): { lines: Line[]; info: PageInfo } {
  // Some PDFs fake bold by printing the same words twice in the same place.
  const twice = new Map<string, Item[]>(), once = raw.filter(i => { if (!i.str.trim()) return true; const l = twice.get(i.str); if (l?.some(o => Math.abs(o.x - i.x) < 1.2 && Math.abs(o.y - i.y) < 1.2)) return false; if (l) l.push(i); else twice.set(i.str, [i]); return true; });
  const items = joinStacked(once).filter(i => i.x > -5 && i.x < width + 5 && i.y > -5 && i.y < height + 5);
  items.sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: { y: number; h: number; items: Item[] }[] = [];
  for (const it of items) {
    let best: (typeof rows)[number] | null = null;
    for (let k = rows.length - 1; k >= 0 && k > rows.length - 5; k--) {
      const r = rows[k], tol = Math.max(r.h, it.h) * 0.45;
      if (Math.abs(r.y - it.y) <= tol && (!best || Math.abs(r.y - it.y) < Math.abs(best.y - it.y))) best = r;
    }
    if (best) { best.items.push(it); if (it.h > best.h) { best.h = it.h; best.y = it.y; } }
    else rows.push({ y: it.y, h: it.h, items: [it] });
  }

  // Scans: look for a blank gutter down the middle, so neighbouring columns are never read as one line.
  let gutter = 0; const words = items.filter(i => i.conf !== undefined && i.str.trim().length > 1);
  if (words.length > 60 && columns !== 1) {
    const over = (x: number) => words.reduce((n, w) => n + (w.x < x - 1 && w.x + w.w > x + 1 ? 1 : 0), 0); let best = 1e9;
    for (let x = width * 0.42; x < width * 0.58; x += 1.5) { const n = over(x) + over(x + 3) + over(x - 3) + Math.abs(x - width / 2) * 0.004; if (n < best) { best = n; gutter = x; } }
    const l = words.filter(w => w.x + w.w <= gutter).length, r = words.length - l; if (best > rows.length * (columns === 2 ? 0.5 : 0.12) || Math.min(l, r) < words.length * 0.2) gutter = 0;
  }
  interface Seg { text: string; x0: number; x1: number; y: number; h: number; c: number; n: number }
  const segs: Seg[] = [];
  for (const r of rows) {
    r.items.sort((a, b) => a.x - b.x);
    let cur: Seg | null = null;
    for (const it of r.items) {
      let s = it.str;
      if (it.h < r.h * 0.78 && it.y < r.y - r.h * 0.18 && /^[\d+\-–no]{1,3}$/.test(s.trim())) s = [...s.trim()].map(c => SUP[c] ?? c).join('');
      const gap: number = cur ? it.x - cur.x1 : 0;
      if (gutter && it.conf !== undefined && it.x + it.w > gutter - 8 && it.x < gutter + 8 && /^\W{1,3}\s*$/.test(it.str)) continue;
      if (cur && gap < r.h * 1.6 && !(gutter && gap > 5 && cur.x1 <= gutter + 2 && it.x >= gutter - 2)) {
        const space = gap > r.h * 0.14 && !/\s$/.test(cur.text) && !/^\s/.test(s);
        cur.text += (space ? ' ' : '') + s; cur.x1 = Math.max(cur.x1, it.x + it.w); cur.c += (it.conf ?? 100) * s.length; cur.n += s.length;
      } else { if (cur) segs.push(cur); cur = { text: s, x0: it.x, x1: it.x + it.w, y: r.y, h: r.h, c: (it.conf ?? 100) * s.length, n: s.length }; }
    }
    if (cur) segs.push(cur);
  }
  const clean = segs.map(s => ({ ...s, text: s.text.replace(/\s+/g, ' ').trim() })).filter(s => s.text && !META.test(s.text) && !/^[.'"`,:;|~_]$/.test(s.text) && !(sheet && /^(?:Ans|[Ans\d]|A n|n s)$/.test(s.text)));

  // Two columns: plenty of text on each side of the middle and almost none crossing it.
  const mid = gutter || width / 2;
  const cross = clean.filter(s => s.x0 < mid - 12 && s.x1 > mid + 12).length;
  const left = clean.filter(s => s.x1 <= mid + 12).length, right = clean.filter(s => s.x0 >= mid - 12).length;
  const starts = (side: boolean) => clean.filter(s => (s.x0 >= mid - 12) === side && /^(?:Q\S{0,4}\s*\d|\d{1,3}\s*[.)]\s*\S{2}|\(?[aA1]\s*[).])/.test(s.text)).length;
  // "(a) … (b)" on one row also leaves a gap in the middle, so the right side must start questions of its own.
  const two = columns === 1 ? false : columns === 2 && gutter ? left > 5 && right > 5 : left > 12 && right > 12 && cross < (left + right) * 0.08 && starts(true) >= 2 && starts(false) >= 2;

  const lines: Line[] = [];
  for (let col = 0; col < (two ? 2 : 1); col++) {
    const mine = two ? clean.filter(s => (s.x0 >= mid - 12 ? 1 : 0) === col) : clean;
    mine.sort((a, b) => a.y - b.y || a.x0 - b.x0);
    for (const s of mine) {
      const last = lines[lines.length - 1];
      if (last && last.page === page && last.col === col && Math.abs(last.y1 - s.y) < 1.5) {
        last.text += '   ' + s.text; last.x1 = Math.max(last.x1, s.x1); last.y0 = Math.min(last.y0, s.y - s.h); last.conf = Math.min(last.conf!, s.c / s.n);
      } else lines.push({ text: s.text, page, col, x0: s.x0, x1: s.x1, y0: s.y - s.h, y1: s.y, conf: s.c / s.n });
    }
  }
  return { lines, info: { width, height, cols: two ? 2 : 1, mid } };
}

/** Drop running headers, footers and page numbers. */
export function dropFurniture(lines: Line[], pages: PageInfo[]): Line[] {
  for (const l of lines) l.text = l.text.replace(LOGO, '').trimEnd();
  // Printed booklets open with a cover page of numbered instructions and a sample question.
  if (pages.length > 3) { const cover = new Set(lines.filter(l => /do\s*not\s*open\s*this\s*(?:test|question)?\s*booklet/i.test(l.text)).map(l => l.page)); lines = lines.filter(l => !cover.has(l.page)); }
  const seen = new Map<string, Set<number>>();
  const key = (l: Line) => l.text.replace(/\d+/g, '#').toLowerCase();
  const edge = (l: Line) => { const h = pages[l.page - 1].height; return l.y1 < h * 0.13 || l.y0 > h * 0.87; };
  for (const l of lines) if (edge(l)) { const k = key(l); if (!seen.has(k)) seen.set(k, new Set()); seen.get(k)!.add(l.page); }
  return lines.filter(l => {
    if (/^(?:page\s*[-–:]?\s*\d+(?:\s*(?:of|\/)\s*\d+)?|\d{1,3}\s*\|\s*page|[-–]\s*\d+\s*[-–])$/i.test(l.text)) return false;
    if (/(?:www\.|https?:)\S+.*\|/.test(l.text)) return false;
    if (!l.text.trim() || /google\s*play|get\s*it\s*on\b/i.test(l.text)) return false;
    if (/^(?:.{0,3}\bP\s?\.\s?T\s?\.\s?O\b.{0,3}|(?:space for )?rough work)$/i.test(l.text)) return false;
    if (/^\W{0,3}[A-Z]{3,6}\s?[-–—]\s?[I1lVi|]{1,3}\s?[-–—]\s?\d\d\s?[\/|]?\s?\d*/.test(l.text) && l.y0 > pages[l.page - 1].height * 0.7) return false;
    if (/^\d{1,3}$/.test(l.text) && l.y0 > pages[l.page - 1].height * 0.76 && l.x0 > pages[l.page - 1].width * 0.4) return false;
    if (!edge(l)) return true;
    if (/^(?:Correct\s*(?:Option|Answer)|Ans)/i.test(l.text)) return true;
    const n = seen.get(key(l))!.size;
    if (/^\(?[a-e1-5]\s*[).]/i.test(l.text) || /^Q/i.test(l.text)) return true;
    return !(n >= 3 && n > pages.length * 0.3) && !/^\d{1,3}$/.test(l.text);
  });
}
