import { features, INPUT, type Sparse, type TextQ } from './features.ts';
import { Net } from './nn.ts';
import { SEED, FILL } from './seed.ts';
import { TOPICS, TOPIC_INDEX, type SubjectId } from './taxonomy.ts';

export const HIDDEN = 48;
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
type Row = { x: Sparse; y: number; w?: number };

/** Expands the seed wordings into varied samples. */
export function seedSamples(perTopic: number, rnd: () => number): Row[] {
  const pick = <T,>(a: T[]) => a[rnd() * a.length | 0], out: Row[] = [];
  const fill = (s: string) => s.replace(/\{([npwc])\}/g, (_, k) => k === 'n' ? String(rnd() * (rnd() < 0.3 ? 2000 : 90) + 1 | 0) : pick(FILL[k as 'p' | 'w' | 'c']));
  const lead = ['', '', '', '', 'Directions: ', 'Choose the most appropriate answer: ', 'Choose the correct answer. '];
  for (const [id, block] of Object.entries(SEED)) {
    const y = TOPIC_INDEX.get(id)!, lines = block.split('\n'), terms = lines.filter(l => l[0] === '+').flatMap(l => l.slice(1).trim().split(' ')), ex = lines.filter(l => l[0] !== '+');
    const mcq = ex.filter(l => l.includes(' | '));
    for (let k = 0; k < perTopic; k++) {
      if (rnd() < 0.25) {
        const n = 3 + rnd() * 7 | 0, at = rnd() * terms.length | 0, w = Array.from({ length: n }, (_, i) => rnd() < 0.5 ? terms[(at + i) % terms.length] : pick(terms));
        out.push({ x: features({ text: fill(w.join(' ')), options: mcq.length && rnd() < 0.5 ? fill(pick(mcq).split(' | ')[1]).split('/') : [] }), y }); continue;
      }
      const [q, o] = pick(ex).split(' | '); let toks = fill(q).split(' '); if (rnd() < 0.7) toks = toks.filter(() => rnd() > 0.14);
      if (rnd() < 0.3) toks.push(pick(terms), pick(terms));
      const sep = toks.join(' ').indexOf('. '), all = toks.join(' ');
      // Printed papers often put the instruction once above a group of questions.
      const split = sep > 15 && rnd() < 0.5, text = split ? all.slice(sep + 2) : lead[rnd() * lead.length | 0] + all, options = o && rnd() < 0.85 ? fill(o).split('/') : [];
      let context = split ? all.slice(0, sep) : undefined; let body = text;
      if (split && rnd() < 0.25 && /spell|odd|figure|different/i.test(all)) body = '';
      if (id === 'comprehension' && rnd() < 0.6) context = 'Read the following passage carefully and answer the questions given below it. ' + Array.from({ length: 60 }, () => pick(FILL.w)).join(' ').toLowerCase();
      out.push({ x: features({ text: body, options, context }), y });
    }
  }
  return out;
}

export function maskFor(subjects?: SubjectId[]): boolean[] | undefined { return subjects?.length ? TOPICS.map(t => subjects.includes(t.subject)) : undefined; }

export function classify(net: Net, q: TextQ, subjects?: SubjectId[]): { topic: string; p: number } {
  const p = net.predict(features(q), maskFor(subjects)); let b = 0; for (let i = 1; i < p.length; i++) if (p[i] > p[b]) b = i;
  return { topic: TOPICS[b].id, p: p[b] };
}
export function trainBase(epochs: number, perTopic: number, seed = 7, extra: Row[] = [], log?: (e: number, loss: number) => void): Net {
  const rnd = rng(seed), net = new Net(INPUT, HIDDEN, TOPICS.length, rnd);
  for (let e = 0; e < epochs; e++) { const loss = net.train([...seedSamples(perTopic, rnd), ...extra], { lr: e < epochs * 0.6 ? 0.004 : 0.0012, rnd }); log?.(e, loss); }
  return net;
}
export interface Lesson { q: TextQ; topic: string; weight: number }
/** Learn from the user's own papers: their corrections, plus questions the network is already sure about. */
export function fineTune(base: Net, lessons: Lesson[], epochs = 6, onEpoch?: (e: number, of: number) => void): { net: Net; before: number; after: number; kept: boolean } {
  const rnd = rng(11), net = Net.load(base.save()), check = seedSamples(12, rng(999));
  const acc = (n: Net) => check.filter(r => { const p = n.predict(r.x); let b = 0; for (let i = 1; i < p.length; i++) if (p[i] > p[b]) b = i; return b === r.y; }).length / check.length;
  const rows = lessons.map(l => ({ x: features(l.q), y: TOPIC_INDEX.get(l.topic)!, w: l.weight }));
  for (let e = 0; e < epochs; e++) { net.train([...rows, ...seedSamples(12, rnd)], { lr: 0.0008, rnd, drop: 0.2 }); onEpoch?.(e + 1, epochs); }
  const before = acc(base), after = acc(net), kept = after >= before - 0.03;
  return { net: kept ? net : base, before, after, kept };
}

