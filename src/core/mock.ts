import type { Paper, Question } from './types.ts';
import type { Exam, Section } from './patterns.ts';
import { TOPICS, subjectOf, topicName } from './taxonomy.ts';
import { makeFresh, GENERATORS } from './generators.ts';
import { needsPassage } from './parser.ts';

export interface MockOptions { /** 'real' and 'weak' make full papers, the others a test on one part (focus.ts) */ mode: 'real' | 'weak' | 'subject' | 'syllabus' | 'chapter'; borrow: boolean; fresh: boolean; scale?: number; /** exact questions for each topic, in place of the exam's mix */ quota?: Map<string, number> }
export interface MockSection { name: string; marks: number; neg: number; minutes?: number; ids: string[]; wanted: number }
export interface Mock { id: string; examId: string; examName: string; minutes: number; sections: MockSection[]; fresh: Question[]; createdAt: number; mode: string; short: { section: string; missing: number }[]; mix: { own: number; other: number; fresh: number; seen: number } }
export interface TopicStat { right: number; total: number }
export type History = { seen: Map<string, number>; topics: Map<string, TopicStat> };

export const same = (q: Question) => (q.text + '|' + q.options.join('|') + (q.text.length < 25 ? (q.context ?? '').slice(0, 40) + (q.image?.length ?? '') : '')).toLowerCase().replace(/[^\p{L}\d]+/gu, '');
/** Good enough to put in front of someone: it has an answer and everything needed to solve it. */
export function usable(q: Question): boolean {
  if (q.answer === null && q.numeric === undefined) return false;
  const letters = q.options.every((o, i) => o.trim().toUpperCase() === 'ABCDE'[i]);
  if ((q.needsImage || letters || q.text.trim().length < 4) && !q.image && (q.text.trim().length < 4 && !q.context || letters && !/\([a-d]\)/i.test(q.text))) return false;
  if (q.options.some(o => !o.trim()) && !q.optionImages?.length) return false;
  if (needsPassage(q) || (q.topic === 'comprehension' && (q.context?.length ?? 0) < 250 && q.text.length < 400)) return false;
  return !q.options.some(o => o.length > 420);
}
const fits = (s: Section, topic?: string) => !!topic && (s.topics ? s.topics.includes(topic) : s.subjects.includes(subjectOf(topic)!));

/** How much of a section each topic takes, from every paper of the exam. Newer papers count for more. */
export function topicShares(section: Section, qs: Question[], years: Map<string, number | null>): { topic: string; share: number; count: number }[] {
  const latest = Math.max(0, ...[...years.values()].map(y => y ?? 0)), w = new Map<string, number>(), c = new Map<string, number>(); let tot = 0;
  for (const q of qs) if (years.has(q.paperId) && fits(section, q.topic)) { const y = years.get(q.paperId), k = 0.8 ** (y ? latest - y : 6); w.set(q.topic!, (w.get(q.topic!) ?? 0) + k); c.set(q.topic!, (c.get(q.topic!) ?? 0) + 1); tot += k; }
  const all = TOPICS.filter(t => fits(section, t.id));
  if (!tot) return all.map(t => ({ topic: t.id, share: 1 / all.length, count: 0 }));
  return [...w].map(([topic, v]) => ({ topic, share: v / tot, count: c.get(topic)! })).sort((a, b) => b.share - a.share);
}
export function learnedCounts(exam: Exam, papers: Paper[], qs: Question[]): number[] {
  const base = exam.sections.map(s => s.count); if (!exam.learnCounts) return base;
  const recent = papers.filter(p => p.examId === exam.id && p.year && p.questionCount > 80).sort((a, b) => b.year! - a.year!).slice(0, 9); if (recent.length < 2) return base;
  const ids = new Set(recent.map(p => p.id)), n = exam.sections.map(s => qs.filter(q => ids.has(q.paperId) && fits(s, q.topic)).length), total = base.reduce((a, b) => a + b, 0), sum = n.reduce((a, b) => a + b, 0);
  return sum ? spread(n.map(x => x / sum), total) : base;
}
/** Largest remainder rounding, with an optional shuffle so two mocks differ like two shifts do. */
export function spread(shares: number[], total: number, r?: () => number): number[] {
  const raw = shares.map(s => s * total), out = raw.map(Math.floor); let left = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => ({ i, k: (v - Math.floor(v)) * (r ? 0.4 + r() : 1) })).sort((a, b) => b.k - a.k);
  for (let k = 0; left > 0 && order.length; k = (k + 1) % order.length) { out[order[k].i]++; left--; }
  return out;
}

