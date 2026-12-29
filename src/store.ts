import { openDB, type IDBPDatabase } from 'idb'; import { useSyncExternalStore } from 'react';
import type { Paper, Question } from './core/types.ts'; import { EXAMS, type Exam } from './core/patterns.ts'; import { Net } from './core/nn.ts'; import { classifyPaper, type Lesson } from './core/classifier.ts';
import { sectionsFrom } from './core/newExam.ts'; import { isRight, scoreAttempt, type Attempt, type History, type TopicStat } from './core/mock.ts'; import { mergeLearned, type LearnedMap } from './core/syllabus.ts'; import { parseAnswerKey } from './core/parser.ts'; import { readFiles } from './core/browserEnv.ts'; import { SERVER, appHeaders, keepToken } from './native.ts';

export interface LearnInfo { at: number; lessons: number; corrections: number; before: number; after: number; kept: boolean }
export interface User { id: string; name: string; email: string }
interface State { learned: LearnedMap; user: User | null; synced: boolean; ready: boolean; loading: string; error?: string; papers: Paper[]; questions: Question[]; attempts: Attempt[]; exams: Exam[]; examId: string; job: { label: string; done: number; total: number } | null; learn: LearnInfo | null; learning: number | null }
let state: State = { learned: {}, user: null, synced: true, ready: false, loading: 'Opening your question bank', papers: [], questions: [], attempts: [], exams: EXAMS, examId: 'afcat', job: null, learn: null, learning: null };
const subs = new Set<() => void>(); let db: IDBPDatabase, base = '', net: Net; let byId = new Map<string, Question>();
const set = (p: Partial<State>) => { state = { ...state, ...p }; if (p.questions) byId = new Map(p.questions.map(q => [q.id, q])); subs.forEach(f => f()); };
export const useStore = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => state);
export const getState = () => state;
export const findQuestion = (id: string, at?: Attempt) => byId.get(id) ?? at?.mock.fresh.find(q => q.id === id);
const saveQuestions = async (qs: Question[]) => { const t = db.transaction('questions', 'readwrite'); for (const q of qs) void t.store.put(q); await t.done; };

let started = false;
export async function init() {
  if (started) return; started = true;
  try {
    db = await openDB('moctest', 1, { upgrade(d) { d.createObjectStore('papers', { keyPath: 'id' }); d.createObjectStore('questions', { keyPath: 'id' }).createIndex('paper', 'paperId'); d.createObjectStore('attempts', { keyPath: 'id' }); d.createObjectStore('kv'); } });
    base = await (await fetch('/model.json')).text(); net = Net.load(await db.get('kv', 'model') ?? base);
    const have = new Map((await db.getAll('papers') as Paper[]).map(p => [p.id, p.rev])), removed = new Set<string>(await db.get('kv', 'removed') ?? []);
    const index: (Paper & { file: string })[] = await fetch('/library/index.json').then(r => r.ok ? r.json() : []).catch(() => []), todo = index.filter(p => (!have.has(p.id) || have.get(p.id) !== p.rev) && !removed.has(p.id));
    for (let i = 0; i < todo.length; i++) {
      set({ loading: `Adding ${todo[i].name} (${i + 1} of ${todo.length})` }); const { file, ...paper } = todo[i], d = await (await fetch('/library/' + file)).json();
      const mine = new Map((have.has(paper.id) ? await db.getAllFromIndex('questions', 'paper', paper.id) as Question[] : []).map(q => [q.id, q]));
      for (const q of d.questions as Question[]) { const m = mine.get(q.id); if (m?.topicFrom === 'user') Object.assign(q, { topic: m.topic, topicFrom: 'user', confidence: 1 }); if (m && (m.answerFrom === 'user' || q.answer === null && m.answer !== null)) Object.assign(q, { answer: m.answer, answerFrom: m.answerFrom }); }
      await saveQuestions(d.questions); await db.put('papers', { ...paper, addedAt: Date.now() });
    }
    // A free server can take a minute to wake up, so the app opens with what it knows and checks the account after.
    const asked = api('status').catch(() => null), st = await Promise.race([asked, new Promise<null>(r => setTimeout(r, 2500, null))]), user: User | null = st ? st.user : await db.get('kv', 'user') ?? null; if (st) await db.put('kv', user, 'user'); set({ user });
    const custom: Exam[] = await db.get('kv', 'exams') ?? [];
    set({ papers: await db.getAll('papers'), questions: await db.getAll('questions'), attempts: await myAttempts(), learned: await myLearned(), exams: [...EXAMS, ...custom], examId: await db.get('kv', 'examId') ?? 'afcat', learn: await db.get('kv', 'learn') ?? null, ready: true });
    if (!state.exams.some(e => e.id === state.examId)) set({ examId: 'afcat' }); void sync();
    if (!st) void asked.then(async late => { if (!late || (late.user?.id ?? null) === (user?.id ?? null) || state.user?.id !== user?.id) return; await db.put('kv', late.user, 'user'); set({ user: late.user }); set({ attempts: await myAttempts(), learned: await myLearned() }); void sync(); });
  } catch (e) { set({ error: (e as Error).message }); }
}
/** Exams added by name get their sections from their papers. */
async function reshape(id?: string) { const e = state.exams.find(x => x.id === id); if (!e?.auto) return; const custom = state.exams.filter(x => x.custom).map(x => x.id === id ? { ...x, sections: sectionsFrom(x, state.papers, state.questions) } : x); await db.put('kv', custom, 'exams'); set({ exams: [...EXAMS, ...custom] }); }

