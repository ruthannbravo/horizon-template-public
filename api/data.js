// Horizon data API: one private store for one person.
// Every request must carry the APP_KEY passphrase (set in Vercel → Settings → Environment Variables).
import { timingSafeEqual, createHash } from 'node:crypto';

const HASH = 'horizon';
const ID = /^(settings|d-\d{4}-\d{2}-\d{2})$/;
const MAX_BYTES = 256 * 1024;
// Progress photos live apart from the log, so loading the log stays quick. The app scrambles them before sending;
// this only accepts scrambled ones. 'key' holds the photo key, itself locked with the passphrase.
const PHOTOS = 'horizon:photos';
const PHOTO_ID = /^[a-z0-9]{6,32}$/;
const SEALED = /^v1\.[A-Za-z0-9+/=]{16}\.[A-Za-z0-9+/=]+$/;
const WRAPPED = /^k1(\.[A-Za-z0-9+/=_]+){4}$/;
const MAX_PHOTO = 400 * 1024;
const MAX_PHOTOS = 600; // about 100 MB, well inside a free database

// Find the database settings Vercel added, whatever prefix they were given:
// Upstash REST (…KV_REST_API_URL / …REDIS_REST_URL + token) or a plain Redis URL (REDIS_URL, KV_URL, …).
function findDb() {
  const env = process.env;
  for (const k of Object.keys(env)) {
    let t = null;
    if (k.endsWith('REDIS_REST_URL')) t = k.slice(0, -'REDIS_REST_URL'.length) + 'REDIS_REST_TOKEN';
    else if (k.endsWith('KV_REST_API_URL')) t = k.slice(0, -'KV_REST_API_URL'.length) + 'KV_REST_API_TOKEN';
    if (t && env[k] && env[t]) return { kind: 'rest', url: env[k], token: env[t] };
  }
  for (const k of Object.keys(env)) {
    if ((k.endsWith('REDIS_URL') || k.endsWith('KV_URL')) && /^rediss?:\/\//.test(env[k] || '')) return { kind: 'tcp', url: env[k] };
  }
  return null;
}

let storeP = null;
function store() {
  if (storeP) return storeP;
  const db = findDb();
  if (!db) return null;
  storeP = (async () => {
    if (db.kind === 'rest') {
      const { Redis } = await import('@upstash/redis');
      const r = new Redis({ url: db.url, token: db.token });
      return { get: (id) => r.hget(HASH, id), all: () => r.hgetall(HASH), set: (id, json) => r.hset(HASH, { [id]: json }), del: (id) => r.hdel(HASH, id),
        photos: { get: (id) => r.hget(PHOTOS, id), set: (id, v) => r.hset(PHOTOS, { [id]: v }), first: (id, v) => r.hsetnx(PHOTOS, id, v), del: (id) => r.hdel(PHOTOS, id), count: () => r.hlen(PHOTOS), clear: () => r.del(PHOTOS) } };
    }
    const { createClient } = await import('redis');
    const c = createClient({ url: db.url });
    c.on('error', () => {});
    await c.connect();
    return { get: (id) => c.hGet(HASH, id), all: () => c.hGetAll(HASH), set: (id, json) => c.hSet(HASH, id, json), del: (id) => c.hDel(HASH, id),
      photos: { get: (id) => c.hGet(PHOTOS, id), set: (id, v) => c.hSet(PHOTOS, id, v), first: (id, v) => c.hSetNX(PHOTOS, id, v), del: (id) => c.hDel(PHOTOS, id), count: () => c.hLen(PHOTOS), clear: () => c.del(PHOTOS) } };
  })();
  storeP.catch(() => { storeP = null; });
  return storeP;
}

const digest = (s) => createHash('sha256').update(String(s)).digest();
function authorized(req) {
  const key = process.env.APP_KEY;
  if (!key) return false; // fail closed if the passphrase was never set
  const got = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  return timingSafeEqual(digest(got), digest(key));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  // Local-only mode: no passphrase and no database set up. The app then keeps the log in each browser.
  // Nothing is stored or returned here. If a database exists, APP_KEY is required (fail closed).
  if (!process.env.APP_KEY && !findDb()) return res.status(200).json({ mode: 'local' });
  if (!process.env.APP_KEY) return res.status(500).json({ error: 'APP_KEY is not set in Vercel. Add it, then redeploy' });
  if (!authorized(req)) return res.status(401).json({ error: 'Wrong passphrase' });
  const sp = store();
  if (!sp) {
    // Names only, never values, and only after the passphrase check above.
    const seen = Object.keys(process.env).filter(k => /REDIS|KV_|UPSTASH/.test(k));
    return res.status(500).json({ error: seen.length
      ? 'Database settings are incomplete (found ' + seen.join(', ') + '). Reconnect the database in Vercel Storage, then redeploy'
      : 'Database is not connected. No database settings reached this deployment: connect Upstash in Vercel Storage, then redeploy' });
  }
  try {
    return await route(await sp, req, res);
  } catch (e) {
    return res.status(500).json({ error: 'Database error: ' + String((e && e.message) || e).slice(0, 120) });
  }
}

const plain = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
function same(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (!plain(a) || !plain(b)) return false;
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
}

// Three-way merge. base: what this device last saw. mine: what it has now. theirs: what is stored.
// Only what this device changed is applied on top of theirs; if both changed one value, mine wins.
function merge(base, mine, theirs) {
  if (same(mine, base)) return theirs;
  if (same(theirs, base) || theirs === undefined) return mine;
  if (plain(mine) && plain(theirs)) {
    const b = plain(base) ? base : {};
    const out = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      if (k === '__proto__') continue;
      const v = merge(b[k], mine[k], theirs[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const b = Array.isArray(base) ? base : [];
    const all = [...b, ...mine, ...theirs];
    if (all.length && all.every((x) => plain(x) && x.id)) {
      const by = (list) => new Map(list.map((x) => [x.id, x]));
      const B = by(b), M = by(mine), T = by(theirs);
      return [...new Set([...M.keys(), ...T.keys()])]
        .map((id) => merge(B.get(id), M.get(id), T.get(id))).filter((x) => x !== undefined);
    }
    if (all.length && all.every((x) => typeof x === 'string')) {
      return [...new Set([...theirs.filter((x) => mine.includes(x) || !b.includes(x)), ...mine.filter((x) => !b.includes(x))])];
    }
  }
  return mine;
}

async function photoRoute(ph, req, res) {
  const get = req.method === 'GET', id = get ? req.query.photo : req.body.photo;
  if (typeof id !== 'string' || !(id === 'key' || id === '*' || PHOTO_ID.test(id))) return res.status(400).json({ error: 'Bad id' });
  if (get) return res.status(200).json({ value: (id !== '*' && await ph.get(id)) || null });
  if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });
  const { value, first } = req.body;
  if (value === null) {
    if (id === 'key') return res.status(400).json({ error: 'The photo key can\'t be removed' });
    await (id === '*' ? ph.clear() : ph.del(id));
    return res.status(200).json({ ok: true });
  }
  if (id === '*' || typeof value !== 'string' || !(id === 'key' ? WRAPPED : SEALED).test(value)) return res.status(400).json({ error: 'Photos must be scrambled by the app first' });
  if (value.length > MAX_PHOTO) return res.status(413).json({ error: 'That photo is too large' });
  if (id === 'key' && first) {
    // Two devices may start at once: the first key wins and both use it.
    if (!Number(await ph.first(id, value))) return res.status(200).json({ ok: true, value: await ph.get(id) });
    return res.status(200).json({ ok: true });
  }
  if (id !== 'key' && (await ph.count()) > MAX_PHOTOS && !(await ph.get(id))) return res.status(413).json({ error: 'Photo space is full. Delete a few older photos first' });
  await ph.set(id, value);
  return res.status(200).json({ ok: true });
}

async function route(db, req, res) {
  if ((req.query && req.query.photo !== undefined) || (req.body && req.body.photo !== undefined)) return photoRoute(db.photos, req, res);
  if (req.method === 'GET') {
    const raw = (await db.all()) || {};
    const docs = {};
    for (const [id, v] of Object.entries(raw)) docs[id] = typeof v === 'string' ? JSON.parse(v) : v;
    return res.status(200).json({ docs });
  }
  if (req.method === 'PUT') {
    const { id, value, base } = req.body || {};
    if (!ID.test(id || '')) return res.status(400).json({ error: 'Bad id' });
    if (value === null || value === undefined) {
      await db.del(id);
      return res.status(200).json({ ok: true });
    }
    // If another device saved since this one last synced, keep both sets of changes.
    let next = value;
    let merged = false;
    if (base && typeof base === 'object') {
      const raw = await db.get(id);
      const now = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (now && !same(now, base)) { next = merge(base, value, now); merged = !same(next, value); }
    }
    const json = JSON.stringify(next);
    if (json.length > MAX_BYTES) return res.status(413).json({ error: 'Too large' });
    await db.set(id, json);
    return res.status(200).json(merged ? { ok: true, merged: next } : { ok: true });
  }
  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ error: 'Method not allowed' });
}
