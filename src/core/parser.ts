import type { Line, Box, PageInfo } from './types.ts';

export interface Parsed {
  num: number; text: string; context?: string; options: string[]; answer: number | null;
  answerFrom?: 'printed' | 'solution' | 'key' | 'colour'; explanation?: string; needsImage: boolean;
  /** page regions covering the stem + options, without any printed answer */
  region: Box[]; stemRegion: Box[]; optionBoxes: Box[]; optionCount: number; startX: number;
  /** heading of the section the question was printed under */
  section?: string;
  /** where the shared table or chart is printed */
  contextRegion?: Box[];
  /** an option was printed as a picture, so its letter stands in for it */
  partBlank?: boolean;
  /** lowest OCR confidence among its lines */
  conf?: number;
}

const Q_STRONG = /^(?:Q(?:ue(?:s(?:tion)?)?)?|प्रश्न|प्र)\s*[.\-:,]?\s*(?:No\s*\.?\s*)?(\d{1,3})(?!\s*(?:[-–—]|to|&|and)\s*\d)\s*[.):\-]*\s*(.*)$/i;
const Q_WEAK = /^(\d{1,3})\s*[.)]\s*(\S.*)$/;
const GROUP = /^(?:Q(?:ue)?s?\s*\.?|(?:General\s+)?Directions?|निर्देश)?\s*[:(\[]*\s*(?:for\s+)?(?:(?:Q(?:ue(?:stion)?)?s?|प्र)\s*\.?\s*(?:Nos?\s*\.?)?)?\s*(\d{1,3})\s*(?:-|–|—|to|से)\s*(\d{1,3})\s*[)\].:]*/i;
const CONTEXT = /^(?:Directions?\b|Instructions?\s*:|Comprehension\s*:|Read the (?:following|given) (?:passage|paragraph|information)|Study the (?:following|given)|In the following passage|निर्देश|In each problem, out of|(?:In|Out of|For) (?:each of |all )?the (?:following|given) (?:question|sentence|item|four|problem)|In each|(?:Choose|Select|Pick|Find|Fill|Complete|Identify|Spot)\b.{12,})/i;
const ANSWER = /^(?:Correct\s*(?:Option|Answer|Ans)|Ans(?:wer)?|सही\s*उत्तर|उत्तर)\s*(?:is\b)?\s*[.:\-–—=]*\s*(?:is\b)?\s*(?:Option\s*)?[(\[]?\s*([a-eA-E1-5])\s*[)\].]*(?=\s|$)/i;
const SOLUTION_LINE = /^(?:Sol(?:ution)?|Explanation|Exp|व्याख्या)\s*[.:\-]+\s*/i;
const TAIL_HEAD = /^(?:Solutions?|Answer\s*Keys?|Answers|Hints?\s*(?:and|&)\s*(?:Solutions?|Explanations?)|उत्तर\s*(?:माला|कुंजी))\s*[:.\-]*$/i;
const VISUAL = /underlin|in bold|\bfigures?\b|diagram|embedded|\bmirror\b|water image|following (?:image|map|graph|chart|table)|(?:bar|pie|line) (?:graph|chart)|given (?:table|chart|graph|image|below table)|paper is folded|\bdice\b|\bcube\b.*\bshown|रेखांकित|आकृति|चित्र|तालिका/i;

const letterIndex = (s: string) => /^[Il|]$/.test(s) ? 0 : /\d/.test(s) ? +s - 1 : s.toLowerCase().charCodeAt(0) - 97;

