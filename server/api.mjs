// Accounts and saved test results. createApi() returns a handler used by both the dev server and server/start.mjs.
import { DatabaseSync } from 'node:sqlite'; import { randomBytes, randomInt, scrypt, timingSafeEqual, createHash, randomUUID } from 'node:crypto'; import { promisify } from 'node:util'; import fs from 'node:fs'; import path from 'node:path';
import * as sender from './send.mjs';
const derive = promisify(scrypt), sha = s => createHash('sha256').update(s).digest('hex'), MIN = 60000, DAY = 1440 * MIN;
class Fail extends Error { constructor(status, message) { super(message); this.status = status; } }
const hashPass = async p => { const salt = randomBytes(16); return salt.toString('hex') + ':' + (await derive(p, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 2 ** 26 })).toString('hex'); };
const checkPass = async (p, stored) => { const [s, h] = stored.split(':'); return timingSafeEqual(Buffer.from(h, 'hex'), await derive(p, Buffer.from(s, 'hex'), 32, { N: 32768, r: 8, p: 1, maxmem: 2 ** 26 })); };
export function cleanPhone(v) { let s = String(v ?? '').replace(/[\s()-]/g, ''); if (/^0?[6-9]\d{9}$/.test(s)) s = '+91' + s.slice(-10); else if (/^91[6-9]\d{9}$/.test(s)) s = '+' + s; if (!/^\+[1-9]\d{7,14}$/.test(s) || (s.startsWith('+91') && !/^\+91[6-9]\d{9}$/.test(s))) throw new Fail(400, 'Enter a valid mobile number, for example 98765 43210.'); return s; }
export function cleanEmail(v) { const s = String(v ?? '').trim().toLowerCase(); if (s.length > 254 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(s)) throw new Fail(400, 'Enter a valid email address.'); return s; }
/** Behind a host's proxy every visitor has the proxy's address, so TRUST_PROXY=1 uses the last one that the proxy added. */
const address = req => (process.env.TRUST_PROXY === '1' && String(req.headers['x-forwarded-for'] ?? '').split(',').at(-1).trim()) || req.socket?.remoteAddress || '';
const cleanPass = v => { if (typeof v !== 'string' || v.length < 8 || v.length > 200) throw new Fail(400, 'Use a password with at least 8 characters.'); return v; };

