// Jobs: lasting keys and lookups across the two stores
// (docs/jobs/research/fetching.md §4.1).
//
// Openings live in the local jobs store; what members make (trackers,
// reports, hand-added openings) lives in core. A statement may not join the
// two, so rows are matched here by id, and each tracker row also keeps the
// opening's lasting key (source:company:the job's own id). If the local file
// were ever rebuilt and ids changed, a saved opening finds its row again by
// that key.
'use strict';

const { all, get, run } = require('../db');

const CHUNK = 400;

/** Map of id → row for the given opening ids (only the listed columns). */
async function openingsByIds(ids, cols = 'id') {
  const list = [...new Set(ids.map(Number).filter((n) => Number.isInteger(n) && n > 0))];
  const out = new Map();
  for (let i = 0; i < list.length; i += CHUNK) {
    const part = list.slice(i, i + CHUNK);
    const rows = await all(`SELECT ${cols} FROM jobs_openings WHERE id IN (${part.map(() => '?').join(',')})`, part);
    for (const r of rows) out.set(Number(r.id), r);
  }
  return out;
}

/** The opening's lasting key, or null: "source:company:external id" of its first source. */
async function keyOf(openingId) {
  const r = await get('SELECT source_id, company_id, external_id FROM jobs_opening_sources WHERE opening_id = ? ORDER BY first_seen LIMIT 1', [openingId]);
  return r ? `${r.source_id}:${r.company_id}:${r.external_id}` : null;
}

/** The opening id a lasting key names now, or null. */
async function idOfKey(key) {
  const m = /^([^:]+):([^:]+):(.+)$/.exec(String(key || ''));
  if (!m) return null;
  const r = await get('SELECT opening_id FROM jobs_opening_sources WHERE source_id = ? AND company_id = ? AND external_id = ?', [m[1], m[2], m[3]]);
  return r ? Number(r.opening_id) : null;
}

let trackerReady = null;
/** Older tracker tables get the key, a small snapshot (title, company) and the next step once. */
function ensureTrackerColumns() {
  if (!trackerReady) {
    trackerReady = (async () => {
      const have = new Set((await all('PRAGMA table_info(jobs_tracker)')).map((c) => c.name));
      for (const [col, type] of [['opening_key', 'TEXT'], ['title_snap', 'TEXT'], ['company_snap', 'TEXT'], ['next_at', 'TEXT'], ['next_what', 'TEXT'], ['reminded', 'TEXT']]) {
        if (!have.has(col)) await run(`ALTER TABLE jobs_tracker ADD COLUMN ${col} ${type}`);
      }
    })().catch((e) => {
      trackerReady = null;
      throw e;
    });
  }
  return trackerReady;
}

module.exports = { openingsByIds, keyOf, idOfKey, ensureTrackerColumns };
