// Accounts and saved test results. createApi() returns a handler used by both the dev server and server/start.mjs.
import { randomBytes, randomInt, scrypt, timingSafeEqual, createHash, randomUUID } from 'node:crypto'; import { promisify } from 'node:util';
import { openDb } from './db.mjs';
import * as sender from './send.mjs';
const derive = promisify(scrypt), sha = s => createHash('sha256').update(s).digest('hex'), MIN = 60000, DAY = 1440 * MIN;
class Fail extends Error { constructor(status, message) { super(message); this.status = status; } }
const hashPass = async p => { const salt = randomBytes(16); return salt.toString('hex') + ':' + (await derive(p, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 2 ** 26 })).toString('hex'); };
const checkPass = async (p, stored) => { const [s, h] = stored.split(':'); return timingSafeEqual(Buffer.from(h, 'hex'), await derive(p, Buffer.from(s, 'hex'), 32, { N: 32768, r: 8, p: 1, maxmem: 2 ** 26 })); };
export function cleanEmail(v) { const s = String(v ?? '').trim().toLowerCase(); if (s.length > 254 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(s)) throw new Fail(400, 'Enter a valid email address.'); return s; }
/** Behind a host's proxy every visitor has the proxy's address, so TRUST_PROXY=1 uses the last one that the proxy added. */
const address = req => (process.env.TRUST_PROXY === '1' && String(req.headers['x-forwarded-for'] ?? '').split(',').at(-1).trim()) || req.socket?.remoteAddress || '';
const cleanPass = v => { if (typeof v !== 'string' || v.length < 8 || v.length > 200) throw new Fail(400, 'Use a password with at least 8 characters.'); return v; };

/** The Android app is served from this address inside the phone, so it signs in with a token instead of a cookie. */
const APP = 'https://localhost';

