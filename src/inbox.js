// The Inbox (docs/redesign/05 §7): triage state on each notification row
// (social_notifications.read_at, snoozed_until, cleared_at), the views, and
// the rules Linear, Slack and GitHub use:
//   - Priority is decided here, by type.
//   - A snoozed item comes back (unread) at its time, or earlier when new
//     activity arrives on the same thing.
//   - Cleared items are kept 30 days, then deleted.
const { all, run } = require("./db");

const DAY = 24 * 60 * 60 * 1000;
const CLEARED_KEEP_MS = 30 * DAY;
const MAX_SNOOZE_MS = 366 * DAY;
const PAGE_ROWS = 200;
const BULK_MAX = 200;

/** Types that need you: replies, mentions, requests, calls, invites. */
const PRIORITY = new Set([
  "reply",
  "comment",
  "mention",
  "quote",
  "follow_request",
  "missed_call",
  "room_invite",
  "invite_solve",
  "invite_solved",
  "reminder",
  "job_alert",
]);
const VIEWS = new Set(["priority", "all", "snoozed", "cleared"]);

/** The SQL condition for a view (rows of one user), and its parameters. */
function viewWhere(view, now) {
  switch (view) {
    case "snoozed":
      return { sql: "n.cleared_at IS NULL AND n.snoozed_until > ?", args: [now] };
    case "cleared":
      return { sql: "n.cleared_at IS NOT NULL", args: [] };
    case "priority":
      return {
        sql: `n.cleared_at IS NULL AND (n.snoozed_until IS NULL OR n.snoozed_until <= ?) AND n.type IN (${[...PRIORITY].map(() => "?").join(",")})`,
        args: [now, ...PRIORITY],
      };
    default:
      return { sql: "n.cleared_at IS NULL AND (n.snoozed_until IS NULL OR n.snoozed_until <= ?)", args: [now] };
  }
}

/**
 * Housekeeping before reading one member's inbox: snoozes that are due come
 * back unread, and cleared rows older than 30 days are deleted.
 */
async function tidy(username, now = Date.now()) {
  await run("UPDATE social_notifications SET snoozed_until = NULL, read_at = NULL WHERE username = ? AND snoozed_until IS NOT NULL AND snoozed_until <= ?", [username, now]);
  await run("DELETE FROM social_notifications WHERE username = ? AND cleared_at IS NOT NULL AND cleared_at < ?", [username, now - CLEARED_KEEP_MS]);
}

/** Every cleared row older than 30 days, for all members (a daily sweep). */
const purgeCleared = (now = Date.now()) => run("DELETE FROM social_notifications WHERE cleared_at IS NOT NULL AND cleared_at < ?", [now - CLEARED_KEEP_MS]);

/** New activity on a thing wakes the recipient's snoozed rows about it. */
async function wakeOnActivity(username, { post_id = null, comment_id = null, link = null } = {}) {
  if (post_id) {
    await run("UPDATE social_notifications SET snoozed_until = NULL WHERE username = ? AND snoozed_until IS NOT NULL AND post_id = ?", [username, post_id]);
  }
  if (comment_id) {
    await run("UPDATE social_notifications SET snoozed_until = NULL WHERE username = ? AND snoozed_until IS NOT NULL AND comment_id = ?", [username, comment_id]);
  }
  if (link) {
    const rows = await all("SELECT id, ref FROM social_notifications WHERE username = ? AND snoozed_until IS NOT NULL AND ref IS NOT NULL", [username]);
    const ids = rows.filter((r) => linkOf(r.ref) === link).map((r) => r.id);
    if (ids.length) await run(`UPDATE social_notifications SET snoozed_until = NULL WHERE id IN (${ids.map(() => "?").join(",")})`, ids);
  }
}

function linkOf(ref) {
  try {
    const x = JSON.parse(ref || "null");
    return typeof x?.link === "string" ? x.link : null;
  } catch {
    return null;
  }
}

class InboxInput extends Error {}
const bad = (msg) => {
  throw new InboxInput(msg);
};

/** A snooze time from the client (ms number or ISO text): must be after now, within a year. */
function snoozeTime(v, now = Date.now()) {
  const t = typeof v === "number" ? v : Date.parse(String(v));
  if (!Number.isFinite(t)) bad("snoozeUntil must be a time");
  if (t <= now) bad("Pick a time after now");
  if (t > now + MAX_SNOOZE_MS) bad("Pick a time within a year");
  return Math.round(t);
}

/** The SET clause for a triage change. `change`: { read?, snoozeUntil?, cleared? }. */
function changeSet(change, now = Date.now()) {
  const sets = [];
  const args = [];
  if (change.read !== undefined) {
    if (typeof change.read !== "boolean") bad("read must be true or false");
    sets.push("read_at = ?");
    args.push(change.read ? now : null);
  }
  if (change.snoozeUntil !== undefined) {
    if (change.snoozeUntil === null) {
      sets.push("snoozed_until = NULL");
    } else {
      sets.push("snoozed_until = ?");
      args.push(snoozeTime(change.snoozeUntil, now));
    }
  }
  if (change.cleared !== undefined) {
    if (typeof change.cleared !== "boolean") bad("cleared must be true or false");
    sets.push("cleared_at = ?");
    args.push(change.cleared ? now : null);
  }
  if (!sets.length) bad("Nothing to change");
  return { sql: sets.join(", "), args };
}

/** A bulk action as a change. */
function bulkChange(action, until) {
  switch (action) {
    case "read":
      return { read: true };
    case "unread":
      return { read: false };
    case "clear":
      return { cleared: true };
    case "unclear":
      return { cleared: false };
    case "snooze":
      return { snoozeUntil: until };
    case "unsnooze":
      return { snoozeUntil: null };
    default:
      return bad("action must be read, unread, clear, unclear, snooze or unsnooze");
  }
}

/** Apply a change to some of one member's rows. Returns how many changed. */
async function apply(username, ids, change, now = Date.now()) {
  const list = [...new Set((Array.isArray(ids) ? ids : []).map(Number))].filter((n) => Number.isInteger(n) && n > 0);
  if (!list.length) bad("Choose at least one notification");
  if (list.length > BULK_MAX) bad(`At most ${BULK_MAX} at a time`);
  const set = changeSet(change, now);
  const r = await run(`UPDATE social_notifications SET ${set.sql} WHERE username = ? AND id IN (${list.map(() => "?").join(",")})`, [...set.args, username, ...list]);
  return r?.changes || 0;
}

/** The day a time falls on in India ("2026-12-17"), for grouping. */
const istDay = (t) => new Date(t + 330 * 60 * 1000).toISOString().slice(0, 10);

module.exports = {
  PRIORITY,
  VIEWS,
  PAGE_ROWS,
  BULK_MAX,
  CLEARED_KEEP_MS,
  InboxInput,
  viewWhere,
  tidy,
  purgeCleared,
  wakeOnActivity,
  linkOf,
  snoozeTime,
  changeSet,
  bulkChange,
  apply,
  istDay,
};
