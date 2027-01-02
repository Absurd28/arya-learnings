import { useEffect, useState } from 'react'; import { init, useStore, findQuestion } from './store.ts';
import Home from './Home.tsx'; import Practice from './Practice.tsx'; import Sections from './Sections.tsx'; import Papers from './Papers.tsx'; import Bank from './Bank.tsx'; import Insights from './Insights.tsx'; import ExamScreen from './ExamScreen.tsx'; import Result from './Result.tsx'; import Reports from './Reports.tsx'; import Account from './Account.tsx'; import Learn, { Session } from './Learn.tsx'; import { LESSONS } from './core/lessons.ts'; import Install from './Install.tsx'; import Theme from './Theme.tsx';
export const go = (h: string) => { location.hash = h; };
const TABS = [['home', 'Home'], ['learn', 'Learn'], ['practice', 'Practice'], ['sections', 'Section tests'], ['papers', 'Papers'], ['questions', 'Questions'], ['insights', 'Insights'], ['reports', 'Reports']] as const;
export default function App() {
  const s = useStore(), [hash, setHash] = useState(location.hash.slice(1) || 'home');
  useEffect(() => { void init(); const f = () => { setHash(location.hash.slice(1) || 'home'); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  if (s.error) return <main className="splash"><h1>The question bank did not open</h1><p>{s.error}</p><p>Private windows can block saved data. Open the app in a normal window and reload.</p></main>;
  if (!s.ready) return <main className="splash"><Bubbles /><p role="status">{s.loading}</p></main>;
  const [page, id, sub] = hash.split('/'), at = id ? s.attempts.find(a => a.id === id) : undefined;
  if (page === 'exam' && at && !at.finishedAt) return <ExamScreen key={at.id} attempt={at} get={q => findQuestion(q, at)} />;
  return <>
    <header className="top"><a className="brand" href="#home"><img src="/icons/logo.svg" alt="" width="30" height="30" />Arya Learnings</a>
      <nav aria-label="Main">{TABS.map(([k, n]) => <a key={k} className={k} href={'#' + k} aria-current={page === k ? 'page' : undefined}>{n}</a>)}</nav><a className="me" href="#account" aria-current={page === 'account' ? 'page' : undefined}>{s.user ? s.user.name : 'Sign in'}</a><Install /><Theme /></header>
    {s.job && <div className="job" role="status"><span>{s.job.label}</span><progress value={s.job.done} max={s.job.total} /></div>}
    <main className="page">{page === 'result' && at ? <Result attempt={at} /> : page === 'reports' ? <Reports /> : page === 'account' ? <Account /> : page === 'papers' ? <Papers adding={id === 'new'} /> : page === 'questions' ? <Bank /> : page === 'insights' ? <Insights /> : page === 'learn' ? id && Object.hasOwn(LESSONS, id) ? <Session key={id} topic={id} /> : <Learn /> : page === 'sections' ? <Sections kind={id} at={sub} /> : page === 'practice' ? <Practice weak={id === 'weak'} /> : <Home />}</main>
  </>;
}
const Bubbles = () => <div className="loader" aria-hidden="true"><i /><i /><i /><i /></div>;
