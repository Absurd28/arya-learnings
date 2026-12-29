import type { Exam, Section } from './patterns.ts'; import type { Paper, Question } from './types.ts'; import { SUBJECTS, subjectOf, type SubjectId } from './taxonomy.ts'; import { spread } from './mock.ts';
const ALL = Object.keys(SUBJECTS) as SubjectId[];
export const newExam = (name: string, minutes: number, marks: number, neg: number): Exam => ({ id: 'x' + Date.now().toString(36), name, group: 'Your exams', minutes, custom: true, auto: true, sections: [{ name: 'All subjects', subjects: ALL, count: 100, marks, neg }] });
/** Work out the sections of an exam the app does not know from its uploaded papers. Small subjects share one section, so no question is left out. */
export function sectionsFrom(exam: Exam, papers: Paper[], qs: Question[]): Section[] {
  const own = papers.filter(p => p.examId === exam.id), ids = new Set(own.map(p => p.id)), { marks, neg } = exam.sections[0], n = new Map<SubjectId, number>(); let sum = 0;
  for (const q of qs) if (ids.has(q.paperId)) { const s = subjectOf(q.topic); if (s) { n.set(s, (n.get(s) ?? 0) + 1); sum++; } }
  if (!sum) return [{ name: 'All subjects', subjects: ALL, count: 100, marks, neg }];
  const total = own.map(p => p.questionCount).sort((a, b) => a - b)[own.length >> 1], big = ALL.filter(s => (n.get(s) ?? 0) / sum >= 0.08), rest = ALL.filter(s => !big.includes(s)), small = rest.reduce((a, s) => a + (n.get(s) ?? 0), 0);
  const parts: { name: string; subjects: SubjectId[]; w: number }[] = big.map(s => ({ name: SUBJECTS[s], subjects: [s], w: n.get(s)! })); if (small) parts.push({ name: 'Other subjects', subjects: rest, w: small });
  const counts = spread(parts.map(p => p.w / sum), total); return parts.map((p, i) => ({ name: p.name, subjects: p.subjects, count: counts[i], marks, neg })).filter(s => s.count > 0);
}
