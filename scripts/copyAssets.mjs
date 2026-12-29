// Keeps OCR fully local: copies its engine and the English + Hindi data into public/ocr.
import fs from 'node:fs'; import path from 'node:path'; const nm = p => path.join(import.meta.dirname, '../node_modules', p), out = path.join(import.meta.dirname, '../public/ocr'); fs.mkdirSync(out, { recursive: true });
const put = (a, b = path.basename(a)) => { const t = path.join(out, b); if (!fs.existsSync(t) || fs.statSync(t).size !== fs.statSync(a).size) fs.copyFileSync(a, t); };
put(nm('tesseract.js/dist/worker.min.js')); for (const f of fs.readdirSync(nm('tesseract.js-core'))) if (/lstm.*\.wasm(\.js)?$/.test(f)) put(nm('tesseract.js-core/' + f)); for (const l of ['eng', 'hin']) put(nm(`@tesseract.js-data/${l}/4.0.0_best_int/${l}.traineddata.gz`));
