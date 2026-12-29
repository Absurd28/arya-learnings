import { useEffect, useState } from 'react'; import { isApp } from './native.ts';
interface Prompt extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
const w = window as unknown as { installPrompt?: Prompt | null }, installed = () => isApp || matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
/** index.html keeps the browser's install offer, because it can arrive before the app has loaded. */
export default function Install() {
  const [gone, setGone] = useState(installed), [help, setHelp] = useState(false);
  useEffect(() => { const f = () => { setGone(true); setHelp(false); }; addEventListener('appinstalled', f); return () => removeEventListener('appinstalled', f); }, []);
  if (gone) return null;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
  const press = async () => { const p = w.installPrompt; if (!p) return setHelp(true); w.installPrompt = null; await p.prompt(); if ((await p.userChoice).outcome === 'accepted') setGone(true); };
  return <><button type="button" className="quiet install" onClick={() => void press()}>Install<span> app</span></button>
    {help && <dialog open className="modal" aria-labelledby="ins" onKeyDown={e => e.key === 'Escape' && setHelp(false)}><div><h2 id="ins">Install Arya Learnings</h2>{ios ? <ol><li>Open this page in Safari.</li><li>Tap the Share button.</li><li>Choose "Add to Home Screen", then "Add".</li></ol> : android ? <ol><li>Open this page in Chrome.</li><li>Open the browser menu (three dots).</li><li>Choose "Install app" or "Add to Home screen".</li></ol> : <ol><li>Open this page in Chrome or Edge.</li><li>Click the install icon at the right end of the address bar.</li><li>Choose "Install".</li></ol>}<p>If Arya Learnings is already installed, open it from your apps.</p><button autoFocus onClick={() => setHelp(false)}>Close</button></div></dialog>}</>;
}
