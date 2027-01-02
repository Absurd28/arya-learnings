import { useMemo, useState } from 'react'; import { useStore, history, saveAttempt, chooseExam, deleteAttempt, findQuestion } from './store.ts'; import { buildMock, learnedCounts, scoreAttempt, usable, isRight, type Attempt } from './core/mock.ts'; import { totalMarks } from './core/patterns.ts'; import { go } from './App.tsx'; import ExamPicker from './ExamPicker.tsx'; import CustomExam from './CustomExam.tsx'; import { isFocus } from './core/focus.ts';
export const when = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export function Resume() {
  const open = useStore().attempts.find(a => !a.finishedAt); if (!open) return null;
  return <div className="resume"><p><b>{open.mock.examName}</b> is unfinished. Your answers and time are saved.</p><div><button onClick={() => go('exam/' + open.id)}>Continue test</button><button className="quiet" onClick={() => void deleteAttempt(open.id)}>Discard</button></div></div>;
}
export default function Practice({ weak = false }: { weak?: boolean }) {
  const s = useStore(), exam = s.exams.find(e => e.id === s.examId)!, [mode, setMode] = useState<'real' | 'weak'>(weak && s.attempts.some(a => a.finishedAt) ? 'weak' : 'real'), [scale, setScale] = useState(1), [fresh, setFresh] = useState(true), [borrow, setBorrow] = useState(true), [edit, setEdit] = useState(false), [short, setShort] = useState<Attempt | null>(null);
  const counts = useMemo(() => learnedCounts(exam, s.papers, s.questions), [exam, s.papers, s.questions]), done = s.attempts.filter(a => a.finishedAt), full = done.filter(a => !isFocus(a.mock.mode));
  const own = useMemo(() => { const ids = new Set(s.papers.filter(p => p.examId === exam.id).map(p => p.id)); return { papers: ids.size, ready: s.questions.filter(q => ids.has(q.paperId) && usable(q)).length, seen: history(s.attempts).seen.size }; }, [exam, s.papers, s.questions, s.attempts]);
  const mine = full.filter(a => a.mock.examId === exam.id), last = mine[0], total = counts.reduce((a, b) => a + b, 0);
  const start = async (a: Attempt) => { await saveAttempt(a); go('exam/' + a.id); };
  const make = () => {
    const mock = buildMock(exam, s.papers, s.questions, history(s.attempts), { mode, borrow, fresh, scale });
    const a: Attempt = { id: mock.id, mock, answers: {}, startedAt: Date.now(), finishedAt: null, section: 0, at: 0, left: mock.sections.every(x => x.minutes) ? mock.sections.map(x => x.minutes! * 60000) : [mock.minutes * 60000] };
    if (mock.short.length) setShort(a); else void start(a);
  };
  return <>
    <div className="pagehead"><ExamPicker value={s.examId} onChange={chooseExam} /><button className="quiet" onClick={() => setEdit(true)}>{exam.custom ? 'Edit this exam' : 'Change the pattern'}</button><button className="link" onClick={() => go('papers/new')}>My exam is not listed</button></div>
    <p>This is a full paper. For one subject or chapter, take a <a href="#sections">section test</a>.</p>
    <Resume />
    <section className="sheet" aria-label="Next mock test">
      <div className="sheethead"><h1>{exam.name}</h1><p>{total} questions, {totalMarks({ ...exam, sections: exam.sections.map((x, i) => ({ ...x, count: counts[i] })) })} marks, {exam.minutes} minutes</p></div>
      <div className="omr">{exam.sections.map((sec, i) => { const lastIds = last?.mock.sections[i]?.name === sec.name ? last.mock.sections[i].ids : []; return <div className="omrrow" key={sec.name}>
        <div className="omrname"><b>{sec.name}</b><span>{counts[i]} questions{sec.minutes ? `, ${sec.minutes} min` : ''}</span><span>+{+sec.marks.toFixed(2)} right, {sec.neg ? `−${+sec.neg.toFixed(2)} wrong` : 'no negative marks'}</span></div>
        <div className="bubbles" aria-hidden="true">{Array.from({ length: counts[i] }, (_, k) => { const id = lastIds[k], q = id ? findQuestion(id, last) : undefined, ok = q ? isRight(q, last!.answers[id]) : null; return <i key={k} className={ok === null ? '' : ok ? 'on' : 'miss'} />; })}</div></div>; })}</div>
      {last && <p className="key"><i className="on" /> right <i className="miss" /> wrong <i /> left blank, from your last test</p>}
      <div className="controls">
        <fieldset><legend>Questions</legend><label><input type="radio" checked={mode === 'real'} onChange={() => setMode('real')} />Like the real exam</label><label><input type="radio" checked={mode === 'weak'} onChange={() => setMode('weak')} disabled={!done.length} />More of my weak topics</label></fieldset>
        <fieldset><legend>Length</legend>{[[1, 'Full'], [0.5, 'Half'], [0.2, 'Short']].map(([v, n]) => <label key={v}><input type="radio" checked={scale === v} onChange={() => setScale(v as number)} />{n}, {counts.reduce((a, c) => a + Math.max(1, Math.round(c * (v as number))), 0)}</label>)}</fieldset>
        <fieldset><legend>Sources</legend><label><input type="checkbox" checked={fresh} onChange={e => setFresh(e.target.checked)} />Add new maths and reasoning questions</label><label><input type="checkbox" checked={borrow} onChange={e => setBorrow(e.target.checked)} />Use other exams’ papers when needed</label></fieldset>
        <button className="start" onClick={make}>Start mock test</button>
      </div>
      <p className="supply">{own.papers ? <>{own.ready.toLocaleString('en-IN')} questions with answers from {own.papers} {exam.name} papers.</> : <>You have no {exam.name} papers yet, so this test would use questions from other exams. <a href="#papers">Add papers</a> to get a true {exam.name} mix.</>}{exam.auto && own.papers > 0 && <> The sections were worked out from your papers.</>}{exam.note && <> {exam.note}</>}</p>
    </section>
    <section><h2>Your tests</h2>{done.length ? <div className="scroll"><table className="list"><thead><tr><th>Exam</th><th>Date</th><th className="n">Score</th><th className="n">Right</th><th className="n">Accuracy</th><th><span className="sr">Open</span></th></tr></thead><tbody>{done.slice(0, 30).map(a => { const { total: t } = scoreAttempt(a, id => findQuestion(id, a)), tried = t.right + t.wrong; return <tr key={a.id}><td>{a.mock.examName}</td><td>{when(a.startedAt)}</td><td className="n">{+t.score.toFixed(2)} / {+t.max.toFixed(1)}</td><td className="n">{t.right} of {t.right + t.wrong + t.blank}</td><td className="n">{tried ? Math.round(t.right / tried * 100) + '%' : 'None tried'}</td><td className="n"><a href={'#result/' + a.id}>Review</a></td></tr>; })}</tbody></table></div> : <p className="empty">Your scores will be listed here after your first test.</p>}</section>
    {edit && <CustomExam exam={exam} counts={counts} onClose={() => setEdit(false)} />}
    {short && <dialog open className="modal" aria-labelledby="sh"><div><h2 id="sh">Not enough questions for a full test</h2><ul>{short.mock.short.map(x => <li key={x.section}>{x.section}: {x.missing} missing</li>)}</ul><p>Add papers with answers for these subjects, or take the test with {short.mock.sections.reduce((a, x) => a + x.ids.length, 0)} questions.</p><div className="row"><button onClick={() => { setShort(null); go('papers'); }}>Add papers</button>{short.mock.sections.some(x => x.ids.length) && <button className="quiet" onClick={() => { const a = short, keep = a.mock.sections.filter(x => x.ids.length); void start({ ...a, mock: { ...a.mock, sections: keep }, left: keep.every(x => x.minutes) ? keep.map(x => x.minutes! * 60000) : [Math.round(a.mock.minutes * 60000 * keep.reduce((m, x) => m + x.ids.length, 0) / a.mock.sections.reduce((m, x) => m + x.wanted, 0))] }); }}>Take the shorter test</button>}<button className="quiet" onClick={() => setShort(null)}>Cancel</button></div></div></dialog>}
  </>;
}
