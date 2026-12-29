import { useState } from 'react'; import type { Question } from './core/types.ts';
const letters = 'ABCDE', NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth'];
export const bare = (q: Question) => q.options.every((o, i) => !o.trim() || o.trim().toUpperCase() === letters[i]);
export function Stem({ q }: { q: Question }) {
  const [flip, setText] = useState(false), text = flip === !!q.needsImage, showPic = !!q.image && !text, readable = q.text.trim().length > 3, long = (q.context?.length ?? 0) > 350;
  return <div className={long ? 'stem split' : 'stem'}>{q.context && <div className={long ? 'passage' : 'direction'}>{q.context}</div>}<div className="ask">{showPic ? <img className="crop" src={q.image} alt={readable ? q.text : 'Question as printed in the paper'} /> : <p className="qtext">{q.text}</p>}{q.image && readable && <button type="button" className="link" onClick={() => setText(!flip)}>{text ? 'Show as printed' : 'Show as text'}</button>}</div></div>;
}
export const OptionBody = ({ q, i }: { q: Question; i: number }) => q.optionImages?.[i] ? <img className="crop" src={q.optionImages[i]} alt={`Option ${letters[i]}`} /> : <span>{q.options[i].trim().toUpperCase() === letters[i] ? q.image ? `${NTH[i]} option in the picture` : '' : q.options[i]}</span>;
