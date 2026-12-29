// node pics.mjs <out.png> <parsed.json...> : contact sheet of every question with picture options, to check the cuts by eye
import fs from 'node:fs'; import { createCanvas, loadImage } from '@napi-rs/canvas';
const [o, ...files] = process.argv.slice(2), rows = [];
for (const f of files) for (const q of JSON.parse(fs.readFileSync(f)).questions) if (q.options.every((x, i) => x === 'ABCDE'[i])) rows.push({ n: f.match(/-(\d\d-\d\d.*)\.json/)[1] + ' Q' + q.num + ' ans ' + q.answer, im: await Promise.all([q.image, ...(q.optionImages ?? [])].map(x => x ? loadImage(x) : null)) });
const W = 1500, half = W / 2, hs = rows.map(r => Math.max(40, ...r.im.map((i, k) => i ? Math.min(150, i.height * (k ? 0.75 : Math.min(0.6, 300 / i.width))) : 0)) + 26); let y = [0, 0]; const pos = hs.map(h => { const c = y[0] <= y[1] ? 0 : 1, p = [c * half, y[c]]; y[c] += h; return p; });
const c = createCanvas(W, Math.max(...y)), g = c.getContext('2d'); g.fillStyle = '#cde'; g.fillRect(0, 0, W, c.height); g.font = '14px sans-serif';
rows.forEach((r, j) => { let [x, t] = pos[j]; g.fillStyle = r.im[0] ? '#000' : '#c00'; g.fillText(r.n + (r.im[0] ? '' : ' NO PICTURE'), x + 4, t + 14); x += 4; r.im.forEach((i, k) => { if (!i) return; const s = Math.min(k ? 0.75 : Math.min(0.6, 300 / i.width), 150 / i.height, k ? 100 / i.width : 1); g.drawImage(i, x, t + 18, i.width * s, i.height * s); x += k ? 106 : 306; }); });
fs.writeFileSync(o, c.toBuffer('image/png')); console.log(rows.length, W, c.height);
