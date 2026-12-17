// Deleting your own account (docs/redesign/06 §E14; the owner's answer 67,
// 2026-12-17): the profile, progress, messages and sessions are deleted; public
// posts, comments, shared handwritten solutions and public video explanations
// stay, shown as "Deleted member"; there is no grace period.
//
// The work is table by table, one statement per table, so no statement touches
// two stores (docs/ops/DATA_SPLIT.md). Every core table with a column naming a
// member is found at run time, so a table added later is covered without a
// change here; the few tables that are kept, or kept under the deleted-member
// name, are listed below, and tests/account-delete.test.js checks the list.
const fs = require("fs");
const { all, get, run } = require("./db");

/** The name kept content moves to. A hyphen: no one can register it. */
const GHOST = "deleted-member";
const GHOST_NAME = "Deleted member";

/** Columns that name a member. ("target", "created_by", "granted_by" don't.) */
const USER_COLUMNS = new Set([
  "username",
  "user_id",
  "from_user",
  "to_user",
  "follower",
  "followee",
  "blocker",
  "blocked",
  "muter",
  "muted",
  "actor",
  "creator",
  "host",
  "reporter",
  "inviter",
  "author", // social_less: someone chose "show fewer" from this member
]);

/** Public content others read and reply to: kept, under the deleted-member name. */
const KEEP_AS_GHOST = {
  social_posts: { col: "username" },
  social_comments: { col: "username" },
  // Only what was shared; private handwritten work is deleted.
  hand_solutions: { col: "username", where: "visibility <> 'private'" },
  // Only finished public videos; the rest (and their files) are deleted.
  explain_videos: { col: "username", where: "status = 'ready' AND visibility = 'public'" },
  // Chat messages stay as "message deleted" so other people's threads keep their shape.
  chat_messages: { col: "username", set: "body = '', deleted = 1" },
};

/** Kept as they are: security and staff records, not the member's data. */
const KEEP = new Set([
  "audit_log", // who did what, for accountability
  "sessions", // signed out separately (the name is inside the JSON)
]);

/** Tables outside the core store (sqlite_master there doesn't list them). */
const OTHER_STORES = [
  { table: "code_replays", col: "username" },
  // Failed sign-in counts (cache store) are kept under the lower-cased name (src/login-throttle.js).
  { table: "login_fail", col: "username", lower: true },
];

const ident = (s) => /^[a-z_][a-z0-9_]*$/i.test(s);

/** Every core table and the columns in it that name a member. */
async function memberTables() {
  const tables = await all("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
  const out = [];
  for (const { name } of tables) {
    if (!ident(name) || name.startsWith("hive_")) continue; // Hive moved out; its rows stay where they are
    const cols = (await all(`PRAGMA table_info(${name})`)).map((c) => c.name).filter((c) => USER_COLUMNS.has(c));
    if (cols.length) out.push({ table: name, cols });
  }
  return out;
}

async function ensureGhost() {
  if (await get("SELECT 1 AS x FROM users WHERE username = ?", [GHOST])) return;
  await run("INSERT OR IGNORE INTO users(username, display_name, role, created_at) VALUES(?,?,?,?)", [GHOST, GHOST_NAME, "member", new Date().toISOString()]).catch(
    () => run("INSERT OR IGNORE INTO users(username, display_name) VALUES(?,?)", [GHOST, GHOST_NAME]),
  );
}

/**
 * Delete one member's account. Returns a summary { deleted, kept } of row
 * counts per table. Sessions are ended by the caller (it holds the store).
 */
async function deleteAccount(username, { log = () => {} } = {}) {
  if (!username || username === GHOST) throw new Error("No such member");
  await ensureGhost();
  const deleted = {};
  const kept = {};
  const count = (map, t, n) => {
    if (n) map[t] = (map[t] || 0) + n;
  };

  // Files of videos that are not kept.
  try {
    const { fileOf, posterOf } = require("./routes/explain");
    const rows = await all(
      `SELECT id, mime FROM explain_videos WHERE username = ? AND NOT (${KEEP_AS_GHOST.explain_videos.where})`,
      [username],
    );
    for (const v of rows) {
      fs.rmSync(fileOf(v), { force: true });
      fs.rmSync(posterOf(v), { force: true });
    }
  } catch {
    // No videos table yet.
  }

  for (const { table, cols } of await memberTables()) {
    if (KEEP.has(table) || table === "users") continue;
    const ghost = KEEP_AS_GHOST[table];
    if (ghost) {
      const set = ghost.set ? `${ghost.set}, ` : "";
      const where = ghost.where ? ` AND ${ghost.where}` : "";
      const r = await run(`UPDATE ${table} SET ${set}${ghost.col} = ? WHERE ${ghost.col} = ?${where}`, [GHOST, username]);
      count(kept, table, r?.changes);
      // What isn't kept (private work, unfinished videos) is deleted below.
    }
    for (const col of cols) {
      const r = await run(`DELETE FROM ${table} WHERE ${col} = ?`, [username]);
      count(deleted, table, r?.changes);
    }
  }
  for (const { table, col, lower } of OTHER_STORES) {
    const r = await run(`DELETE FROM ${table} WHERE ${col} = ?`, [lower ? username.toLowerCase() : username]).catch(() => null);
    count(deleted, table, r?.changes);
  }
  const r = await run("DELETE FROM users WHERE username = ?", [username]);
  count(deleted, "users", r?.changes);
  log({ deleted, kept });
  return { deleted, kept };
}

module.exports = { deleteAccount, memberTables, GHOST, GHOST_NAME, KEEP, KEEP_AS_GHOST, USER_COLUMNS };