export function createApi({ file, send = sender, now = Date.now } = {}) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, phone TEXT UNIQUE, pass TEXT, created INTEGER);
    CREATE TABLE IF NOT EXISTS pending(id TEXT PRIMARY KEY, name TEXT, email TEXT, phone TEXT, pass TEXT, email_ok INTEGER DEFAULT 0, phone_ok INTEGER DEFAULT 0, created INTEGER);
    CREATE TABLE IF NOT EXISTS codes(owner TEXT, kind TEXT, hash TEXT, expires INTEGER, tries INTEGER, sent INTEGER, PRIMARY KEY(owner, kind));
    CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, user TEXT REFERENCES users(id) ON DELETE CASCADE, expires INTEGER);
    CREATE TABLE IF NOT EXISTS attempts(user TEXT REFERENCES users(id) ON DELETE CASCADE, id TEXT, body TEXT, PRIMARY KEY(user, id));
    CREATE TABLE IF NOT EXISTS learned(user TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, body TEXT);`);
  const one = (q, ...a) => db.prepare(q).get(...a), run = (q, ...a) => db.prepare(q).run(...a);
  const hits = new Map();
  const limit = (key, max, span) => { const t = now(); if (hits.size > 5000) for (const [k, l] of hits) if (l.at(-1) < t - DAY) hits.delete(k); const l = (hits.get(key) ?? []).filter(x => x > t - span); if (l.length >= max) throw new Fail(429, 'Too many tries. Wait a while and try again.'); l.push(t); hits.set(key, l); };
  const shown = u => u && { id: u.id, name: u.name, email: u.email, phone: u.phone };

  async function sendCode(owner, kind, to, why) {
    const old = one('SELECT sent FROM codes WHERE owner=? AND kind=?', owner, kind); if (old && old.sent > now() - MIN) throw new Fail(429, 'A code was just sent. Wait one minute before asking for another.');
    limit('send:' + to, 5, 60 * MIN); const code = String(randomInt(1e6)).padStart(6, '0');
    try { await (kind === 'phone' ? send.sendSms(to, code) : send.sendEmail(to, code, why)); } catch (e) { console.error('Code not sent:', e.message); return false; }
    run('INSERT OR REPLACE INTO codes VALUES(?,?,?,?,0,?)', owner, kind, sha(owner + code), now() + 10 * MIN, now()); return true;
  }
  function useCode(owner, kind, code) {
    const c = one('SELECT * FROM codes WHERE owner=? AND kind=?', owner, kind); if (!c || c.expires < now()) throw new Fail(400, 'This code has expired. Ask for a new one.');
    if (c.tries >= 5) throw new Fail(429, 'Too many wrong codes. Ask for a new one.');
    if (c.hash !== sha(owner + String(code ?? '').trim())) { run('UPDATE codes SET tries=tries+1 WHERE owner=? AND kind=?', owner, kind); throw new Fail(400, 'That code is not right. Check it and try again.'); }
    run('DELETE FROM codes WHERE owner=? AND kind=?', owner, kind);
  }
  const taken = (email, phone) => { if (one('SELECT 1 FROM users WHERE email=?', email)) throw new Fail(409, 'An account with this email already exists. Sign in instead.'); if (one('SELECT 1 FROM users WHERE phone=?', phone)) throw new Fail(409, 'An account with this mobile number already exists. Sign in instead.'); };
  const cookie = (res, v, age) => res.setHeader('set-cookie', `moctest=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIE !== '1' ? '; Secure' : ''}`);
  const open = (res, user) => { const t = randomBytes(32).toString('hex'); run('DELETE FROM sessions WHERE expires<?', now()); run('INSERT INTO sessions VALUES(?,?,?)', sha(t), user, now() + 30 * DAY); cookie(res, t, 30 * 86400); };
  const token = req => /(?:^|;\s*)moctest=([a-f0-9]{64})/.exec(req.headers.cookie ?? '')?.[1];
  const who = req => { const t = token(req); return t && one('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user WHERE s.hash=? AND s.expires>?', sha(t), now()); };
  const need = req => who(req) ?? (() => { throw new Fail(401, 'Sign in first.'); })();
  const pendingOf = id => one('SELECT * FROM pending WHERE id=? AND created>?', sha(String(id ?? '')), now() - DAY) ?? (() => { throw new Fail(400, 'This sign-up has expired. Start again.'); })();

  const post = {
    async signup(b, req, res, ip) {
      const name = String(b.name ?? '').trim().slice(0, 80); if (!name) throw new Fail(400, 'Enter your name.');
      const email = cleanEmail(b.email), phone = cleanPhone(b.phone), pass = cleanPass(b.password); limit('signup:' + ip, 10, 60 * MIN); taken(email, phone);
      const id = randomBytes(24).toString('hex'), own = sha(id); run('DELETE FROM pending WHERE created<?', now() - DAY); run('DELETE FROM codes WHERE expires<?', now() - DAY);
      run('INSERT INTO pending(id,name,email,phone,pass,created) VALUES(?,?,?,?,?,?)', own, name, email, phone, await hashPass(pass), now());
      const [e, p] = await Promise.all([sendCode(own, 'email', email, 'confirm your email'), sendCode(own, 'phone', phone)]); return { pending: id, email, phone, sent: { email: e, phone: p } };
    },
    async resend(b) { const p = pendingOf(b.pending), kind = b.kind === 'phone' ? 'phone' : 'email'; if (p[kind + '_ok']) return { sent: true }; if (!await sendCode(p.id, kind, p[kind], 'confirm your email')) throw new Fail(502, 'The code could not be sent. Try again later.'); return { sent: true }; },
    async verify(b, req, res) {
      const p = pendingOf(b.pending), kind = b.kind === 'phone' ? 'phone' : 'email'; useCode(p.id, kind, b.code); run(`UPDATE pending SET ${kind}_ok=1 WHERE id=?`, p.id);
      const q = one('SELECT * FROM pending WHERE id=?', p.id); if (!q.email_ok || !q.phone_ok) return { email: !!q.email_ok, phone: !!q.phone_ok };
      taken(q.email, q.phone); const id = randomUUID(); run('INSERT INTO users VALUES(?,?,?,?,?,?)', id, q.name, q.email, q.phone, q.pass, now()); run('DELETE FROM pending WHERE id=?', p.id); open(res, id);
      return { email: true, phone: true, user: shown(one('SELECT * FROM users WHERE id=?', id)) };
    },
    async login(b, req, res, ip) { const email = String(b.email ?? '').trim().toLowerCase(); limit('login:' + ip, 40, 15 * MIN); limit('login:' + email, 10, 15 * MIN); const u = one('SELECT * FROM users WHERE email=?', email), ok = await checkPass(String(b.password ?? '').slice(0, 200), u?.pass ?? '00'.repeat(16) + ':' + '00'.repeat(32)); if (!u || !ok) throw new Fail(401, 'The email or password is not right.'); open(res, u.id); return { user: shown(u) }; },
    async logout(b, req, res) { const t = token(req); if (t) run('DELETE FROM sessions WHERE hash=?', sha(t)); cookie(res, '', 0); return {}; },
    async forgot(b, req, res, ip) { const email = cleanEmail(b.email); limit('forgot:' + ip, 10, 60 * MIN); const u = one('SELECT id FROM users WHERE email=?', email); if (u) void sendCode('reset:' + email, 'email', email, 'set a new password').catch(() => {}); return {}; },
    async reset(b, req, res, ip) { const email = cleanEmail(b.email), pass = cleanPass(b.password); limit('reset:' + ip, 20, 60 * MIN); useCode('reset:' + email, 'email', b.code); const u = one('SELECT * FROM users WHERE email=?', email); if (!u) throw new Fail(400, 'This code has expired. Ask for a new one.'); run('UPDATE users SET pass=? WHERE id=?', await hashPass(pass), u.id); run('DELETE FROM sessions WHERE user=?', u.id); open(res, u.id); return { user: shown(u) }; },
    async delete(b, req, res) { const u = need(req); limit('delete:' + u.id, 10, 15 * MIN); if (!await checkPass(String(b.password ?? '').slice(0, 200), u.pass)) throw new Fail(401, 'The password is not right.'); run('DELETE FROM users WHERE id=?', u.id); cookie(res, '', 0); return {}; },
    async attempt(b, req) { const u = need(req), a = b.attempt; if (!a || typeof a.id !== 'string' || a.id.length > 60 || !a.finishedAt) throw new Fail(400, 'This test could not be saved.'); if (one('SELECT count(*) n FROM attempts WHERE user=?', u.id).n > 5000) throw new Fail(400, 'This account is full.'); run('INSERT OR REPLACE INTO attempts VALUES(?,?,?)', u.id, a.id, JSON.stringify(a)); return {}; },
    async learned(b, req) { const u = need(req), l = b.learned; if (!l || typeof l !== 'object' || Array.isArray(l) || JSON.stringify(l).length > 50000) throw new Fail(400, 'Your learning progress could not be saved.'); run('INSERT OR REPLACE INTO learned VALUES(?,?)', u.id, JSON.stringify(l)); return {}; },
  };
  const read = req => new Promise((ok, no) => { let n = 0; const parts = []; req.on('data', d => { n += d.length; if (n > 4e6) { no(new Fail(413, 'This is too large to save.')); req.destroy(); } else parts.push(d); }); req.on('end', () => { try { const v = JSON.parse(Buffer.concat(parts).toString() || '{}'); ok(v && typeof v === 'object' ? v : {}); } catch { no(new Fail(400, 'The request was not readable.')); } }); req.on('error', no); });

  return async function api(req, res) {
    const url = new URL(req.url, 'http://x'); if (!url.pathname.startsWith('/api/')) return false;
    const reply = (status, body) => { res.statusCode = status; res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(body)); };
    try {
      const [name, id] = url.pathname.slice(5).split('/');
      if (req.method === 'GET') {
        if (name === 'status') reply(200, { user: shown(who(req)) ?? null, delivery: send.delivery() });
        else if (name === 'learned') reply(200, { learned: JSON.parse(one('SELECT body FROM learned WHERE user=?', need(req).id)?.body ?? '{}') });
        else if (name === 'attempts' && !id) reply(200, { ids: db.prepare('SELECT id FROM attempts WHERE user=?').all(need(req).id).map(x => x.id) });
        else if (name === 'attempts') { const r = one('SELECT body FROM attempts WHERE user=? AND id=?', need(req).id, decodeURIComponent(id)); if (!r) throw new Fail(404, 'Not found.'); reply(200, { attempt: JSON.parse(r.body) }); }
        else throw new Fail(404, 'Not found.');
      } else if (req.method === 'POST' && Object.hasOwn(post, name)) {
        // Another site cannot send JSON here without the browser asking first, and its origin would not match.
        if (!/^application\/json/.test(req.headers['content-type'] ?? '') || (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) throw new Fail(403, 'This request came from another site.');
        reply(200, await post[name](await read(req), req, res, address(req)));
      } else throw new Fail(404, 'Not found.');
    } catch (e) { if (!(e instanceof Fail)) console.error(e); if (!res.headersSent) reply(e.status ?? 500, { error: e instanceof Fail ? e.message : 'Something went wrong on the server. Try again.' }); }
    return true;
  };
}
