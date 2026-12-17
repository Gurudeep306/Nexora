// Accounts that are not members and never appear in member lists,
// leaderboards or search (docs/redesign/04-practice-gate.md §4, Lane C3 T2).
//
// Today that is the "deleted-member" account: when someone deletes their
// account, the public posts and comments they leave behind move to it
// (src/account-delete.js, its GHOST). It is a placeholder name, not a person,
// so it must never be ranked, suggested or found.
//
// Use it two ways:
//   isHiddenMember(name)          in JavaScript, to filter rows already read;
//   notHiddenSql("u.username")    inside a WHERE clause (no parameters needed:
//                                 the names are fixed here and checked below).

/** The deleted-member name (kept equal to account-delete.js's GHOST by a test). */
const DELETED_MEMBER = "deleted-member";

/** Every hidden account name. Fixed strings: lower case, letters and hyphens. */
const HIDDEN_MEMBERS = Object.freeze([DELETED_MEMBER]);

const HIDDEN = new Set(HIDDEN_MEMBERS);
const SAFE_NAME = /^[a-z-]+$/;
const SAFE_COLUMN = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)?$/;

/** True for an account that must stay out of member lists, leaderboards and search. */
function isHiddenMember(username) {
  return typeof username === "string" && HIDDEN.has(username);
}

/**
 * A SQL condition that keeps hidden accounts out, for `column` (a plain or
 * table-qualified column name). NULL names are kept, as before.
 * Example: `WHERE ${notHiddenSql("u.username")} AND …`.
 */
function notHiddenSql(column) {
  if (!SAFE_COLUMN.test(String(column))) throw new Error(`notHiddenSql: not a column name: ${column}`);
  for (const n of HIDDEN_MEMBERS) if (!SAFE_NAME.test(n)) throw new Error(`hidden member name not safe: ${n}`);
  const list = HIDDEN_MEMBERS.map((n) => `'${n}'`).join(", ");
  return `(${column} IS NULL OR ${column} NOT IN (${list}))`;
}

/** Drop hidden accounts from rows that carry a username (`key` names the field). */
function withoutHidden(rows, key = "username") {
  return Array.isArray(rows) ? rows.filter((r) => !isHiddenMember(r?.[key])) : rows;
}

module.exports = { DELETED_MEMBER, HIDDEN_MEMBERS, isHiddenMember, notHiddenSql, withoutHidden };
