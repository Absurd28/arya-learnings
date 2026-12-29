import { useMemo, useState } from 'react'; import { useStore, chooseExam, saveLearned } from './store.ts'; import { syllabusOf, practiceFor } from './core/syllabus.ts'; import { LESSONS } from './core/lessons.ts'; import { SUBJECTS, subjectOf, topicName } from './core/taxonomy.ts'; import { go } from './App.tsx'; import ExamPicker from './ExamPicker.tsx'; import { Stem, OptionBody } from './QuestionView.tsx';
function usePlan() {
  const s = useStore(), exam = s.exams.find(e => e.id === s.examId)!, plan = useMemo(() => syllabusOf(exam, s.papers, s.questions), [exam, s.papers, s.questions]);
  const all = [...new Map(plan.flatMap(x => x.topics).sort((a, b) => (b.per ?? 0) - (a.per ?? 0)).map(t => [t.id, t])).values()].filter(t => LESSONS[t.id]), left = all.filter(t => !s.learned[t.id]?.done); return { s, exam, plan, all, left };
}
export default function Learn() {
  const { s, exam, plan, all, left } = usePlan(), next = left[0], known = plan.some(x => x.topics.some(t => t.per !== null)), done = all.length - left.length;
  return <>
    <h1>Learn</h1><div className="pagehead"><ExamPicker value={s.examId} onChange={chooseExam} label="I am preparing for" /><p className="tally"><b>{done} of {all.length}</b> topics learnt</p></div>
    <section className="sheet nextup">{next ? <><div><h2>{topicName(next.id)}</h2><p>{done ? 'Your next topic' : 'Start here'}{next.per ? `. About ${amount(next.per)} in each ${exam.name} paper.` : '.'} Read the main ideas, follow an example, then answer 5 questions.</p></div><a className="btn big" href={'#learn/' + next.id}>Start learning</a></> : <><div><h2>You have learnt every topic</h2><p>Now test yourself with a full paper.</p></div><a className="btn big" href="#practice">Take a mock test</a></>}</section>
    <section id="syllabus"><h2>{exam.name} syllabus</h2><p className="soft">{known ? 'The number beside each topic is how many questions to expect, worked out from the papers in this app.' : <>These are the usual topics for this exam. <a href="#papers">Add its past papers</a> to see how often each one comes.</>} Topics can change, so check your official notification too.{exam.note && ' ' + exam.note}</p>
      {plan.map(sec => <div className="syl" key={sec.name}><div className="between"><h3>{sec.name}</h3><span className="soft">{sec.count} questions</span></div><div className="bubbles" aria-hidden="true">{sec.topics.map(t => <i key={t.id} className={s.learned[t.id]?.done ? 'on' : ''} />)}</div>
        <ul>{sec.topics.map(t => { const l = LESSONS[t.id], p = s.learned[t.id]; return <li key={t.id}><div><b>{topicName(t.id)}</b>{l && <span>{l.covers.join(', ')}</span>}</div><span className="per">{t.per === null ? '' : t.per < 0.5 ? 'Rare' : `About ${amount(t.per)}`}</span><span className={p?.done ? 'done' : 'soft'}>{p ? p.done ? 'Learnt' : `${p.right} of ${p.tried} right` : ''}</span>{l && <a className="btn quiet" href={'#learn/' + t.id} aria-label={`${p?.done ? 'Revise' : p ? 'Try again' : 'Learn'}: ${topicName(t.id)}`}>{p?.done ? 'Revise' : p ? 'Try again' : 'Learn'}</a>}</li>; })}</ul></div>)}</section></>;
}
const amount = (n: number) => { const k = Math.max(1, Math.round(n)); return `${k} question${k === 1 ? '' : 's'}`; };
const STEPS = ['Main ideas', 'Example', 'Practice'];
export function Session({ topic }: { topic: string }) {
  const { s, exam, left } = usePlan(), l = LESSONS[topic], [step, setStep] = useState(0), [shown, setShown] = useState(0), [qs] = useState(() => practiceFor(topic, exam, s.papers, s.questions)), [at, setAt] = useState(0), [picked, setPicked] = useState<number[]>([]);
  const q = qs[at], pick = picked[at], right = picked.filter((p, i) => p === qs[i].answer).length, next = left.find(t => t.id !== topic), move = (n: number) => { setStep(n); scrollTo(0, 0); };
  const finish = () => { void saveLearned(topic, right, qs.length); move(3); };
  return <div className="lesson">
    <p><a href="#learn">All topics</a></p><h1>{topicName(topic)}</h1><p className="soft">{SUBJECTS[subjectOf(topic)!]}</p>
    <ol className="stepper">{STEPS.map((n, i) => <li key={n} className={step > i ? 'past' : ''} aria-current={step === i ? 'step' : undefined}><i aria-hidden="true" />{n}</li>)}</ol>
    {step === 0 && <><dl className="ideas">{l.points.map(p => <div key={p.head}><dt>{p.head}</dt><dd>{p.text}</dd></div>)}</dl><button className="big" onClick={() => move(1)}>See an example</button></>}
    {step === 1 && <><section className="sheet eg"><p className="qtext">{l.ask}</p>{shown > 0 && <ol>{l.steps.slice(0, shown).map(x => <li key={x}>{x}</li>)}</ol>}{shown < l.steps.length && <button className="quiet" onClick={() => setShown(shown + 1)}>{shown ? 'Show the next step' : 'Show the first step'}</button>}</section><p className="notice"><b>Tip:</b> {l.tip}</p>
      <div className="row"><button className="big" onClick={() => qs.length ? move(2) : finish()}>{qs.length ? `Answer ${qs.length} questions` : 'Finish'}</button><button className="link" onClick={() => move(0)}>Back to the main ideas</button></div></>}
    {step === 2 && q && <><div className="qhead"><h2>Question {at + 1} of {qs.length}</h2><span>{s.papers.find(p => p.id === q.paperId)?.name ?? 'Practice question'}</span></div><Stem key={q.id} q={q} />
      <div className="options" role="group" aria-label="Options">{q.options.map((_, i) => { const state = pick === undefined ? '' : i === q.answer ? 'good' : i === pick ? 'bad' : ''; return <button key={i} className={state} disabled={pick !== undefined} onClick={() => setPicked([...picked, i])}><i>{'ABCDE'[i]}</i><OptionBody q={q} i={i} />{state && <em>{state === 'good' ? 'Right answer' : 'Your answer'}</em>}</button>; })}</div>
      <div role="status">{pick !== undefined && <div className="feedback"><p><b>{pick === q.answer ? 'Right.' : 'Not quite.'}</b> {q.explanation || (pick === q.answer ? '' : 'Compare the right answer with the main ideas of this topic.')}</p></div>}</div>
      {pick !== undefined && <button className="big" onClick={() => at + 1 < qs.length ? setAt(at + 1) : finish()}>{at + 1 < qs.length ? 'Next question' : 'See how I did'}</button>}</>}
    {step === 3 && <section className="sheet eg"><h2>{!qs.length ? 'Lesson finished' : right / qs.length >= 0.8 ? 'Topic learnt' : 'Nearly there'}</h2><p>{qs.length ? `You got ${right} of ${qs.length} right.` : 'There are no practice questions on this topic yet.'}{qs.length > 0 && right / qs.length < 0.8 && ' Read the main ideas once more and try new questions. A topic counts as learnt at 80%.'}</p>
      <div className="row">{next && <a className="btn big" href={'#learn/' + next.id}>Next: {topicName(next.id)}</a>}<a className="btn quiet big" href="#learn">Back to the syllabus</a></div></section>}
  </div>;
}