interface Mark { idx: number; at: number; end: number }
/** Find the last complete run of option labels: statements such as "1. … 2. …" come before the options. */
export function findOptions(body: string, caps = false): { stem: string; options: string[]; at: number } | null {
  const styles: [RegExp, (s: string) => number][] = [
    [/(?:^|[\s\n])\(\s*([a-e])\s*\)/g, s => letterIndex(s)],
    [/(?:^|[\s\n?.:)])\(\s*([a-e])\s*\)/g, s => letterIndex(s)],
    [/(?:^|[\s\n])\(\s*([A-E])\s*\)/g, s => letterIndex(s)],
    [/(?:^|[\s\n])\(\s*([1-5])\s*\)/g, s => letterIndex(s)],
    [/(?:^|\n| {3})\s*([1-5]|[Il|](?=\s*\.\s))\s*[.)](?!\d)/g, s => letterIndex(s)],
    [/(?:^|\n| {2,})\s*([a-e])\s*[.)]/g, s => letterIndex(s)],
    [/(?:^|\n| {2,})\s*([A-E])\s*[.)]/g, s => letterIndex(s)],
  ];
  const cands: Mark[][] = [];
  if (caps) styles.splice(0, styles.length, styles[2]);
  for (const [re, ix] of styles) {
    let marks: Mark[] = [...body.matchAll(re)].map(m => ({ idx: ix(m[1]), at: m.index! + (m[0].length - m[0].trimStart().length), end: m.index! + m[0].length }));
    // "(A) Both (A) and (R) are true": labels at the start of a line or column come first.
    if (caps) { const strict = marks.filter(m => m.at === 0 || body[m.at - 1] === '\n' || body.slice(m.at - 3, m.at) === '   '); if ([0, 1, 2, 3].every(k => strict.some(m => m.idx === k))) marks = strict; }
    for (let i = marks.length - 1; i >= 0; i--) {
      if (marks[i].idx !== 0) continue;
      const run = [marks[i]];
      for (let j = i + 1; j < marks.length; j++) if (marks[j].idx === run.length) run.push(marks[j]);
      if (run.length < 4) continue;
      cands.push(run); break;
    }
  }
  if (!cands.length && caps) return null;
  if (!cands.length) {
    // OCR often drops the space in "3. 45", which then looks like a decimal.
    const marks: Mark[] = [...body.matchAll(/(?:^|\n)\s*([1-5]|[Il|])\s*[.)]\s*/g)].map(m => ({ idx: letterIndex(m[1]), at: m.index! + (m[0].length - m[0].trimStart().length), end: m.index! + m[0].length }));
    for (let i = marks.length - 4; i >= 0; i--) if (marks[i].idx === 0 && marks[i + 1].idx === 1 && marks[i + 2].idx === 2 && marks[i + 3].idx === 3) { cands.push(marks.slice(i, i + 4)); break; }
    if (!cands.length) return null;
  }
  let best = cands.reduce((a, b) => b[0].at > a[0].at ? b : a);
  // "1. (i)-(A), (ii)-(B)" : labels nested inside line-start options are not the options themselves.
  const lineStart = (r: Mark[]) => r.every(m => m.at === 0 || body[m.at - 1] === '\n');
  for (const c of cands) if (c !== best && lineStart(c) && !lineStart(best) && c[0].at < best[0].at && c[c.length - 1].at > best[0].at) best = c;
  const options = best.map((m, i) => body.slice(m.end, best[i + 1]?.at ?? body.length).replace(/\s+/g, ' ').trim()).map(o => (o.match(/["”“]/g)?.length === 1 ? o.replace(/\s+["”]$/, '') : o));
  return { stem: body.slice(0, best[0].at).trim(), options, at: best[0].at };
}

/** Accepts "1. (b) 2. (c)", "1-b, 2-c", "Q1 B", "12 4" and grid layouts. */
export function parseAnswerKey(text: string): Map<number, number> {
  const out = new Map<number, number>();
  const re = /(?:^|[\s,;|])(?:Q(?:ue)?s?\s*\.?|S)?\s*(\d{1,3})\s*[.\-–:=)\]|]*\s*(?:Ans(?:wer)?\s*[.:\-]*)?\s*[(\[]?\s*([a-eA-E]|[1-5](?!\d))\s*[)\]]?(?=[\s,;|.]|$)/g;
  for (const m of text.matchAll(re)) { const n = +m[1]; if (n > 0 && !out.has(n)) out.set(n, letterIndex(m[2])); }
  return out;
}

interface Raw { num: number; lines: Line[]; from: number; context?: string; ansLine: number | null; answer: number | null; sol: string[]; section?: string; at: number[]; ctxAt?: number }

