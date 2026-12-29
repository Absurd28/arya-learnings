// One small interface over two databases: a file (SQLite) at home, or Postgres (such as Neon) when DATABASE_URL is set.
import { mkdirSync } from 'node:fs'; import path from 'node:path';
const TABLES = big => `
  CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, pass TEXT, created ${big});
  CREATE TABLE IF NOT EXISTS pending(id TEXT PRIMARY KEY, name TEXT, email TEXT, pass TEXT, created ${big});
  CREATE TABLE IF NOT EXISTS codes(owner TEXT, kind TEXT, hash TEXT, expires ${big}, tries INTEGER, sent ${big}, PRIMARY KEY(owner, kind));
  CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, "user" TEXT REFERENCES users(id) ON DELETE CASCADE, expires ${big});
  CREATE TABLE IF NOT EXISTS attempts("user" TEXT REFERENCES users(id) ON DELETE CASCADE, id TEXT, body TEXT, PRIMARY KEY("user", id));
  CREATE TABLE IF NOT EXISTS learned("user" TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, body TEXT);`;
/** Returns all(query, ...values), which gives the rows. Queries use ? for values and must work in both databases. */
export function openDb({ file, url }) {
  if (url) {
    let ready;
    const connect = async () => { const { default: postgres } = await import('postgres'), sql = postgres(url, { max: 5, idle_timeout: 20, connect_timeout: 15, prepare: false, onnotice() {}, types: { big: { to: 20, from: [20], parse: Number, serialize: String } } }); try { await sql.unsafe(TABLES('BIGINT')).simple(); } catch (e) { await sql.end({ timeout: 1 }).catch(() => {}); throw e; } return sql; };
    return { async all(q, ...a) { const sql = await (ready ??= connect().catch(e => { ready = null; throw e; })); let n = 0; return sql.unsafe(q.replace(/\?/g, () => '$' + ++n), a); }, async close() { await (await ready)?.end({ timeout: 2 }); } };
  }
  let db; const start = async () => { const { DatabaseSync } = await import('node:sqlite'); if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true }); db = new DatabaseSync(file); db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;' + TABLES('INTEGER')); }; let ready;
  return { async all(q, ...a) { await (ready ??= start()); return db.prepare(q).all(...a); }, async close() { await ready; db?.close(); } };
}