export async function api(path: string, body?: object): Promise<any> {
  const r = await fetch(SERVER + '/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json', ...appHeaders() }, body: JSON.stringify(body) } : { headers: appHeaders() }).catch(() => { throw new Error('The server did not answer. Check your connection and try again.'); });
  const d = await r.json().catch(() => { throw new Error('The account server is not running.'); }); if (!r.ok) throw new Error(d.error); if (d.token) keepToken(d.token); return d;
}
/** Several people can use one browser: each sees only their own tests. */
const myAttempts = async () => (await db.getAll('attempts') as Attempt[]).filter(a => (a.owner ?? null) === (state.user?.id ?? null)).sort((a, b) => b.startedAt - a.startedAt);
const shelf = () => 'learned:' + (state.user?.id ?? ''), myLearned = async (): Promise<LearnedMap> => await db.get('kv', shelf()) ?? {};
async function keepLearned(learned: LearnedMap) { set({ learned }); await db.put('kv', learned, shelf()); }
/** Join with the account's copy first, so two devices never undo each other. */
async function syncLearned() { const me = state.user?.id; if (!me) return; const there: LearnedMap = (await api('learned')).learned; if (state.user?.id !== me) return; const all = mergeLearned(there, state.learned); await keepLearned(all); if (JSON.stringify(all) !== JSON.stringify(there)) await api('learned', { learned: all }); }
export async function saveLearned(topic: string, right: number, tried: number) { await keepLearned(mergeLearned(state.learned, { [topic]: { at: Date.now(), right, tried, done: !tried || right / tried >= 0.8 } })); await syncLearned().catch(() => set({ synced: false })); }
const push = (a: Attempt) => api('attempt', { attempt: a });
async function sync() {
  if (!state.user) return; const me = state.user.id;
  try {
    const ids = new Set<string>((await api('attempts')).ids), have = new Set(state.attempts.map(a => a.id)); for (const a of state.attempts) if (a.finishedAt && !ids.has(a.id)) await push(a);
    let got = 0; for (const id of ids) if (!have.has(id)) { await db.put('attempts', { ...(await api('attempts/' + encodeURIComponent(id))).attempt, owner: me }); got++; }
    await syncLearned(); if (state.user?.id === me) set({ synced: true, ...(got ? { attempts: await myAttempts() } : {}) });
  } catch { set({ synced: false }); }
}
export async function signedIn(user: User) { for (const a of await db.getAll('attempts') as Attempt[]) if (!a.owner) await db.put('attempts', { ...a, owner: user.id }); const before: LearnedMap = await db.get('kv', 'learned:') ?? {}; await db.delete('kv', 'learned:'); await db.put('kv', user, 'user'); set({ user }); set({ attempts: await myAttempts() }); await keepLearned(mergeLearned(await myLearned(), before)); await sync(); }
export async function signOut(gone = false) { if (!gone) await api('logout', {}).catch(() => {}); keepToken(null); await db.put('kv', null, 'user'); set({ user: null }); set({ attempts: await myAttempts(), learned: await myLearned() }); }
export const chooseExam = (examId: string) => { set({ examId }); void db.put('kv', examId, 'examId'); };
export async function saveExam(e: Exam) { const list = [...state.exams.filter(x => x.custom && x.id !== e.id), { ...e, custom: true }]; await db.put('kv', list, 'exams'); set({ exams: [...EXAMS, ...list], examId: e.id }); void db.put('kv', e.id, 'examId'); }
export async function deleteExam(id: string) { const list = state.exams.filter(x => x.custom && x.id !== id); await db.put('kv', list, 'exams'); set({ exams: [...EXAMS, ...list], examId: 'afcat' }); }

