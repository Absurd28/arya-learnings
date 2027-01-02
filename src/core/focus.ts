import type { Paper, Question } from './types.ts'; import type { Exam, Section } from './patterns.ts';
import { buildMock, learnedCounts, same, spread, usable, type Attempt, type History, type Mock } from './mock.ts';
import { syllabusOf } from './syllabus.ts'; import { GENERATORS } from './generators.ts'; import { LESSONS } from './lessons.ts'; import { SUBJECTS, subjectOf, topicName, type SubjectId } from './taxonomy.ts';
/** Short tests on one part of an exam: a whole subject, any topics of the syllabus, or a single chapter. */
export type Focus = 'subject' | 'syllabus' | 'chapter';
export const isFocus = (mode: string): mode is Focus => mode === 'subject' || mode === 'syllabus' || mode === 'chapter';
export interface Chapter { id: string; /** place of its section in the exam */ section: number; /** questions in one full paper, or an even share when the app has no papers */ weight: number; per: number | null }
export interface Subject { key: string; name: string; section: number; count: number; minutes: number; topics: string[] }
/** What an exam asks, worked out once from its papers. */
export interface Plan { exam: Exam; counts: number[]; chapters: Chapter[] }
export interface Sources { borrow: boolean; fresh: boolean }

export function planOf(exam: Exam, papers: Paper[], qs: Question[]): Plan {
  const seen = new Set<string>(), plan = syllabusOf(exam, papers, qs);
  // A topic can fit two sections (Computer in Delhi Police). It belongs to the narrower one.
  const order = plan.map((s, i) => ({ s, i })).sort((a, b) => a.s.topics.length - b.s.topics.length), out: Chapter[] = [];
  for (const { s, i } of order) for (const t of s.topics) if (!seen.has(t.id)) { seen.add(t.id); out.push({ id: t.id, section: i, per: t.per, weight: t.per ?? s.count / s.topics.length }); }
  return { exam, counts: learnedCounts(exam, papers, qs), chapters: out.sort((a, b) => a.section - b.section || b.weight - a.weight) };
}
const perQuestion = ({ exam, counts }: Plan, i: number) => { const s = exam.sections[i]; return s.minutes ? s.minutes / counts[i] : exam.minutes / counts.reduce((a, b) => a + b, 0); };
/** Sections that mix several subjects (UPSC CSAT, NDA General Knowledge) are split into them. */
export function subjectsOf(plan: Plan): Subject[] {
  const { exam, counts, chapters } = plan;
  return exam.sections.flatMap((s, i) => {
    const mine = chapters.filter(c => c.section === i), ids = [...new Set(mine.map(c => subjectOf(c.id)!))], total = mine.reduce((a, c) => a + c.weight, 0) || 1;
    const sizes = spread(ids.map(id => mine.filter(c => subjectOf(c.id) === id).reduce((a, c) => a + c.weight, 0) / total), counts[i]);
    return ids.map((id, k): Subject => { const count = ids.length > 1 ? sizes[k] : counts[i]; return { key: i + id, name: ids.length > 1 ? SUBJECTS[id as SubjectId] : s.name, section: i, count, minutes: Math.max(1, Math.round(count * perQuestion(plan, i))), topics: mine.filter(c => subjectOf(c.id) === id).map(c => c.id) }; }).filter(x => x.count > 0);
  });
}
/** On the hand-checked set, topics the network is 50% sure of were right 87 times in 92, and the others 9 in 27. */
const sure = (q: Question) => q.topicFrom === 'user' || (q.confidence ?? 1) >= 0.5;
/** Questions each topic can give. A subject test may use unsure topics, because the subject is still right. */
export function bankOf(exam: Exam, papers: Paper[], qs: Question[], kind: Focus, src: Sources) {
  const own = new Set(papers.filter(p => p.examId === exam.id).map(p => p.id)), list = [...qs.filter(q => q.topic && (src.borrow || own.has(q.paperId)) && (kind === 'subject' || sure(q)) && usable(q)), ...(src.fresh ? Object.values(LESSONS).flatMap(l => l.checks) : [])];
  const past = new Map<string, number>(), all = new Map<string, number>(), seen = new Set<string>();
  for (const q of list) { const k = same(q); if (seen.has(k)) continue; seen.add(k); all.set(q.topic!, (all.get(q.topic!) ?? 0) + 1); if (q.source === 'pyq') past.set(q.topic!, (past.get(q.topic!) ?? 0) + 1); }
  return { list, past: (id: string) => past.get(id) ?? 0, endless: (id: string) => src.fresh && !!GENERATORS[id], max: (id: string) => src.fresh && GENERATORS[id] ? Infinity : all.get(id) ?? 0 };
}
export type Bank = ReturnType<typeof bankOf>;
/** Shares n questions between topics like the real paper does. Each topic gets at least one when there is room, and never more than it has. */
export function share(topics: { id: string; weight: number }[], n: number, max: (id: string) => number, r?: () => number): Map<string, number> {
  const open = topics.filter(t => max(t.id) > 0), out = new Map<string, number>(); let left = Math.min(n, open.reduce((a, t) => a + max(t.id), 0));
  if (left >= open.length) for (const t of open) { out.set(t.id, 1); left--; }
  while (left > 0) {
    const room = open.filter(t => (out.get(t.id) ?? 0) < max(t.id)), w = room.map(t => Math.max(t.weight, 0.05)), sum = w.reduce((a, b) => a + b, 0), add = spread(w.map(x => x / sum), left, r);
    room.forEach((t, i) => { const had = out.get(t.id) ?? 0, k = Math.min(add[i], max(t.id) - had); if (k) out.set(t.id, had + k); left -= k; });
  }
  return out;
}
/** The size and time of a test before it is made, so the page can show them. */
export function sizeOf(plan: Plan, ids: string[], n: number, bank: Bank) {
  const pick = plan.chapters.filter(c => ids.includes(c.id)), quota = share(pick, n, bank.max), per = plan.exam.sections.map((_, i) => pick.filter(c => c.section === i).reduce((a, c) => a + (quota.get(c.id) ?? 0), 0)), questions = per.reduce((a, b) => a + b, 0);
  return { questions, minutes: questions ? Math.max(1, Math.round(per.reduce((a, k, i) => a + k * perQuestion(plan, i), 0))) : 0 };
}
export function buildFocus(exam: Exam, papers: Paper[], qs: Question[], hist: History, kind: Focus, ids: string[], n: number, src: Sources, label?: string, r: () => number = Math.random): Mock {
  const plan = planOf(exam, papers, qs), bank = bankOf(exam, papers, qs, kind, src), pick = plan.chapters.filter(c => ids.includes(c.id)), quota = share(pick, n, bank.max, r);
  const used = exam.sections.map((s, i) => ({ s, i, topics: pick.filter(c => c.section === i && quota.get(c.id)).map(c => c.id) })).filter(x => x.topics.length);
  const size = (t: string[]) => t.reduce((a, id) => a + quota.get(id)!, 0), sections = used.map(({ s, topics }): Section => ({ ...s, name: kind === 'syllabus' ? s.name : label ?? topicName(topics[0]), minutes: undefined, topics, count: size(topics) }));
  const minutes = Math.max(1, Math.round(used.reduce((a, x) => a + size(x.topics) * perQuestion(plan, x.i), 0)));
  const name = `${exam.name}: ${label ?? (ids.length === 1 ? topicName(ids[0]) : `${pick.length} topics`)}`;
  return buildMock({ ...exam, name, minutes, sections, learnCounts: false }, papers, bank.list, hist, { mode: kind, ...src, quota }, r);
}
/** An attempt ready to start. When questions ran out, the time shrinks with the test. */
export function attemptOf(mock: Mock): Attempt {
  const sections = mock.sections.filter(s => s.ids.length), has = sections.reduce((a, s) => a + s.ids.length, 0), want = mock.sections.reduce((a, s) => a + s.wanted, 0), minutes = has < want ? Math.max(1, Math.round(mock.minutes * has / want)) : mock.minutes;
  return { id: mock.id, mock: { ...mock, sections, minutes }, answers: {}, startedAt: Date.now(), finishedAt: null, section: 0, at: 0, left: [minutes * 60000] };
}
/** Right and answered so far, by topic. */
export const recordOf = (hist: History, ids: string[]) => ids.reduce((a, id) => { const t = hist.topics.get(id); return { right: a.right + (t?.right ?? 0), total: a.total + (t?.total ?? 0) }; }, { right: 0, total: 0 });