export function createApi({ file, url, send = sender, now = Date.now } = {}) {
  const db = openDb({ file, url }), one = async (q, ...a) => (await db.all(q, ...a))[0], run = db.all;
  const hits = new Map();
  const limit = (key, max, span) => { const t = now(); if (hits.size > 5000) for (const [k, l] of hits) if (l.at(-1) < t - DAY) hits.delete(k); const l = (hits.get(key) ?? []).filter(x => x > t - span); if (l.length >= max) throw new Fail(429, 'Too many tries. Wait a while and try again.'); l.push(t); hits.set(key, l); };
  /** Online, accounts stay closed until codes can be sent and saved. Render's free plan wipes files, so it needs DATABASE_URL. */
  const isOpen = () => process.env.NODE_ENV !== 'production' || (send.delivery().email && (!!url || !process.env.RENDER || process.env.KEEP_FILES === '1'));
  const shown = u => u && { id: u.id, name: u.name, email: u.email };

  async function sendCode(owner, kind, to, why) {
    const old = await one('SELECT sent FROM codes WHERE owner=? AND kind=?', owner, kind); if (old && old.sent > now() - MIN) throw new Fail(429, 'A code was just sent. Wait one minute before asking for another.');
    limit('send:' + to, 5, 60 * MIN); const code = String(randomInt(1e6)).padStart(6, '0');
    try { await send.sendEmail(to, code, why); } catch (e) { console.error('Code not sent:', e.message); return false; }
    await run('INSERT INTO codes VALUES(?,?,?,?,0,?) ON CONFLICT(owner, kind) DO UPDATE SET hash=excluded.hash, expires=excluded.expires, tries=0, sent=excluded.sent', owner, kind, sha(owner + code), now() + 10 * MIN, now()); return true;
  }
  /** Each try is counted in the same step that reads the code, so many tries at once cannot get around the limit. */
  async function useCode(owner, kind, code) {
    const c = await one('SELECT expires FROM codes WHERE owner=? AND kind=?', owner, kind); if (!c || c.expires < now()) throw new Fail(400, 'This code has expired. Ask for a new one.');
    const t = await one('UPDATE codes SET tries=tries+1 WHERE owner=? AND kind=? AND tries<5 RETURNING hash', owner, kind); if (!t) throw new Fail(429, 'Too many wrong codes. Ask for a new one.');
    if (t.hash !== sha(owner + String(code ?? '').trim())) throw new Fail(400, 'That code is not right. Check it and try again.');
    if (!await one('DELETE FROM codes WHERE owner=? AND kind=? AND hash=? RETURNING owner', owner, kind, t.hash)) throw new Fail(400, 'This code has expired. Ask for a new one.');
  }
  const taken = async email => { if (await one('SELECT 1 FROM users WHERE email=?', email)) throw new Fail(409, 'An account with this email already exists. Sign in instead.'); };
  const cookie = (res, v, age) => res.setHeader('set-cookie', `moctest=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIE !== '1' ? '; Secure' : ''}`);
  const fromApp = req => req.headers.origin === APP;
  /** Signs in: a cookie for browsers, a token in the answer for the Android app. */
  const open = async (req, res, u) => { const t = randomBytes(32).toString('hex'); await run('DELETE FROM sessions WHERE expires<?', now()); await run('INSERT INTO sessions VALUES(?,?,?)', sha(t), u.id, now() + 30 * DAY); if (fromApp(req)) return { user: shown(u), token: t }; cookie(res, t, 30 * 86400); return { user: shown(u) }; };
  const token = req => (fromApp(req) ? /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization ?? '') : /(?:^|;\s*)moctest=([a-f0-9]{64})/.exec(req.headers.cookie ?? ''))?.[1];
  const who = async req => { const t = token(req); return t && one('SELECT u.* FROM sessions s JOIN users u ON u.id=s."user" WHERE s.hash=? AND s.expires>?', sha(t), now()); };
  const need = async req => await who(req) ?? (() => { throw new Fail(401, 'Sign in first.'); })();
  const pendingOf = async id => await one('SELECT * FROM pending WHERE id=? AND created>?', sha(String(id ?? '')), now() - DAY) ?? (() => { throw new Fail(400, 'This sign-up has expired. Start again.'); })();

  const post = {
    async signup(b, req, res, ip) {
      if (!isOpen()) throw new Fail(503, 'Accounts are not open yet. You can still learn and take tests without one.');
      const name = String(b.name ?? '').trim().slice(0, 80); if (!name) throw new Fail(400, 'Enter your name.');
      const email = cleanEmail(b.email), pass = cleanPass(b.password); limit('signup:' + ip, 10, 60 * MIN); await taken(email);
      const id = randomBytes(24).toString('hex'), own = sha(id); await run('DELETE FROM pending WHERE created<?', now() - DAY); await run('DELETE FROM codes WHERE expires<?', now() - DAY);
      await run('INSERT INTO pending(id,name,email,pass,created) VALUES(?,?,?,?,?)', own, name, email, await hashPass(pass), now());
      return { pending: id, email, sent: await sendCode(own, 'email', email, 'confirm your email') };
    },
    async resend(b) { const p = await pendingOf(b.pending); if (!await sendCode(p.id, 'email', p.email, 'confirm your email')) throw new Fail(502, 'The code could not be sent. Try again later.'); return {}; },
    async verify(b, req, res) {
      const p = await pendingOf(b.pending); await useCode(p.id, 'email', b.code); await taken(p.email);
      const u = { id: randomUUID(), name: p.name, email: p.email }; if (!await one('INSERT INTO users(id,name,email,pass,created) VALUES(?,?,?,?,?) ON CONFLICT(email) DO NOTHING RETURNING id', u.id, u.name, u.email, p.pass, now())) await taken(p.email);
      await run('DELETE FROM pending WHERE id=?', p.id); return open(req, res, u);
    },
    async login(b, req, res, ip) { const email = String(b.email ?? '').trim().toLowerCase(); limit('login:' + ip, 40, 15 * MIN); limit('login:' + email, 10, 15 * MIN); const u = await one('SELECT * FROM users WHERE email=?', email), ok = await checkPass(String(b.password ?? '').slice(0, 200), u?.pass ?? '00'.repeat(16) + ':' + '00'.repeat(32)); if (!u || !ok) throw new Fail(401, 'The email or password is not right.'); return open(req, res, u); },
    async logout(b, req, res) { const t = token(req); if (t) await run('DELETE FROM sessions WHERE hash=?', sha(t)); cookie(res, '', 0); return {}; },
    async forgot(b, req, res, ip) { const email = cleanEmail(b.email); limit('forgot:' + ip, 10, 60 * MIN); const u = await one('SELECT id FROM users WHERE email=?', email); if (u) void sendCode('reset:' + email, 'email', email, 'set a new password').catch(() => {}); return {}; },
    async reset(b, req, res, ip) { const email = cleanEmail(b.email), pass = cleanPass(b.password); limit('reset:' + ip, 20, 60 * MIN); await useCode('reset:' + email, 'email', b.code); const u = await one('SELECT * FROM users WHERE email=?', email); if (!u) throw new Fail(400, 'This code has expired. Ask for a new one.'); await run('UPDATE users SET pass=? WHERE id=?', await hashPass(pass), u.id); await run('DELETE FROM sessions WHERE "user"=?', u.id); return open(req, res, u); },
    async delete(b, req, res) { const u = await need(req); limit('delete:' + u.id, 10, 15 * MIN); if (!await checkPass(String(b.password ?? '').slice(0, 200), u.pass)) throw new Fail(401, 'The password is not right.'); await run('DELETE FROM users WHERE id=?', u.id); cookie(res, '', 0); return {}; },
    async attempt(b, req) { const u = await need(req), a = b.attempt; if (!a || typeof a.id !== 'string' || a.id.length > 60 || !a.finishedAt) throw new Fail(400, 'This test could not be saved.'); if ((await one('SELECT count(*) n FROM attempts WHERE "user"=?', u.id)).n > 5000) throw new Fail(400, 'This account is full.'); await run('INSERT INTO attempts VALUES(?,?,?) ON CONFLICT("user", id) DO UPDATE SET body=excluded.body', u.id, a.id, JSON.stringify(a)); return {}; },
    async learned(b, req) { const u = await need(req), l = b.learned; if (!l || typeof l !== 'object' || Array.isArray(l) || JSON.stringify(l).length > 50000) throw new Fail(400, 'Your learning progress could not be saved.'); await run('INSERT INTO learned VALUES(?,?) ON CONFLICT("user") DO UPDATE SET body=excluded.body', u.id, JSON.stringify(l)); return {}; },
  };
  const read = req => new Promise((ok, no) => { let n = 0; const parts = []; req.on('data', d => { n += d.length; if (n > 4e6) { no(new Fail(413, 'This is too large to save.')); req.destroy(); } else parts.push(d); }); req.on('end', () => { try { const v = JSON.parse(Buffer.concat(parts).toString() || '{}'); ok(v && typeof v === 'object' ? v : {}); } catch { no(new Fail(400, 'The request was not readable.')); } }); req.on('error', no); });

  async function api(req, res) {
    const url = new URL(req.url, 'http://x'); if (!url.pathname.startsWith('/api/')) return false;
    const reply = (status, body) => { res.statusCode = status; res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(body)); };
    if (fromApp(req)) { res.setHeader('access-control-allow-origin', APP); res.setHeader('vary', 'origin'); if (req.method === 'OPTIONS') { res.setHeader('access-control-allow-headers', 'content-type, authorization'); res.setHeader('access-control-allow-methods', 'GET, POST'); res.setHeader('access-control-max-age', '86400'); res.statusCode = 204; res.end(); return true; } }
    try {
      const [name, id] = url.pathname.slice(5).split('/');
      if (req.method === 'GET') {
        if (name === 'status') reply(200, { user: shown(await who(req)) ?? null, delivery: send.delivery(), open: isOpen() });
        else if (name === 'learned') reply(200, { learned: JSON.parse((await one('SELECT body FROM learned WHERE "user"=?', (await need(req)).id))?.body ?? '{}') });
        else if (name === 'attempts' && !id) reply(200, { ids: (await db.all('SELECT id FROM attempts WHERE "user"=?', (await need(req)).id)).map(x => x.id) });
        else if (name === 'attempts') { const r = await one('SELECT body FROM attempts WHERE "user"=? AND id=?', (await need(req)).id, decodeURIComponent(id)); if (!r) throw new Fail(404, 'Not found.'); reply(200, { attempt: JSON.parse(r.body) }); }
        else throw new Fail(404, 'Not found.');
      } else if (req.method === 'POST' && Object.hasOwn(post, name)) {
        // Another site cannot send JSON here without the browser asking first, and its origin would not match.
        if (!/^application\/json/.test(req.headers['content-type'] ?? '') || (req.headers.origin && !fromApp(req) && new URL(req.headers.origin).host !== req.headers.host)) throw new Fail(403, 'This request came from another site.');
        reply(200, await post[name](await read(req), req, res, address(req)));
      } else throw new Fail(404, 'Not found.');
    } catch (e) { if (!(e instanceof Fail)) console.error(e); if (!res.headersSent) reply(e.status ?? 500, { error: e instanceof Fail ? e.message : 'Something went wrong on the server. Try again.' }); }
    return true;
  }
  return Object.assign(api, { check: () => db.all('SELECT 1 AS ok'), close: () => db.close() });
}
