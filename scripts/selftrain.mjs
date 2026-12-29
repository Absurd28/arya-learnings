// node selftrain.mjs <parsedDir> <seed> [out] : seed model → label real papers → retrain on both. Labelled test questions never enter training.
import fs from 'node:fs'; import { trainBase, classifyPaper } from '../src/core/classifier.ts'; import { features } from '../src/core/features.ts'; import { Net } from '../src/core/nn.ts'; import { TOPIC_INDEX, subjectOf } from '../src/core/taxonomy.ts';
const [dir, seed, out, show] = process.argv.slice(2), T = f => JSON.parse(fs.readFileSync(new URL('../tests/' + f, import.meta.url)));
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort(), papers = files.map(f => ({ key: f.replace('AFCAT-', '').replace('.json', ''), qs: JSON.parse(fs.readFileSync(`${dir}/${f}`)).questions }));
const norm = q => (q.text + '|' + q.options.join('|')).toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim(), sets = { heldout: T('labels-heldout.json'), first: T('labels.json') };
const banned = new Set(papers.flatMap(p => p.qs.filter(q => sets.heldout[p.key + '#' + q.num] || sets.first[p.key + '#' + q.num]).map(norm)));
function evaluate(net, name) { const r = {}; let bad = []; for (const [n, L] of Object.entries(sets)) { let t = 0, s = 0, N = 0; for (const p of papers) { const c = classifyPaper(net, p.qs); p.qs.forEach((q, i) => { const ok = L[p.key + '#' + q.num]; if (!ok) return; N++; if (ok.includes(c[i].topic)) t++; else if (n === 'heldout') bad.push(`${p.key}#${q.num} want ${ok} got ${c[i].topic} ${c[i].p.toFixed(2)} | ${q.text.slice(0, 70).replace(/\n/g, ' ')}`); if (ok.some(o => subjectOf(o) === subjectOf(c[i].topic))) s++; }); } r[n] = `topic ${(t / N * 100).toFixed(1)}% subject ${(s / N * 100).toFixed(1)}% (n=${N})`; } console.log(`seed ${seed} ${name.padEnd(12)} heldout ${r.heldout} | first set ${r.first}`); return bad; }
let net = trainBase(14, 90, +seed); evaluate(net, 'seed+order');
let bad; for (let round = 1; round <= 2; round++) {
  const extra = []; for (const p of papers) classifyPaper(net, p.qs).forEach((c, i) => { const q = p.qs[i]; if (c.p > 0.55 && !banned.has(norm(q))) extra.push({ x: features(q), y: TOPIC_INDEX.get(c.topic), w: 0.8 }); });
  net = trainBase(12, 60, +seed + round, extra); bad = evaluate(Net.load(net.save()), `round ${round} +${extra.length}`);
}
if (show) console.log(bad.join('\n')); if (out && out !== '-') { fs.writeFileSync(out, net.save()); console.log('saved'); }
