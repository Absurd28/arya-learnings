// node buildLibrary.mjs <parsedDir> <EXAM> : sorts parsed papers with the trained network and writes public/library
// Files are named EXAM-2025-1.pdf, EXAM-2025-08-23-shift1.pdf or EXAM-2025-memory.pdf. IB and APSC papers keep the names they were published under.
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import path from 'node:path'; import { Net } from '../src/core/nn.ts'; import { classifyPaper } from '../src/core/classifier.ts'; import { TOPICS, subjectOf } from '../src/core/taxonomy.ts'; import { EXAMS } from '../src/core/patterns.ts'; import { usable } from '../src/core/mock.ts';
const [dir, exam] = process.argv.slice(2), here = import.meta.dirname, root = path.resolve(here, '../public'), net = Net.load(fs.readFileSync(root + '/model.json', 'utf8')), idxFile = root + '/library/index.json', examId = exam.toLowerCase();
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], pattern = EXAMS.find(e => e.id === examId); if (!pattern) throw new Error('No exam pattern for ' + exam);
const allowed = s => s.topics ?? TOPICS.filter(t => s.subjects.includes(t.subject)).map(t => t.id);

/** file name -> { id, name, year, memory } or null when the file belongs to another exam */
const about = {
  plain(f) { const id = f.replace('.json', ''); if (!id.startsWith(exam + '-')) return null; return { id, year: +(id.match(/20\d\d/)?.[0] ?? 0) || null, memory: /memory|2025-01-22/.test(id), name: id.replace(exam + '-', exam + ' ').replace(/(\d{4})-(\d\d)-(\d\d)/, (_, y, m, d) => `${+d} ${MONTHS[m - 1]} ${y}`).replace(/-shift(\d)/, ', shift $1').replace(/(\d{4})-(\d)(?!\d)/, '$1 paper $2').replace('-memory', '').replace('model-', 'model paper ') }; },
  IB(f, start, name) { const m = f.startsWith(start) && f.match(/(\d\d)-Sept?-(\d{4})-Shift-(\d)/); return m ? { id: `${exam}-${m[2]}-09-${m[1]}-shift${m[3]}`, year: +m[2], name: `${name} ${+m[1]} Sep ${m[2]}, shift ${m[3]}` } : null; },
  APSC(f, gs) { const m = f.match(/^GS[-_](I{1,2})_CCE.*?(\d{4})\.json$/); return m && m[1].length === gs ? { id: `APSC${gs}-${m[2]}`, year: +m[2], name: `APSC CCE Prelims ${m[2]}, GS paper ${gs}` } : null; },
};
const read = { 'IB-ACIO': f => about.IB(f, 'IB-ACIO', 'IB ACIO'), 'IB-SA': f => about.IB(f, 'IB-SA', 'IB Security Assistant'), 'APSC-GS1': f => about.APSC(f, 1), 'APSC-GS2': f => about.APSC(f, 2) }[exam] ?? about.plain;
const SECTION_ALIAS = { 'Reasoning or Logical Aptitude': 'Reasoning', 'Numerical or logical or Analytical Ability and Reasoning': 'Reasoning', 'English language': 'English' };
const keyFile = path.resolve(here, '../papers/apsc/keys.json'), keys = fs.existsSync(keyFile) ? JSON.parse(fs.readFileSync(keyFile, 'utf8')) : {}, fixFile = path.resolve(here, '../papers/apsc/show-as-printed.json'), asPrinted = fs.existsSync(fixFile) ? JSON.parse(fs.readFileSync(fixFile, 'utf8')) : {};

const index = (fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : []).filter(p => p.examId !== examId); let bytes = 0, good = 0, all = 0, right = 0, told = 0;
fs.mkdirSync(`${root}/library/${exam}`, { recursive: true });
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  const p = read(f); if (!p) continue; const { id, name, year } = p, r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), key = keys[id]?.replace(/\s/g, '');
  if (key && key.length !== r.questions.length) throw new Error(`${id}: key has ${key.length} answers for ${r.questions.length} questions`);
  for (const q of r.questions) {
    if (key) { q.answer = key.charCodeAt(q.num - 1) - 65; q.answerFrom = 'key'; }
    if (asPrinted[id]?.includes(q.num)) { q.options = q.options.map((_, i) => 'ABCDE'[i]); q.needsImage = true; }
    if (/Correct Option\s*-/.test(q.context ?? '')) q.context = undefined; // part of another question, with its answer
  }
  // The paper prints its sections, so each question is only sorted among that section's topics.
  const bySection = r.questions.map(q => pattern.sections.find(s => s.name === (SECTION_ALIAS[q.section] ?? q.section)));
  let topics = [];
  if (bySection.every(Boolean)) {
    for (const s of pattern.sections) { const at = r.questions.map((_, i) => i).filter(i => bySection[i] === s); classifyPaper(net, at.map(i => r.questions[i]), undefined, allowed(s)).forEach((t, k) => topics[at[k]] = t); }
    classifyPaper(net, r.questions).forEach((t, i) => { told++; if (bySection[i].subjects.includes(subjectOf(t.topic))) right++; });
  } else topics = classifyPaper(net, r.questions, read === about.plain ? undefined : [...new Set(pattern.sections.flatMap(s => s.subjects))]);
  const questions = r.questions.map((q, i) => ({ id: `${id}#${q.num}`, paperId: id, num: q.num, text: q.text, context: q.context, options: q.options, answer: q.answer, answerFrom: q.answerFrom, explanation: q.explanation, image: q.answer !== null || q.needsImage ? q.image : undefined, optionImages: q.optionImages, needsImage: q.needsImage || undefined, topic: topics[i].topic, confidence: +topics[i].p.toFixed(2), topicFrom: 'model', source: 'pyq' }));
  const s = JSON.stringify({ questions }), file = `${exam}/${id}.json`; bytes += s.length; fs.writeFileSync(`${root}/library/${file}`, s); good += questions.filter(usable).length; all += questions.length;
  index.push({ id, name, examId, year, questionCount: questions.length, answered: questions.filter(q => q.answer !== null).length, method: r.method, memoryBased: p.memory || undefined, rev: createHash('sha1').update(s).digest('hex').slice(0, 10), file });
}
fs.writeFileSync(idxFile, JSON.stringify(index, null, 1)); console.log(exam, 'papers', index.filter(p => p.examId === examId).length, 'questions', all, 'usable', good, (bytes / 1048576).toFixed(1) + ' MB', told ? `network alone picks the right subject ${(right / told * 100).toFixed(1)}%` : '');
