// Lane C3's new tables (docs/redesign/LANES.md §6). Each Nexora Ink lane adds
// its tables in its own file, so pull requests from different lanes never edit
// the same lines of src/db.js. Add a statement at the end of the list; use
// CREATE TABLE IF NOT EXISTS and ALTER TABLE ... ADD COLUMN with .catch(() => {})
// so a second boot changes nothing. One batch may not touch two stores
// (docs/ops/DATA_SPLIT.md): a table for another store gets its own runBatch.
const STATEMENTS = [
];

module.exports = async function laneSchema({ runBatch }) {
  if (STATEMENTS.length) await runBatch(STATEMENTS);
};