export function parsePaper(lines: Line[], pages: PageInfo[], responseSheet: boolean): Parsed[] {
  const strong = lines.filter(l => Q_STRONG.test(l.text)).length >= 5;
  // Everything after a "Solutions"/"Answer key" heading is read separately.
  let tailAt = lines.findIndex((l, i) => i > lines.length * 0.2 && TAIL_HEAD.test(l.text));
  if (tailAt < 0) tailAt = lines.findIndex((l, i) => i > lines.length * 0.2 && /^S\s*1\s*[.)]\s*Ans/i.test(l.text));
  const body = tailAt < 0 ? lines : lines.slice(0, tailAt), tail = tailAt < 0 ? [] : lines.slice(tailAt + (TAIL_HEAD.test(lines[tailAt].text) ? 1 : 0));

  const raws: Raw[] = []; const stops: number[] = [];
  let cur: Raw | null = null, last = 0, base = 0, section: string | undefined, opened = false;
  let ctx: { text: string[]; from: number; to: number; open: boolean; sub: boolean; at: number } | null = null;
  // In a paper that labels every option (A) to (D), a list numbered 1 to 4 is part of the question.
  const count = (re: RegExp) => lines.filter(l => !l.alt && re.test(l.text)).length, caps = count(/(?:^|\s)\(A\)/) > 15 && count(/(?:^|\s)\(D\)/) > 15 && count(/(?:^|\s)\(a\)/) < 5;
  const hasOptions = (r: Raw) => !!findOptions(r.lines.map(l => l.text).join('\n'), caps);

  for (let i = 0; i < body.length; i++) {
    let t = body[i].text;
    if (body[i].alt) { if (!body[i - 1]?.alt) stops.push(i); continue; }
    if (/^Section\s*:/i.test(t)) { section = t.replace(/^Section\s*:\s*/i, '').trim(); opened = true; if (responseSheet) { stops.push(i); ctx = null; cur = null; } continue; }
    if (/^SubQuestion\s*No/i.test(t)) { if (ctx) ctx.sub = true; stops.push(i); continue; }

    const g = t.match(GROUP), isRange = !!g && +g[2] > +g[1] && +g[2] - +g[1] < 40 && /^(?:Q|Dir|निर्)/i.test(t);
    const m = isRange ? null : t.match(Q_STRONG) ?? null;
    let num = 0, rest = '';
    if (responseSheet && /^Q\.#/.test(t)) { num = last + 1; rest = t.slice(3).trim(); }
    else if (m && (strong || +m[1] === last + 1)) { num = +m[1] + base; if (opened && num <= last) { base = last; num = +m[1] + base; } rest = m[2]; }
    else if (!strong) {
      const w = t.match(Q_WEAK);
      if (w && +w[1] > last && +w[1] <= last + 3 && (!cur || +w[1] > 5 || hasOptions(cur) || (caps && +w[1] === last + 1 && (body[i].page !== body[cur.from].page || body[i].col !== body[cur.from].col))) ) { num = +w[1]; rest = w[2]; }
    }
    const alone = !num && caps && cur ? t.match(/^(\d{1,3})\s*[.)]$/) : null; if (alone && +alone[1] === last + 1 && (last > 5 || hasOptions(cur!))) num = last + 1; // the first line was read apart from its number
    if (num) {
      stops.push(i); opened = false;
      if (ctx) {
        // "answer Question Nos. 4, 5 and 6" says which questions the passage belongs to.
        const said = ctx.open && !ctx.to ? ctx.text.slice(0, 4).join(' ').match(/Q(?:uestions?|s)?\s*\.?\s*Nos?\s*\.?\s*(\d{1,3}(?:\s*(?:,|and|to|&|[-–—])\s*\d{1,3})*)/i) : null;
        if (said) { const n = said[1].match(/\d+/g)!.map(Number); if (n.at(-1)! >= num && n.at(-1)! < num + 12) { ctx.from = n[0]; ctx.to = n.at(-1)!; } }
        ctx.open = false; if (!ctx.from) ctx.from = num;
        // On response sheets every question that belongs to a passage carries its own "SubQuestion No" line.
        if ((ctx.to && num > ctx.to) || (!ctx.to && num > ctx.from + 5) || (responseSheet && !ctx.sub)) ctx = null; else ctx.sub = false;
      }
      cur = { num, from: i, lines: [{ ...body[i], text: rest }], context: ctx?.text.join('\n').trim() || undefined, ansLine: null, answer: null, sol: [], section, at: [i], ctxAt: ctx?.at };
      raws.push(cur); last = num; continue;
    }
    if (isRange || (CONTEXT.test(t) && !(caps && cur && /^(?:Select|Choose|Identify|Find) the (?:in)?correct (?:answer|option|code|statement|chrono|sequence|order|match|pair)/i.test(t)) && (!cur || cur.ansLine !== null || hasOptions(cur)))) {
      stops.push(i);
      const follows = ctx?.open && !isRange;
      if (follows) ctx!.text.push(t);
      else ctx = { text: [isRange ? t.replace(GROUP, '').trim() : t], from: isRange ? +g![1] : 0, to: isRange ? +g![2] : 0, open: true, sub: false, at: i };
      cur = null; continue;
    }
    if (ctx?.open) { ctx.text.push(t); continue; }
    if (!cur) continue;
    if (responseSheet) t = t.replace(/^Ans\s+(?=1\s*\.)/, '').replace(/^Ans$/, '');
    else {
      const a = t.match(ANSWER);
      if (a && cur.ansLine === null) { cur.ansLine = i; cur.answer = letterIndex(a[1]); const more = t.slice(a[0].length).trim(); if (more) cur.sol.push(more); continue; }
      if (cur.ansLine !== null) { cur.sol.push(t.replace(SOLUTION_LINE, '')); continue; }
      if (SOLUTION_LINE.test(t)) { cur.ansLine = i; cur.sol.push(t.replace(SOLUTION_LINE, '')); continue; }
    }
    if (t) { cur.lines.push({ ...body[i], text: t }); cur.at.push(i); }
  }
  if (caps) splitJoined(raws, stops, pages);

  const solutions = readTail(tail, raws.length);
  const seenNums = new Map<number, number>();
  const out: Parsed[] = [];
  for (const r of raws) {
    const text = r.lines.map(l => l.text).join('\n').trimEnd();
    const found = findOptions(text, caps);
    const lastLine = r.lines[r.lines.length - 1];
    const nextStop = stops.find(s => s > r.from) ?? body.length;
    // Options that could not be read may lie below a line taken for the second language, so show everything up to the next question.
    const endAt = r.ansLine ?? (caps && !found ? raws[raws.indexOf(r) + 1]?.from ?? body.length : nextStop);
    const region = regionOf(body[r.from], body[endAt] ?? (tail[0] && endAt === body.length ? lines[tailAt] : undefined), lastLine, pages);

    let options = found?.options ?? [], stem = (found?.stem ?? text).replace(/[ \t]+/g, ' ').trim();
    let optionBoxes: Box[] = [], stemRegion = region;
    if (found) {
      const starts: Line[] = []; let pos = 0, k = 0;
      const offs = optionOffsets(text, options.length, found.at);
      for (const l of r.lines) { while (k < offs.length && offs[k] < pos + l.text.length + 1) { starts.push(l); k++; } pos += l.text.length + 1; }
      if (starts.length === options.length) {
        stemRegion = regionOf(body[r.from], starts[0], r.lines[Math.max(0, r.lines.indexOf(starts[0]) - 1)], pages);
        if (new Set(starts).size === starts.length) optionBoxes = starts.map((s, n) => {
          const nx = starts[n + 1]; const sameCol = nx && nx.page === s.page && nx.col === s.col;
          const bottom = sameCol ? nx.y0 - 1 : region.filter(b => b.page === s.page).at(-1)?.y1 ?? s.y1 + 4;
          return { page: s.page, x0: s.x0, y0: s.y0 - 2, x1: colRight(pages[s.page - 1], s.col), y1: Math.max(bottom, s.y1 + 3), labelX1: s.x1 };
        });
      }
    }
    const blank = options.length > 0 && options.filter(o => !o || /^[a-eA-E]$/.test(o) && !/\([a-dA-D]\)/.test(stem)).length >= 2;
    const optionCount = options.length || 4, partBlank = blank && options.some(o => !o) || undefined;
    if (!options.length) options = ['A', 'B', 'C', 'D'];
    else if (blank) options = options.map((o, i) => o || 'ABCDE'[i]);
    const needsImage = !found || blank || VISUAL.test(stem + ' ' + (r.context ?? '').slice(0, 400)) || /[\uE000-\uF8FF\uFFFD]/.test(text) || stem.length < 4;

    const sol = solutions.get(r.num);
    let answer = r.answer, answerFrom: Parsed['answerFrom'] = r.answer !== null ? 'printed' : undefined, explanation = r.sol.join('\n').trim() || undefined;
    if (answer === null && sol) { answer = sol.answer; answerFrom = sol.text ? 'solution' : 'key'; explanation = sol.text || undefined; }
    if (answer !== null && answer >= options.length) { answer = null; answerFrom = undefined; }
    const p: Parsed = { num: r.num, text: stem, context: r.context, options, answer, answerFrom, explanation, needsImage, region, stemRegion, optionBoxes, optionCount, startX: body[r.from].x0, section: r.section, partBlank, contextRegion: caps && r.ctxAt !== undefined && r.context && /\b(?:table|chart|graph|diagram|figure)\b/i.test(r.context.slice(0, 300)) ? regionOf(body[r.ctxAt], body[raws.find(o => o.ctxAt === r.ctxAt)!.from], body[r.from], pages) : undefined, conf: Math.min(...r.lines.map(l => l.conf ?? 100)) };
    const dup = seenNums.get(r.num);
    if (dup !== undefined) { if (out[dup].text.length < 8 && stem.length > 8) out[dup] = p; else if (found && stem !== out[dup].text) out.push(p); continue; }
    seenNums.set(r.num, out.length); out.push(p);
  }
  linkPassages(out);
  return out;
}

