// Lets the installed app open without internet. Account requests always go to the server.
const CACHE = 'moctest-1', FIXED = /^\/(assets|ocr|icons)\//;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), page = await fetch('/', { cache: 'no-cache' }), html = await page.clone().text(); await c.put('/', page);
  await c.addAll(['/model.json', '/manifest.webmanifest', ...new Set([...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m => m[1]))]); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || /^\/library\/(?!index\.json$)/.test(u.pathname)) return;
  const key = e.request.mode === 'navigate' ? '/' : u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(CACHE); if (FIXED.test(key)) { const hit = await c.match(key); if (hit) return hit; }
    try { const r = await fetch(e.request); if (r.ok && r.status === 200) e.waitUntil(c.put(key, r.clone())); return r; } catch (err) { const hit = await c.match(key); if (hit) return hit; throw err; }
  })());
});
