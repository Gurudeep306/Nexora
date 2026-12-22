// ─────────────────────────────────────────────────────────────────────────────
// Where each table lives: the site's data split into stores, so heavy work in
// one part never slows another.
//
//   core   users, sessions, progress, submissions, problems, social, GATE …
//          (everything a student's pages read and write; joined together a lot)
//   hive   tables of the former Hive workspace (hive_*), kept so their data
//          stays where it is; Hive now runs as its own app
//   files  uploaded files and statement images, stored in chunks
//   cache  data the server can always rebuild (translations, catalog snapshot).
//          catalog_meta stays in core: triggers on problems bump it, and a
//          trigger can only write to its own database.
//   logs   append-only records (audit trail, code replays)
//   jobs   job openings and everything read from companies' job systems
//          (docs/jobs/research/fetching.md §4.1). It can always be read again
//          from the sources, so in production it is a local file on the
//          server's own disk (JOBS_DB_FILE, default data/jobs.db), never
//          Turso: tens of thousands of openings rewritten every hour would
//          pass the free plan's write and sync limits. What people make
//          (trackers, reports, hand-added openings, corrections, staff logos,
//          notices staff publish) stays in core.
//
// Each store can point at its own database (TURSO_<STORE>_URL and
// TURSO_<STORE>_AUTH_TOKEN). A store with no URL of its own uses the core
// database, so with none set the site is exactly one database, as before.
// scripts/ops/sql-table-groups.cjs checks that no statement in src/ touches
// two stores at once (a single query cannot join two databases); the tests run
// it.
// ─────────────────────────────────────────────────────────────────────────────

const STORES = ['core', 'hive', 'files', 'cache', 'logs', 'jobs'];

const FILES = new Set(['uploads', 'upload_chunks', 'statement_media', 'statement_media_chunks', 'jobs_logos']);
const CACHE = new Set(['translation_cache', 'catalog_snapshot', 'idem_keys', 'login_fail']);
const LOGS = new Set(['audit_log', 'code_replays', 'eng_errors', 'eng_health', 'client_errors', 'client_error_states', 'runner_checks', 'service_checks', 'vitals']);
const JOBS = new Set([
  'jobs_openings', 'jobs_opening_sources', 'jobs_opening_versions', 'jobs_companies', 'jobs_sources',
  'jobs_runs', 'jobs_fetch_cache', 'jobs_pending_companies', 'jobs_discover', 'jobs_settings',
  'jobs_openings_fts', 'jobs_telegram_sent', 'jobs_telegram_queue', 'jobs_telegram_runs', 'jobs_tg_chat',
]);

/** The store a table belongs to. */
function storeOfTable(name) {
  // A table rebuilt under a temporary name (progress__peruser) stays with it.
  const t = String(name).toLowerCase().replace(/__\w+$/, '');
  if (t.startsWith('hive_')) return 'hive';
  if (FILES.has(t)) return 'files';
  if (CACHE.has(t)) return 'cache';
  if (LOGS.has(t)) return 'logs';
  if (JOBS.has(t)) return 'jobs';
  return 'core';
}

// Table names follow these words; also PRAGMA table_info(x) and a trigger's ON x.
const TABLE_RE = /\b(?:FROM|JOIN|INTO|UPDATE|TABLE(?:\s+IF\s+(?:NOT\s+)?EXISTS)?|INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?[a-z_][a-z0-9_]*\s+ON|(?:BEFORE|AFTER|INSTEAD\s+OF)\s+(?:INSERT|DELETE|UPDATE(?:\s+OF\s+[\w\s,]+?)?)\s+ON|PRAGMA\s+\w+\s*\()\s*"?([a-z_][a-z0-9_]*)/gi;
const cache = new Map();

/**
 * The store a statement runs in: the store of the tables it names. Statements
 * that name no known table (PRAGMA, SELECT 1 …) run in core.
 */
function storeOfSql(sql) {
  const s = String(sql);
  const hit = cache.get(s);
  if (hit) return hit;
  let store = 'core';
  for (const m of s.matchAll(TABLE_RE)) {
    const st = storeOfTable(m[1]);
    if (st !== 'core') {
      store = st;
      break;
    }
  }
  if (cache.size > 5000) cache.clear();
  cache.set(s, store);
  return store;
}

/**
 * Stores kept in a local file on this server instead of Turso, when the site
 * runs on Turso and no TURSO_<STORE>_URL names one: the jobs store
 * (JOBS_DB_FILE, default data/jobs.db). → { store: absolute file path }.
 */
function localStores(env = process.env) {
  if (String(env.TURSO_JOBS_URL || '').trim()) return {};
  const file = String(env.JOBS_DB_FILE || '').trim() || require('path').join(__dirname, '..', 'data', 'jobs.db');
  return { jobs: require('path').resolve(file) };
}

/** Which stores have a database of their own in this environment. */
function storeUrls(env = process.env) {
  const out = {};
  for (const st of STORES) {
    if (st === 'core') continue;
    const url = String(env[`TURSO_${st.toUpperCase()}_URL`] || '').trim();
    if (url) out[st] = { url, authToken: String(env[`TURSO_${st.toUpperCase()}_AUTH_TOKEN`] || '').trim() || undefined };
  }
  return out;
}

module.exports = { STORES, storeOfTable, storeOfSql, storeUrls, localStores };
