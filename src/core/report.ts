import { scoreAttempt, type Attempt } from './mock.ts'; import type { Question } from './types.ts'; import { SUBJECTS, subjectOf } from './taxonomy.ts';
export type Period = 'day' | 'week' | 'month';
export type Summary = ReturnType<typeof scoreAttempt>;
export interface Tally { right: number; wrong: number; blank: number; score: number; max: number; ms: number; tests: number }
export interface Row { name: string; right: number; tried: number; seen: number }
export interface Report { start: Date; end: Date; now: Tally; before: Tally; bars: { label: string; full: string; tried: number; right: number }[]; subjects: Row[]; topics: Row[]; tests: { a: Attempt; s: Summary }[] }
/** Local-time range that holds the date. Weeks start on Monday. */
export function range(p: Period, at: Date): [Date, Date] {
  const y = at.getFullYear(), m = at.getMonth(), d = at.getDate();
  if (p === 'day') return [new Date(y, m, d), new Date(y, m, d + 1)]; if (p === 'month') return [new Date(y, m, 1), new Date(y, m + 1, 1)];
  const k = d - (at.getDay() + 6) % 7; return [new Date(y, m, k), new Date(y, m, k + 7)];
}
export const shift = (p: Period, at: Date, n: number): Date => { const [s] = range(p, at); return p === 'day' ? new Date(s.getFullYear(), s.getMonth(), s.getDate() + n) : p === 'week' ? new Date(s.getFullYear(), s.getMonth(), s.getDate() + 7 * n) : new Date(s.getFullYear(), s.getMonth() + n, 1); };
/** Live marks when every question is on this device, otherwise the marks saved when the test ended. */
export function summaryOf(a: Attempt, get: (id: string) => Question | undefined): Summary { return a.summary && a.mock.sections.some(s => s.ids.some(id => !get(id))) ? a.summary : scoreAttempt(a, get); }
export function buildReport(attempts: Attempt[], p: Period, at: Date, find: (a: Attempt) => (id: string) => Question | undefined, examId = ''): Report {
  const [start, end] = range(p, at), [ps, pe] = range(p, shift(p, at, -1)), within = (s: Date, e: Date) => attempts.filter(a => a.finishedAt && a.finishedAt >= +s && a.finishedAt < +e && (!examId || a.mock.examId === examId)).sort((x, y) => x.finishedAt! - y.finishedAt!).map(a => ({ a, s: summaryOf(a, find(a)) }));
  const tests = within(start, end), add = (l: typeof tests): Tally => l.reduce((t, { s: { total: x } }) => ({ right: t.right + x.right, wrong: t.wrong + x.wrong, blank: t.blank + x.blank, score: t.score + x.score, max: t.max + x.max, ms: t.ms + x.ms, tests: t.tests + 1 }), { right: 0, wrong: 0, blank: 0, score: 0, max: 0, ms: 0, tests: 0 });
  const subs = new Map<string, Row>(), tops = new Map<string, Row>(), put = (m: Map<string, Row>, name: string, x: { right: number; wrong: number; blank: number }) => { const r = m.get(name) ?? m.set(name, { name, right: 0, tried: 0, seen: 0 }).get(name)!; r.right += x.right; r.tried += x.right + x.wrong; r.seen += x.right + x.wrong + x.blank; };
  for (const { s } of tests) for (const t of s.topics) { put(tops, t.name, t); const k = subjectOf(t.id); put(subs, k ? SUBJECTS[k] : 'Not sorted', t); }
  const bars: Report['bars'] = [];
  if (p === 'day') tests.forEach(({ a, s: { total: t } }, i) => bars.push({ label: `Test ${i + 1}, ${new Date(a.finishedAt!).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`, full: a.mock.examName, tried: t.right + t.wrong, right: t.right }));
  else for (let d = new Date(start); d < end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) { const n = +new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), l = add(tests.filter(t => t.a.finishedAt! >= +d && t.a.finishedAt! < n)); if (p === 'week' || l.tests) bars.push({ label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }), full: `${l.tests} ${l.tests === 1 ? 'test' : 'tests'}`, tried: l.right + l.wrong, right: l.right }); }
  return { start, end, now: add(tests), before: add(within(ps, pe)), bars, subjects: [...subs.values()].sort((a, b) => b.seen - a.seen), topics: [...tops.values()], tests };
}