export interface Added { name: string; questions: number; answered: number; pictures: number; error?: string }
export async function addPaper(files: File[], examId: string, year: number | null, name: string): Promise<Added> {
  try {
    set({ job: { label: `Reading ${name}`, done: 0, total: 1 } });
    const r = await readFiles(files, (done, total, stage) => set({ job: { label: `${stage} ${done} of ${total} in ${name}`, done, total } }));
    if (!r.questions.length) return { name, questions: 0, answered: 0, pictures: 0, error: 'No numbered questions were found. The app looks for numbers like "1." or "Q1" with options (a) to (d).' };
    const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), exam = state.exams.find(e => e.id === examId), subjects = exam && !exam.auto ? [...new Set(exam.sections.flatMap(s => s.subjects))] : undefined;
    const topics = classifyPaper(net, r.questions, subjects);
    const qs: Question[] = r.questions.map((q, i) => ({ id: `${id}#${i + 1}`, paperId: id, num: q.num, text: q.text, context: q.context, options: q.options, answer: q.answer, answerFrom: q.answerFrom, explanation: q.explanation, image: q.image, optionImages: q.optionImages, needsImage: q.needsImage || undefined, topic: topics[i].topic, confidence: topics[i].p, topicFrom: 'model', source: 'pyq' }));
    const answered = qs.filter(q => q.answer !== null).length, paper: Paper = { id, name, examId, year, addedAt: Date.now(), questionCount: qs.length, answered, method: r.method };
    await saveQuestions(qs); await db.put('papers', paper); set({ papers: [...state.papers, paper], questions: [...state.questions, ...qs] }); await reshape(examId);
    return { name, questions: qs.length, answered, pictures: qs.filter(q => q.image).length };
  } catch (e) { return { name, questions: 0, answered: 0, pictures: 0, error: /password/i.test(String(e)) ? 'This PDF is locked with a password. Save an unlocked copy and try again.' : `This file could not be read (${(e as Error).message}).` }; }
  finally { set({ job: null }); }
}
async function replaceQuestions(changed: Question[]) {
  const m = new Map(changed.map(q => [q.id, q])); await saveQuestions(changed); const questions = state.questions.map(q => m.get(q.id) ?? q), touched = new Set(changed.map(q => q.paperId)), counts = new Map<string, number>();
  for (const q of questions) if (touched.has(q.paperId) && q.answer !== null) counts.set(q.paperId, (counts.get(q.paperId) ?? 0) + 1);
  const papers = state.papers.map(p => touched.has(p.id) ? { ...p, answered: counts.get(p.id) ?? 0 } : p); for (const p of papers) if (touched.has(p.id)) await db.put('papers', p); set({ questions, papers });
}
export async function applyKey(paperId: string, text: string): Promise<number> { const key = parseAnswerKey(text), ch = state.questions.filter(q => q.paperId === paperId && key.has(q.num) && key.get(q.num)! < q.options.length).map(q => ({ ...q, answer: key.get(q.num)!, answerFrom: 'key' as const })); if (ch.length) await replaceQuestions(ch); return ch.length; }
export const setAnswer = (q: Question, answer: number) => replaceQuestions([{ ...q, answer, answerFrom: 'user' }]);
export const setTopic = (q: Question, topic: string) => replaceQuestions([{ ...q, topic, topicFrom: 'user', confidence: 1 }]);
export async function deletePaper(id: string) {
  const examOf = state.papers.find(p => p.id === id)?.examId;
  const t = db.transaction(['questions', 'papers', 'kv'], 'readwrite'); for (const q of state.questions) if (q.paperId === id) void t.objectStore('questions').delete(q.id); void t.objectStore('papers').delete(id);
  if (!id.startsWith('u')) { const r = await t.objectStore('kv').get('removed') ?? []; void t.objectStore('kv').put([...r, id], 'removed'); } await t.done; set({ papers: state.papers.filter(p => p.id !== id), questions: state.questions.filter(q => q.paperId !== id) }); await reshape(examOf);
}
export async function restoreLibrary() { await db.delete('kv', 'removed'); location.reload(); }

