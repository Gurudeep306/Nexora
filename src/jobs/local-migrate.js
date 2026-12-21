// Jobs: the first start with the local jobs store (docs/jobs/research/fetching.md §4.1).
//
// Until 2026-12-21 the openings lived in Turso (core). They now live in a
// local file on the server (store `jobs`). On the first start with an empty
// local file, everything already read is copied across with the same ids, so
// trackers, reports and links keep pointing at the same openings. Runs once;
// a local file that already has openings is left alone. With one database
// (local development, tests) there is nothing to move.
'use strict';

const { all, allFrom, run, runMany, storeIsLocal } = require('../db');
const { ensureJobsSchema } = require('./schema');

// Parents first, so nothing refers to a row that is not there yet.
const TABLES = ['jobs_sources', 'jobs_companies', 'jobs_openings', 'jobs_opening_sources', 'jobs_opening_versions', 'jobs_pending_companies', 'jobs_discover'];
const PAGE = 500;

const ident = (s) => /^[a-z_][a-z0-9_]*$/i.test(s);

async function columns(store, table) {
  const rows = store === 'jobs' ? await all(`PRAGMA table_info(${table})`) : await allFrom(store, `PRAGMA table_info(${table})`);
  return rows.map((r) => r.name).filter(ident);
}

/** Copy the jobs tables from Turso into the local file once. → { copied: { table: rows } } | { skipped } */
async function migrate({ log = console } = {}) {
  if (!storeIsLocal('jobs')) return { skipped: 'one database' };
  await ensureJobsSchema();
  const have = await all('SELECT COUNT(*) AS n FROM jobs_openings');
  if (have[0]?.n > 0) return { skipped: 'local file already has openings' };
  const copied = {};
  for (const table of TABLES) {
    let from;
    try {
      from = await columns('core', table);
    } catch {
      continue; // never existed in core
    }
    if (!from.length) continue;
    const to = new Set(await columns('jobs', table));
    const cols = from.filter((c) => to.has(c));
    if (!cols.length) continue;
    const list = cols.join(', ');
    const insert = `INSERT OR IGNORE INTO ${table} (${list}) VALUES (${cols.map(() => '?').join(', ')})`;
    let n = 0;
    for (let offset = 0; ; offset += PAGE) {
      const rows = await allFrom('core', `SELECT ${list} FROM ${table} ORDER BY rowid LIMIT ${PAGE} OFFSET ${offset}`);
      if (!rows.length) break;
      await runMany(insert, rows.map((r) => cols.map((c) => r[c] ?? null)));
      n += rows.length;
      if (rows.length < PAGE) break;
    }
    if (n) copied[table] = n;
  }
  // AUTOINCREMENT carries on after the highest copied id.
  await run("UPDATE sqlite_sequence SET seq = (SELECT COALESCE(MAX(id), 0) FROM jobs_openings) WHERE name = 'jobs_openings'").catch(() => {});
  if (Object.keys(copied).length) log.log?.('[jobs] copied into the local jobs store:', JSON.stringify(copied));
  return { copied };
}

module.exports = { migrate, TABLES };
