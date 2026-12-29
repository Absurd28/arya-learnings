// npm run apk: builds the signed Android app and puts it in this folder as Arya-Learnings.apk.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { execSync } from 'node:child_process';
const root = path.resolve(import.meta.dirname, '..'), at = (...p) => path.join(root, ...p), win = process.platform === 'win32';
// Java cannot use a temporary folder whose path has an apostrophe, so Windows builds get a plain one.
const tmp = 'C:\\Users\\Public\\arya-build-tmp', java = win ? { JAVA_TOOL_OPTIONS: '-Djdk.net.unixdomain.tmpdir=' + tmp } : {}; if (win) fs.mkdirSync(tmp, { recursive: true });
const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, ...java, VITE_API: process.env.VITE_API || 'https://arya-learnings.onrender.com' } });
run('node scripts/copyAssets.mjs'); run('npx tsc --noEmit'); run('npx vite build --outDir dist-app --emptyOutDir');
// Android unpacks .gz files by itself and renames them, so the reading data goes in unpacked.
for (const f of fs.readdirSync(at('dist-app/ocr'))) if (f.endsWith('.gz')) { const p = at('dist-app/ocr', f); fs.writeFileSync(p.slice(0, -3), zlib.gunzipSync(fs.readFileSync(p))); fs.rmSync(p); }
fs.rmSync(at('dist-app/sw.js'), { force: true }); run('npx cap sync android'); run(`${win ? '.\\gradlew.bat' : './gradlew'} assembleRelease --console=plain -q -Pkotlin.compiler.execution.strategy=in-process`, at('android'));
const out = at('android/app/build/outputs/apk/release'), apk = ['app-release.apk', 'app-release-unsigned.apk'].find(f => fs.existsSync(path.join(out, f)));
fs.copyFileSync(path.join(out, apk), at('Arya-Learnings.apk')); console.log(`Arya-Learnings.apk, ${(fs.statSync(at('Arya-Learnings.apk')).size / 1e6).toFixed(1)} MB${apk.includes('unsigned') ? ' (NOT signed: android/keystore.properties is missing)' : ''}`);
