// node checkLibrary.mjs : how often the topics in public/library match the hand-made labels (heldout = never used for training)
import fs from 'node:fs'; import { subjectOf } from '../src/core/taxonomy.ts';
for (const file of ['labels-heldout.json', 'labels.json']) { const L = JSON.parse(fs.readFileSync(new URL('../tests/' + file, import.meta.url))); let t = 0, s = 0, n = 0; const c = {};
  for (const [k, ok] of Object.entries(L)) { const [f, num] = k.split('#'); c[f] ??= JSON.parse(fs.readFileSync(new URL(`../public/library/AFCAT/AFCAT-${f}.json`, import.meta.url))).questions; const q = c[f].find(q => q.num === +num); if (!q) continue; n++; t += ok.includes(q.topic); s += ok.some(o => subjectOf(o) === subjectOf(q.topic)); }
  console.log(file, n, 'topic', (t / n * 100).toFixed(1) + '%', 'subject', (s / n * 100).toFixed(1) + '%'); }