/** Retrain in the background on the user's corrections and on uploaded questions the network is sure of. */
export function learn(): Promise<LearnInfo | null> {
  const fixes = state.questions.filter(q => q.topicFrom === 'user'), sure = state.questions.filter(q => q.paperId.startsWith('u') && q.topicFrom === 'model' && (q.confidence ?? 0) > 0.6);
  const lessons: Lesson[] = [...fixes.map(q => ({ q: { text: q.text, options: q.options, context: q.context?.slice(0, 900) }, topic: q.topic!, weight: 3 })), ...sure.map(q => ({ q: { text: q.text, options: q.options, context: q.context?.slice(0, 900) }, topic: q.topic!, weight: 0.5 }))];
  if (!lessons.length || state.learning !== null) return Promise.resolve(null);
  set({ learning: 0 }); const w = new Worker(new URL('./learn.worker.ts', import.meta.url), { type: 'module' });
  return new Promise(done => {
    w.onerror = () => { w.terminate(); set({ learning: null }); done(null); };
    w.onmessage = async e => {
      if (e.data.progress !== undefined) return set({ learning: e.data.progress }); w.terminate();
      const info: LearnInfo = { at: Date.now(), lessons: lessons.length, corrections: fixes.length, before: e.data.before, after: e.data.after, kept: e.data.kept };
      if (info.kept) { net = Net.load(e.data.model); await db.put('kv', e.data.model, 'model'); const ch: Question[] = []; for (const p of state.papers) { const qs = state.questions.filter(q => q.paperId === p.id).sort((a, b) => a.num - b.num), ex = state.exams.find(x => x.id === p.examId), c = classifyPaper(net, qs, ex && !ex.auto ? [...new Set(ex.sections.flatMap(s => s.subjects))] : undefined); qs.forEach((q, i) => { if (q.topicFrom !== 'user' && c[i].topic !== q.topic) ch.push({ ...q, topic: c[i].topic, confidence: c[i].p }); }); } if (ch.length) await replaceQuestions(ch); }
      await db.put('kv', info, 'learn'); set({ learn: info, learning: null }); done(info);
    };
    w.postMessage({ model: base, lessons });
  });
}

export async function saveAttempt(x0: Attempt, quiet = false) { const a: Attempt = { ...x0, owner: state.user?.id, summary: x0.finishedAt ? scoreAttempt(x0, q => findQuestion(q, x0)) : undefined }; if (a.finishedAt && a.owner) void push(a).catch(() => set({ synced: false })); await db.put('attempts', a); if (!quiet) set({ attempts: [a, ...state.attempts.filter(x => x.id !== a.id)].sort((x, y) => y.startedAt - x.startedAt) }); }
export async function deleteAttempt(id: string) { await db.delete('attempts', id); set({ attempts: state.attempts.filter(a => a.id !== id) }); }
export function history(attempts: Attempt[]): History {
  const seen = new Map<string, number>(), topics = new Map<string, TopicStat>();
  for (const a of attempts) if (a.finishedAt) for (const id of a.mock.sections.flatMap(s => s.ids)) { const q = findQuestion(id, a); if (!q) continue; seen.set(id, Math.max(seen.get(id) ?? 0, a.finishedAt)); const ok = isRight(q, a.answers[id]); if (ok === null || !q.topic) continue; const t = topics.get(q.topic) ?? { right: 0, total: 0 }; t.total++; if (ok) t.right++; topics.set(q.topic, t); }
  return { seen, topics };
}
export async function backup(): Promise<Blob> {
  const mine = new Set(state.papers.filter(p => p.id.startsWith('u')).map(p => p.id));
  return new Blob([JSON.stringify({ app: 'moctest', version: 1, papers: state.papers.filter(p => mine.has(p.id)), questions: state.questions.filter(q => mine.has(q.paperId) || q.topicFrom === 'user' || q.answerFrom === 'user' || q.answerFrom === 'key'), attempts: state.attempts, learned: state.learned, exams: state.exams.filter(e => e.custom) })], { type: 'application/json' });
}
export async function restore(file: File) {
  const d = JSON.parse(await file.text()); if (d.app !== 'moctest' || !Array.isArray(d.questions) || !Array.isArray(d.papers) || !Array.isArray(d.attempts)) throw new Error('This is not a Arya Learnings backup file.');
  if (d.learned && typeof d.learned === 'object') await keepLearned(mergeLearned(state.learned, d.learned)); await saveQuestions(d.questions); for (const p of d.papers) await db.put('papers', p); for (const a of d.attempts) await db.put('attempts', { ...a, owner: state.user?.id }); const ex = [...state.exams.filter(e => e.custom && !(d.exams ?? []).some((x: Exam) => x.id === e.id)), ...(d.exams ?? [])]; await db.put('kv', ex, 'exams'); location.reload();
}
