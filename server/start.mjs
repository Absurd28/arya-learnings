// npm start: serves the built app from dist together with the account API.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createApi } from './api.mjs';
const root = path.resolve(import.meta.dirname, '..'), dist = path.join(root, 'dist'), api = createApi({ file: process.env.DATA_FILE || path.join(root, 'server/data/moctest.db'), url: process.env.DATABASE_URL }), port = +(process.env.PORT || 8080), host = process.env.HOST || '127.0.0.1';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer(async (req, res) => {
  if (await api(req, res)) return;
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.statusCode = 400; return res.end(); }
  const f = path.join(dist, p === '/' ? 'index.html' : p); if (!f.startsWith(dist + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.statusCode = 404; return res.end('Not found'); }
  res.setHeader('content-type', TYPES[path.extname(f)] ?? 'application/octet-stream'); res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('cache-control', p.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache'); const zip = /\.(html|m?js|css|json|webmanifest|wasm)$/.test(f); res.setHeader('vary', 'accept-encoding');
  if (zip && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) { res.setHeader('content-encoding', 'gzip'); fs.createReadStream(f).pipe(zlib.createGzip()).pipe(res); } else fs.createReadStream(f).pipe(res);
}).listen(port, host, () => console.log(`Arya Learnings is running at http://${host}:${port}`));
if (process.env.DATABASE_URL) api.check().then(() => console.log('The accounts database answered.'), e => console.error('The accounts database did not answer:', e.message));
