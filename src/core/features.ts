/** Turns a question into numbers: hashed words and word pairs, plus a few facts about its shape. */
export const HASH = 4096, SHAPE = 20, INPUT = HASH + SHAPE;
export interface Sparse { i: number[]; v: number[] }
export interface TextQ { text: string; options?: string[]; context?: string }

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % HASH; };
const BOILER = /\b(?:choose|select) the (?:most |correct |best )?(?:appropriate |correct |suitable )?(?:answer|option|alternative)s?\b|the correct appropriate answer|from (?:among )?the (?:given )?(?:options|alternatives|following)|answer the (?:following )?questions? (?:given )?(?:below|that follow)?/gi;
export function words(s: string): string[] {
  return (s.toLowerCase().replace(BOILER, ' ').replace(/₹|rs\.?(?=\s*\d)/g, ' rupees ').replace(/\d+(?:[.,]\d+)*/g, ' 0 ').match(/[\p{L}\p{M}]+|0|[%√°θΩ∫?:=<>#$+×÷*/_]+/gu) ?? [])
    .map(w => /^[a-z]{5,}$/.test(w) ? w.replace(/(?:ing|ed|es|s|ly)$/, '') : w);
}
export function features(q: TextQ): Sparse {
  const m = new Map<number, number>(), add = (k: string, w: number) => { const h = hash(k); m.set(h, (m.get(h) ?? 0) + w); };
  const feed = (tokens: string[], w: number, tag = '') => tokens.forEach((x, i) => { add(tag + x, w); if (i) add(tag + tokens[i - 1] + ' ' + x, w * 0.8); });
  const opts = q.options ?? [], ctx = q.context ?? '', text = q.text;
  const lettersOnly = opts.length > 0 && opts.every(o => /^[a-e]?$/i.test(o.trim()));
  feed(words(text).slice(0, 90), 1); feed(words(ctx).slice(0, 28), 0.8);
  if (!lettersOnly) feed(opts.flatMap(o => words(o).slice(0, 6)), 0.35, 'o');
  let norm = 0; for (const v of m.values()) norm += v * v; norm = Math.sqrt(norm) || 1;
  const i: number[] = [], v: number[] = [];
  for (const [k, x] of m) { i.push(k); v.push(x / norm * 2.2); }
  const all = ctx.slice(0, 200) + ' ' + text, n = opts.length || 1, one = opts.filter(o => /^[\p{L}'-]+$/u.test(o.trim()) && o.trim().length > 1).length / n;
  const shape = [
    opts.filter(o => /\d/.test(o)).length / n, lettersOnly ? 1 : 0, lettersOnly ? 0 : one,
    opts.filter(o => /^[P-S1-9IVXA-F\s,–-]{4,}$/.test(o)).length / n, Math.min(1, words(text).length / 60),
    words(text).length <= 3 ? 1 : 0, ctx ? Math.min(1, ctx.length / 700) : 0, ctx.length > 350 ? 1 : 0,
    / ?::? ?.+/.test(text) && /\S\s*:\s*\S/.test(text) ? 0.7 : 0, /::/.test(text) ? 1 : 0, opts.filter(o => /\S\s*[:\-–]\s*\S/.test(o) && !/\d{2}/.test(o)).length / n,
    /(?:\d+\s*[,;]\s*){3}/.test(text) ? 1 : 0, /_{2,}/.test(all) ? 1 : 0, /\([a-dA-D]\)\s*\/|\/\s*\(?[a-dA-D]\)|no error/i.test(all + opts.join(' ')) ? 1 : 0,
    /^[^a-z]*[A-Z]{4,}[^a-z]*$/.test(text.trim()) ? 1 : 0, /[A-Z]{3,}.*(?:→|–|-|:|,)\s*[A-Z]{3,}/.test(text) ? 0.7 : 0,
    /[a-z]\)?\s*[+\-=×]\s*\d*[a-z]|[²³√]/.test(text) ? 1 : 0, /₹|\bRs\b/.test(all) ? 1 : 0, /^\s*(?:who|which|what|when|where|in which|the)\b/i.test(text) && !ctx ? 0.6 : 0,
    opts.length && Math.min(1, opts.reduce((a, o) => a + o.length, 0) / n / 70) || 0,
  ];
  shape.forEach((x, k) => { if (x) { i.push(HASH + k); v.push(x); } });
  return { i, v };
}