/** When a scan loses a question number, that question ends up inside the one before it: two full sets of (A) to (D), and a number missing after it. */
function splitJoined(raws: Raw[], stops: number[], pages: PageInfo[]) {
  for (let k = 0; k < raws.length; k++) {
    const r = raws[k], next = raws[k + 1]?.num ?? r.num + 1; if (next <= r.num + 1 || r.ansLine !== null) continue;
    let want = 0, end = -1, again = -1;
    for (let j = 0; j < r.lines.length && again < 0; j++) for (const m of r.lines[j].text.matchAll(/(?:^|\s{3})\(([A-D])\)/g)) {
      const c = m[1].charCodeAt(0) - 65; if (end < 0) { if (c === want && ++want === 4) end = j; } else if (c === 0 && j > end) { again = j; break; }
    }
    if (again < end + 2 || !['B', 'D'].every(c => r.lines.slice(again).some(l => l.text.includes(`(${c})`)))) continue;
    const gap = (j: number) => { const a = r.lines[j - 1], b = r.lines[j]; return a.page === b.page && a.col === b.col ? b.y0 - a.y1 : pages[b.page - 1].height; };
    let cut = end + 1; for (let j = end + 2; j < again; j++) if (gap(j) > gap(cut) * 1.6 + 2) cut = j;
    const lines = r.lines.splice(cut), at = r.at.splice(cut); lines[0].text = lines[0].text.replace(/^[^A-Za-z“‘"'(]{1,7}/, '');
    raws.splice(k + 1, 0, { ...r, num: r.num + 1, lines, at, from: at[0], context: undefined, ctxAt: undefined }); stops.push(at[0]); stops.sort((a, b) => a - b);
  }
}

function optionOffsets(text: string, n: number, first: number): number[] {
  const offs = [first], lead = text.slice(first).match(/^[\s(]*([a-eA-E1-5Il|])/)?.[1] ?? 'a', base = lead.charCodeAt(0), paren = /^\s*\(/.test(text.slice(first));
  for (let i = 1; i < n; i++) {
    const c = String.fromCharCode((/[Il|]/.test(lead) ? 49 : base) + i), re = paren ? new RegExp(`\\(\\s*${c}\\s*\\)`) : new RegExp(`(?:^|\\n| {2,})\\s*${c}\\s*[.)]`);
    const from = offs[i - 1] + 1, m = text.slice(from).match(re); if (!m) return [];
    offs.push(from + m.index! + (m[0].length - m[0].trimStart().length));
  }
  return offs;
}

const colLeft = (p: PageInfo, col: number) => p.cols === 2 && col === 1 ? p.mid : 0;
const colRight = (p: PageInfo, col: number) => p.cols === 2 && col === 0 ? p.mid : p.width;

/** From the question's first line down to the next boundary, following column and page breaks. */
function regionOf(start: Line, stop: Line | undefined, lastText: Line, pages: PageInfo[]): Box[] {
  const boxes: Box[] = []; let page = start.page, col = start.col, y = start.y0 - 3;
  for (let guard = 0; guard < 5; guard++) {
    const p = pages[page - 1], here = stop && stop.page === page && stop.col === col, bottom = here ? stop!.y0 - 2 : p.height * 0.935;
    if (bottom - y > 6) boxes.push({ page, x0: colLeft(p, col), x1: colRight(p, col), y0: Math.max(0, y), y1: bottom });
    if (here || !stop) break;
    if (col + 1 < p.cols) col++; else { page++; col = 0; }
    if (page > pages.length || page > stop.page || (page === stop.page && col > stop.col)) break;
    y = pages[page - 1].height * 0.065;
    // The next question starts right at the top, so nothing continues here.
    if (stop.page === page && stop.col === col && stop.y0 < pages[page - 1].height * 0.12) break;
    if (guard >= 2 && page > lastText.page) break;
  }
  return boxes;
}

function readTail(tail: Line[], expected: number): Map<number, { answer: number; text: string }> {
  const out = new Map<number, { answer: number; text: string }>();
  if (!tail.length) return out;
  const re = /^(?:S|Q(?:ue)?|Sol)?\s*\.?\s*(\d{1,3})\s*[.):\-]*\s*Ans(?:wer)?\s*[.:\-]*\s*\(?\s*([a-eA-E1-5])\s*\)?\s*(.*)$/i;
  let cur: { answer: number; text: string } | null = null;
  for (const l of tail) {
    const m = l.text.match(re);
    if (m) { cur = { answer: letterIndex(m[2]), text: m[3] }; if (!out.has(+m[1])) out.set(+m[1], cur); }
    else if (cur) cur.text += (cur.text ? '\n' : '') + l.text.replace(SOLUTION_LINE, '');
  }
  if (out.size >= Math.min(5, expected * 0.3)) return out;
  out.clear();
  for (const [n, a] of parseAnswerKey(tail.map(l => l.text).join('\n'))) out.set(n, { answer: a, text: '' });
  return out;
}

const NEEDS_PASSAGE = /\b(?:the|this|given|above) passage\b|according to the (?:author|writer|passage)|\bthe (?:author|writer)(?:'s|’s)?\b.*\b(?:passage|suggest|feel|tone|mean|think|concern|impl)|blank\s*(?:number|no\.?)?\s*\(?\s*(?:\d|[ivxXYZ]{1,3}|[A-E])\b/i;
export const needsPassage = (q: { text: string; context?: string }) => NEEDS_PASSAGE.test(q.text) && (q.context?.length ?? 0) < 250 && q.text.length < 400;
/** Some papers print the passage inside its first question. Share it with the questions that follow. */
function linkPassages(qs: Parsed[]) {
  let host: Parsed | null = null, used = 0;
  for (const q of qs) {
    const long = q.text.length > 420 && /passage|following paragraph|deleted/i.test(q.text.slice(0, 260));
    if (long) { host = q; used = 0; continue; }
    if (host && q.num - host.num <= 7 && needsPassage(q)) { q.context = host.text; used++; }
    else if (host && q.num - host.num > 7) host = null;
  }
}