const SUBJ = [...new Set(TOPICS.map(t => t.subject))], TS = TOPICS.map(t => SUBJ.indexOf(t.subject));
const FRAME = /\b(?:With (?:reference|regard) to|Consider the following(?: statements?| pairs?| events?)?|Select the (?:in)?correct (?:answer|match|statements?|suggestions?|clusters?)(?: (?:using|from) (?:the )?codes?)?(?: given)?(?: below| above)?|Which of the (?:following )?(?:above )?(?:statements?|pairs?)(?: given above)?(?: (?:is\/are|are|is))?(?: not)?(?: (?:in)?correct(?:ly matched)?)?|Match the following|List\s?[-—–]?\s?[I1lT]{1,3}\b|using the codes given below)/gi;
/** "Consider the following statements … select the correct answer using the codes given below" says nothing about the topic, and there is a lot of it. */
export function withoutFrame(q: TextQ): TextQ {
  if (!/consider the following|codes? given|match the (?:following|\w+ (?:in|mentioned))|List\s?[-—–]\s?I/i.test(q.text)) return q;
  const text = q.text.replace(/(\w)-\n(?=[a-z])/g, '$1').replace(/\s+/g, ' ').replace(FRAME, ' ').replace(/\(\s?[ivlx1]{1,4}\s?\)/gi, ' ').replace(/(?:^| )[a-dA-D1-4][.)] /g, ' ');
  return { ...q, text, options: (q.options ?? []).every((o, i) => o === 'ABCDE'[i] || /^(?:only|and|both|neither|nor|[\d\s,()ivxlIVABCD.–-])+$/i.test(o)) ? [] : q.options };
}
/** Sort a whole paper at once. Papers run in sections, so each question's neighbours hint at its subject. */
export function classifyPaper(net: Net, qs: TextQ[], subjects?: SubjectId[], topics?: string[]): { topic: string; p: number }[] {
  const mask = topics ? TOPICS.map(t => topics.includes(t.id)) : maskFor(subjects), raw = qs.map(q => net.predict(features(withoutFrame(q)), mask)), S = SUBJ.length;
  const toSubj = (p: Float32Array) => { const s = new Float32Array(S); for (let c = 0; c < p.length; c++) s[TS[c]] += p[c]; return s; };
  let cur = raw;
  for (let it = 0; it < 3; it++) {
    const sub = cur.map(toSubj);
    cur = raw.map((p, i) => {
      const prior = new Float32Array(S); let tot = 0;
      for (let d = 1; d <= 4; d++) for (const j of [i - d, i + d]) if (sub[j]) { const w = 1 / (d + 0.5); for (let s = 0; s < S; s++) prior[s] += w * sub[j][s]; tot += w; }
      if (!tot) return p;
      const z = Float32Array.from(p, (v, c) => v * (0.03 + prior[TS[c]] / tot)); let sum = 0; for (const v of z) sum += v; return z.map(v => v / sum);
    });
  }
  return cur.map(p => { let b = 0; for (let i = 1; i < p.length; i++) if (p[i] > p[b]) b = i; return { topic: TOPICS[b].id, p: p[b] }; });
}