export function buildMock(exam: Exam, papers: Paper[], qs: Question[], hist: History, opt: MockOptions, r: () => number = Math.random): Mock {
  const years = new Map(papers.filter(p => p.examId === exam.id).map(p => [p.id, p.year])), used = new Set<string>(), fresh: Question[] = [], short: Mock['short'] = [], mix = { own: 0, other: 0, fresh: 0, seen: 0 };
  const pool = new Map<string, Question[]>(); for (const q of qs) if (q.topic && usable(q) && (years.has(q.paperId) || opt.borrow)) (pool.get(q.topic) ?? pool.set(q.topic, []).get(q.topic)!).push(q);
  const passages = new Map<string, Question[]>(), pkey = (q: Question) => (q.context?.length ?? 0) > 350 ? q.paperId + q.context!.slice(0, 80) : '';
  for (const l of pool.values()) for (const q of l) { const k = pkey(q); if (k) (passages.get(k) ?? passages.set(k, []).get(k)!).push(q); }
  const rank = (q: Question) => (hist.seen.has(q.id) ? 100 + (hist.seen.get(q.id)! - 1.5e12) / 1e12 : 0) + (years.has(q.paperId) ? 0 : 10) + (q.answerFrom === 'user' ? 0 : 0) + r() * 5;
  const counts = learnedCounts(exam, papers, qs), scale = opt.scale ?? 1;

  const sections = exam.sections.map((s, si): MockSection => {
    const want = Math.max(1, Math.round(counts[si] * scale)), chosen: Question[] = [];
    let shares = topicShares(s, qs, years);
    if (opt.mode === 'weak') { shares = shares.map(x => { const t = hist.topics.get(x.topic), acc = ((t?.right ?? 0) + 1) / ((t?.total ?? 0) + 2); return { ...x, share: x.share * (0.25 + 2 * (1 - acc)) }; }); const z = shares.reduce((a, x) => a + x.share, 0); shares.forEach(x => x.share /= z); }
    const take = (q: Question) => { const k = same(q); if (used.has(k) || used.has(q.id)) return false; used.add(k); used.add(q.id); chosen.push(q); if (q.source === 'fresh') { fresh.push(q); mix.fresh++; } else { if (hist.seen.has(q.id)) mix.seen++; if (years.has(q.paperId)) mix.own++; else mix.other++; } return true; };
    const fillTopic = (topic: string, n: number) => {
      let left = n; const list = (pool.get(topic) ?? []).map(q => ({ q, k: rank(q) })).sort((a, b) => a.k - b.k);
      const canMake = opt.fresh && !!GENERATORS[topic], unseen = list.filter(x => x.k < 100).length;
      const make = (m: number) => { for (let t = 0; t < m * 4 && m > 0; t++) { const q = makeFresh(topic, r); if (q && take(q)) { left--; m--; } } };
      // A third of generator topics is newly made, so practice does not become memory.
      if (canMake) make(Math.max(Math.round(n / 3), n - unseen));
      for (const { q } of list) {
        if (left <= 0) break; if (chosen.length >= want) break;
        const k = pkey(q);
        if (k) { const mates = passages.get(k)!.filter(m => m.topic === topic || fits(s, m.topic)).sort((a, b) => a.num - b.num); for (const m of mates) if (left > 0 && chosen.length < want && take(m)) left--; }
        else if (take(q)) left--;
      }
      if (left > 0 && canMake) make(left);
      return left;
    };
    if (opt.quota) for (const t of s.topics ?? []) fillTopic(t, opt.quota.get(t) ?? 0);
    else spread(shares.map(x => x.share), want, r).forEach((n, i) => { if (n) fillTopic(shares[i].topic, n); });
    // Topics that ran out hand their places to the section's other topics.
    for (const x of [...shares, ...TOPICS.filter(t => fits(s, t.id)).map(t => ({ topic: t.id }))]) { if (chosen.length >= want) break; fillTopic(x.topic, want - chosen.length); }
    if (chosen.length < want) short.push({ section: s.name, missing: want - chosen.length });
    return { name: s.name, marks: s.marks, neg: s.neg, minutes: s.minutes && Math.max(1, Math.round(s.minutes * scale)), ids: arrange(chosen, r).map(q => q.id), wanted: want };
  });
  return { id: 'm' + Date.now().toString(36), examId: exam.id, examName: exam.name, minutes: Math.max(1, Math.round(exam.minutes * scale)), sections, fresh, createdAt: Date.now(), mode: opt.mode, short, mix };
  function arrange(list: Question[], rnd: () => number) {
    // Papers keep a topic's questions together, and always a passage's questions.
    const groups = new Map<string, Question[]>(); for (const q of list) { const k = pkey(q) || q.topic!; (groups.get(k) ?? groups.set(k, []).get(k)!).push(q); }
    return [...groups.values()].map(g => ({ g, k: rnd() })).sort((a, b) => a.k - b.k).flatMap(x => x.g);
  }
}

export interface Response { choice: number | null; typed?: string; marked?: boolean; visited?: boolean; ms: number }
export interface Attempt { /** account that took it; empty when signed out */ owner?: string; /** marks when it ended, for devices without its papers */ summary?: ReturnType<typeof scoreAttempt>; id: string; mock: Mock; answers: Record<string, Response>; startedAt: number; finishedAt: number | null; left: number[]; section: number; at: number }
export interface Line { name: string; right: number; wrong: number; blank: number; score: number; max: number; lost: number; ms: number }
export const isRight = (q: Question, a?: Response): boolean | null => !a ? null : q.numeric !== undefined ? (a.typed?.trim() ? Math.abs(parseFloat(a.typed) - q.numeric) < 0.01 : null) : a.choice === null ? null : a.choice === q.answer;
export function scoreAttempt(at: Attempt, get: (id: string) => Question | undefined) {
  const topics = new Map<string, Line>();
  const blank = (name: string): Line => ({ name, right: 0, wrong: 0, blank: 0, score: 0, max: 0, lost: 0, ms: 0 }), total = blank('Total');
  const sections = at.mock.sections.map(s => {
    const line = blank(s.name);
    for (const id of s.ids) {
      const q = get(id); if (!q) continue; const a = at.answers[id], ok = isRight(q, a), t = topics.get(q.topic ?? '') ?? topics.set(q.topic ?? '', blank(topicName(q.topic))).get(q.topic ?? '')!;
      for (const l of [line, t, total]) { l.max += s.marks; l.ms += a?.ms ?? 0; if (ok === null) l.blank++; else if (ok) { l.right++; l.score += s.marks; } else { l.wrong++; l.score -= s.neg; l.lost += s.neg; } }
    }
    return line;
  });
  return { total, sections, topics: [...topics.entries()].map(([id, l]) => ({ id, ...l })) };
}
