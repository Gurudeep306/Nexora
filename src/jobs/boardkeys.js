// Jobs: the keys for job boards that need one (Adzuna, Jooble), set by staff in
// Admin → Jobs → Overview → Sources (owner, 2026-12-21: no server settings to
// edit from a phone). Kept in core site_settings, sealed by src/vault.js; only
// the last four characters ever come back. ADZUNA_APP_ID / ADZUNA_APP_KEY and
// JOOBLE_KEY in the environment still work when nothing is saved here.
'use strict';

const { get, run } = require('../db');
const { seal, open } = require('../vault');

const KEY = 'jobs_board_keys';
const last4 = (s) => String(s || '').slice(-4);
const fail = (msg, status = 400) => Object.assign(new Error(msg), { status });

// What each board needs, and where staff get it (free, one account each).
const BOARDS = {
  adzuna: { fields: ['appId', 'appKey'], getUrl: 'https://developer.adzuna.com/signup', note: 'Free. Register, then copy the Application ID and Application Key from your Adzuna account.' },
  jooble: { fields: ['key'], getUrl: 'https://in.jooble.org/api/about', note: 'Free, 100 requests a day. Use the India page; the key arrives by email.' },
};

const ENV = { adzuna: { appId: 'ADZUNA_APP_ID', appKey: 'ADZUNA_APP_KEY' }, jooble: { key: 'JOOBLE_KEY' } };

async function readRaw() {
  const row = await get('SELECT value FROM site_settings WHERE key = ?', [KEY]).catch(() => null);
  try { return (row && JSON.parse(row.value)) || {}; } catch { return {}; }
}

async function writeRaw(v, by) {
  await run(
    `INSERT INTO site_settings(key, value, updated_by, updated_at) VALUES(?,?,?,?)
     ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_by=excluded.updated_by, updated_at=excluded.updated_at`,
    [KEY, JSON.stringify(v), by || null, Date.now()],
  );
}

/** The keys a board's reader needs, or null when it has none. */
async function keysFor(id) {
  const all = await readRaw();
  const b = all[id] || {};
  if (id === 'adzuna') {
    const appId = b.appId ? open(b.appId) : process.env.ADZUNA_APP_ID;
    const appKey = b.appKey ? open(b.appKey) : process.env.ADZUNA_APP_KEY;
    return appId && appKey ? { appId, appKey } : null;
  }
  if (id === 'jooble') {
    const key = b.key ? open(b.key) : process.env.JOOBLE_KEY;
    return key ? { key } : null;
  }
  return null;
}

/** What staff see: per board, which fields are saved (last four only). */
async function view() {
  const all = await readRaw();
  const out = {};
  for (const [id, meta] of Object.entries(BOARDS)) {
    const b = all[id] || {};
    const saved = {};
    for (const f of meta.fields) saved[f] = b[f] ? b[`${f}Last4`] || '••••' : process.env[ENV[id][f]] ? 'server' : '';
    out[id] = { fields: meta.fields, saved, ready: meta.fields.every((f) => saved[f]), getUrl: meta.getUrl, note: meta.note };
  }
  return out;
}

/** Save or remove a board's keys. body: { board, values: { field: text } } | { board, remove: true } */
async function save(body = {}, by = null) {
  const meta = BOARDS[body.board];
  if (!meta) throw fail('Choose Adzuna or Jooble.');
  const all = await readRaw();
  const b = all[body.board] || {};
  if (body.remove) {
    delete all[body.board];
  } else {
    const values = body.values || {};
    for (const f of meta.fields) {
      if (values[f] == null || values[f] === '') continue;
      const v = String(values[f]).trim();
      if (v.length < 6 || v.length > 200 || /\s/.test(v)) throw fail(`That doesn't look like a ${f === 'appId' ? 'application ID' : 'key'}.`);
      b[f] = seal(v);
      b[`${f}Last4`] = last4(v);
    }
    all[body.board] = b;
  }
  await writeRaw(all, by);
  return view();
}

module.exports = { keysFor, view, save, BOARDS };
