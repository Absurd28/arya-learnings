import { useState } from 'react';
/** index.html sets the first theme before anything is drawn: the last choice, or the device setting. */
export default function Theme() {
  const root = document.documentElement, [dark, setDark] = useState(root.dataset.theme === 'dark'), name = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return <button type="button" className="theme" aria-label={name} title={name} onClick={() => { const t = dark ? 'light' : 'dark'; root.dataset.theme = t; setDark(!dark); try { localStorage.setItem('theme', t); } catch { /* private window: lasts until reload */ } }}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> : <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" />}</svg></button>;
}
