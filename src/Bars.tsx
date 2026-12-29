import { useState } from 'react';
export interface Bar { label: string; value: number; text: string; tip: string }
/** One series, one hue, each bar labelled at its tip. The same numbers are available as a table. */
export default function Bars({ title, bars, head }: { title: string; bars: Bar[]; head: [string, string, string] }) {
  const [table, setTable] = useState(false), [tip, setTip] = useState<{ x: number; y: number; t: string } | null>(null), max = Math.max(...bars.map(b => b.value), 1e-9);
  return <figure className="chart"><figcaption><h3>{title}</h3><button className="link" onClick={() => setTable(!table)}>{table ? 'Show chart' : 'Show table'}</button></figcaption>
    {table ? <table className="list"><thead><tr><th>{head[0]}</th><th className="n">{head[1]}</th><th>{head[2]}</th></tr></thead><tbody>{bars.map(b => <tr key={b.label}><td>{b.label}</td><td className="n">{b.text}</td><td>{b.tip}</td></tr>)}</tbody></table>
      : <div className="bars" onMouseLeave={() => setTip(null)}>{bars.map(b => <div className="bar" key={b.label} tabIndex={0} aria-label={`${b.label}: ${b.text}. ${b.tip}`} onMouseMove={e => setTip({ x: e.clientX, y: e.clientY, t: `${b.label}: ${b.tip}` })} onFocus={e => { const r = e.currentTarget.getBoundingClientRect(); setTip({ x: r.left + 160, y: r.top, t: `${b.label}: ${b.tip}` }); }} onBlur={() => setTip(null)}><span className="bl">{b.label}</span><span className="track"><i style={{ width: `${Math.max(0, b.value) / max * 86}%` }} /><em>{b.text}</em></span></div>)}</div>}
    {tip && <div className="tip" style={{ left: Math.min(tip.x + 14, innerWidth - 270), top: tip.y + 16 }}>{tip.t}</div>}</figure>;
}
