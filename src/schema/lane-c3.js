// Lane C3's new tables (docs/redesign/LANES.md §6). Each Nexora Ink lane adds
// its tables in its own file, so pull requests from different lanes never edit
// the same lines of src/db.js. Add a statement at the end of the list; use
// CREATE TABLE IF NOT EXISTS and ALTER TABLE ... ADD COLUMN with .catch(() => {})
// so a second boot changes nothing. One batch may not touch two stores
// (docs/ops/DATA_SPLIT.md): a table for another store gets its own runBatch.
const STATEMENTS = [
  // The redesigned Profile (src/routes/profile.js): "Private profile" and up
  // to 6 pinned items, one row per member who has chosen either.
  [`CREATE TABLE IF NOT EXISTS member_profile (
    username TEXT PRIMARY KEY,
    private INTEGER NOT NULL DEFAULT 0,
    pins TEXT NOT NULL DEFAULT '[]',
    updated_at INTEGER NOT NULL
  )`],
  // Guru's hint ladder (src/voice/hints.js): the rungs given today per member
  // and item, so the "Stuck?" strip restores after a reload (05 §31).
  [`CREATE TABLE IF NOT EXISTS voice_hint_rungs (
    username TEXT NOT NULL,
    item TEXT NOT NULL,
    day TEXT NOT NULL,
    step INTEGER NOT NULL,
    title TEXT NOT NULL,
    say TEXT NOT NULL,
    source TEXT NOT NULL,
    cites TEXT NOT NULL DEFAULT '[]',
    at INTEGER NOT NULL,
    PRIMARY KEY (username, item, day, step)
  )`],
  // Collections hold any kind of item (04 §3.11): a note, a highlight, a
  // handwritten page or a video. Questions stay in gate_qstate.collections.
  [`CREATE TABLE IF NOT EXISTS gate_collection_items (
    collection_id TEXT NOT NULL,
    username TEXT NOT NULL,
    kind TEXT NOT NULL,
    ref TEXT NOT NULL,
    added_at INTEGER NOT NULL,
    PRIMARY KEY (collection_id, kind, ref)
  )`],
  ["CREATE INDEX IF NOT EXISTS idx_gate_collection_items_user ON gate_collection_items(username, kind, ref)"],
];

// Columns this lane adds to existing tables, added once when missing:
// [table, column, type].
const COLUMNS = [
  // Milestones (src/milestones.js): a plain name beside the old game name, and
  // surprises that are only counted until earned. Ids stay the same.
  ["achievements", "title_plain", "TEXT"],
  ["achievements", "hidden", "INTEGER DEFAULT 0"],
];

module.exports = async function laneSchema({ run, runBatch, columnsOf }) {
  if (STATEMENTS.length) await runBatch(STATEMENTS);
  for (const [table, column, type] of COLUMNS) {
    if (!(await columnsOf(table)).includes(column)) await run(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  }
  // The milestones' plain names and which are hidden until earned (04 §4.1).
  // eslint-disable-next-line global-require
  await require("../milestones").seedMilestoneNames({ all: require("../db").all, run });
};
