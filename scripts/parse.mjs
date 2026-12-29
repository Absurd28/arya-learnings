// node parse.mjs <outDir> <pdf...> : parse papers to JSON and print a quality line for each
import fs from 'node:fs'; import path from 'node:path';
import { env, openPdf, closeOcr } from './nodeEnv.mjs'; import { ingestPdf } from '../src/core/ingest.ts';
const [dir, ...files] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
for (const f of files) {
  const t = Date.now(), r = await ingestPdf(await openPdf(f), env), q = r.questions, nums = new Set(q.map(x => x.num));
  const miss = []; for (let i = 1; i <= Math.max(100, ...nums); i++) if (!nums.has(i)) miss.push(i);
  const noOpt = q.filter(x => x.options.join('') === 'ABCD').length;
  console.log(path.basename(f).padEnd(32), r.method, 'q=' + q.length, 'answers=' + q.filter(x => x.answer !== null).length, 'pictures=' + q.filter(x => x.image).length, 'letterOnly=' + noOpt, 'ctx=' + q.filter(x => x.context).length, 'missing=' + miss.slice(0, 12).join(','), ((Date.now() - t) / 1000).toFixed(1) + 's');
  fs.writeFileSync(path.join(dir, path.basename(f, '.pdf') + '.json'), JSON.stringify(r));
}
await closeOcr();
