// node train.mjs <parsedDir> [out.json] [epochs] [perTopic] [seed]
import fs from 'node:fs'; import { trainBase } from '../src/core/classifier.ts'; import { Net } from '../src/core/nn.ts'; import { loadTest, score } from './evalNet.mjs';
const [dir, out, ep = 14, per = 90, seed = 7, show] = process.argv.slice(2), t = Date.now(); let last;
const net = trainBase(+ep, +per, +seed, [], (e, l) => last = l), test = loadTest(dir), q8 = Net.load(net.save()), r = score(q8, test);
console.log(`seed ${seed} epochs ${ep} per ${per} loss ${last.toFixed(3)} params ${net.params} topic ${(r.topic * 100).toFixed(1)}% subject ${(r.subject * 100).toFixed(1)}% n=${r.n} ${((Date.now() - t) / 1000).toFixed(0)}s`);
if (show) console.log(r.bad.join('\n')); if (out && out !== '-') { fs.writeFileSync(out, net.save()); console.log('saved', (fs.statSync(out).size / 1024 | 0) + ' KB'); }
