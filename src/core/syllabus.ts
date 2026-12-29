import type { Paper, Question } from './types.ts'; import { learnedCounts, same, topicShares, usable } from './mock.ts'; import type { Exam } from './patterns.ts'; import { subjectOf } from './taxonomy.ts'; import { makeFresh } from './generators.ts'; import { LESSONS } from './lessons.ts';
export interface SyllabusTopic { id: string; /** questions expected in one full paper, or null when the app has no papers of this exam */ per: number | null }
export interface SyllabusSection { name: string; count: number; topics: SyllabusTopic[] }
const set = (s: string) => new Set(s.split(' ')), HIGHER = set('calculus vectors'), NDA = set('number-system algebra trigonometry vectors calculus probability data'), TRIG = set('SSC Railways Defence'), NO_TRIG = set('ssc-mts ssc-gd'), NOT_BANK = set('trigonometry analogy odd-one figures voice one-word');
/** Topic groups are wide, so parts that an exam type does not ask are left out unless its papers have them. */
function asked(e: Exam, listed: boolean, id: string) {
  if (listed || e.custom) return true; if (e.id === 'nda-maths') return NDA.has(id); if (HIGHER.has(id)) return false;
  if (e.group === 'Banking') return !NOT_BANK.has(id); return id !== 'trigonometry' || (TRIG.has(e.group) && !NO_TRIG.has(e.id));
}
export function syllabusOf(exam: Exam, papers: Paper[], qs: Question[]): SyllabusSection[] {
  const years = new Map(papers.filter(p => p.examId === exam.id).map(p => [p.id, p.year])), counts = learnedCounts(exam, papers, qs);
  return exam.sections.map((s, i) => {
    const real = topicShares(s, qs, years).filter(x => x.count), per = new Map(real.map(x => [x.topic, x.share * counts[i]])), all = topicShares(s, [], new Map()).map(x => x.topic).filter(id => (per.get(id) ?? 0) >= 0.2 || asked(exam, !!s.topics, id));
    return { name: s.name, count: counts[i], topics: all.map(id => ({ id, per: real.length ? per.get(id) ?? 0 : null })).sort((a, b) => (b.per ?? 0) - (a.per ?? 0)) };
  });
}
/** Questions to end a lesson with: the exam's own papers first, then other papers, new questions and the lesson's own. */
export function practiceFor(topic: string, exam: Exam, papers: Paper[], qs: Question[], n = 5, r: () => number = Math.random): Question[] {
  const own = new Set(papers.filter(p => p.examId === exam.id).map(p => p.id)), seen = new Set<string>(), out: Question[] = [], add = (q: Question) => { const k = same(q); if (out.length < n && !seen.has(k)) { seen.add(k); out.push(q); } };
  const mix = (l: Question[], rank: (q: Question) => number) => l.map(q => ({ q, k: rank(q) + r() })).sort((a, b) => a.k - b.k).map(x => x.q);
  for (const q of mix(qs.filter(q => q.topic === topic && q.numeric === undefined && usable(q) && (q.confidence ?? 1) >= 0.5), q => (own.has(q.paperId) ? 0 : 2) + (q.explanation ? 0 : 0.5))) { if (out.length >= n - (subjectOf(topic) === 'quant' ? 2 : 0)) break; add(q); }
  for (let i = 0; i < 12 && out.length < n; i++) { const q = makeFresh(topic, r); if (!q) break; add(q); }
  for (const q of mix(LESSONS[topic]?.checks ?? [], () => 0)) add(q);
  return out;
}
export interface Learned { at: number; tried: number; right: number; /** finished once with at least 80% right, or read when there was nothing to practise */ done: boolean }
export type LearnedMap = Record<string, Learned>;
/** Joins progress from two devices. The latest session counts, and a finished topic stays finished. */
export function mergeLearned(a: LearnedMap, b: LearnedMap): LearnedMap { const m = { ...a }; for (const [k, v] of Object.entries(b)) { const o = m[k]; m[k] = !o ? v : { ...(v.at > o.at ? v : o), done: v.done || o.done }; } return m; }
