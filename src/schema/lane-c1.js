// Lane C1's new tables (docs/redesign/LANES.md §6). Each Nexora Ink lane adds
// its tables in its own file, so pull requests from different lanes never edit
// the same lines of src/db.js. Add a statement at the end of the list; use
// CREATE TABLE IF NOT EXISTS and ALTER TABLE ... ADD COLUMN with .catch(() => {})
// so a second boot changes nothing. One batch may not touch two stores
// (docs/ops/DATA_SPLIT.md): a table for another store gets its own runBatch.
const STATEMENTS = [];

// The cache store (src/db-stores.js): answers kept so a retried write is not
// done twice (src/idempotency.js, docs/redesign/02-shell.md §14). Rebuildable:
// losing them only means a retry runs again.
const CACHE_STATEMENTS = [
  [`CREATE TABLE IF NOT EXISTS idem_keys (
    username TEXT NOT NULL,
    key TEXT NOT NULL,
    method TEXT NOT NULL,
    path TEXT NOT NULL,
    status INTEGER NOT NULL,
    response TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (username, key)
  )`],
  ["CREATE INDEX IF NOT EXISTS idx_idem_keys_created ON idem_keys(created_at)"],
];

// The logs store: errors reported by members' devices (src/client-errors.js,
// docs/redesign/02-shell.md §15). One row per reference per day, counted.
const LOG_STATEMENTS = [
  [`CREATE TABLE IF NOT EXISTS client_errors (
    day TEXT NOT NULL,
    ref TEXT NOT NULL,
    kind TEXT NOT NULL,
    route TEXT NOT NULL,
    message TEXT NOT NULL,
    stack TEXT NOT NULL DEFAULT '',
    build TEXT NOT NULL DEFAULT '',
    ua TEXT NOT NULL DEFAULT '',
    n INTEGER NOT NULL DEFAULT 1,
    first_at INTEGER NOT NULL,
    last_at INTEGER NOT NULL,
    PRIMARY KEY (day, ref)
  )`],
  ["CREATE INDEX IF NOT EXISTS idx_client_errors_last ON client_errors(last_at)"],
  ["CREATE INDEX IF NOT EXISTS idx_client_errors_ref ON client_errors(ref)"],
  // What staff decided about a failure (src/device-errors.js): one row per
  // issue marked resolved or ignored; no row means open.
  [`CREATE TABLE IF NOT EXISTS client_error_states (
    key TEXT PRIMARY KEY,
    state TEXT NOT NULL,
    by_user TEXT NOT NULL,
    at INTEGER NOT NULL
  )`],
];

module.exports = async function laneSchema({ runBatch }) {
  if (STATEMENTS.length) await runBatch(STATEMENTS);
  await runBatch(CACHE_STATEMENTS);
  await runBatch(LOG_STATEMENTS);
};
