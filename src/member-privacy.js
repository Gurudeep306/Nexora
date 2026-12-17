// Settings → Privacy (docs/redesign/06 E5): the choices the server enforces where the data is
// served. Stored like every personal setting (the settings table, strings) with these defaults:
//   show_online      "1"        others see when you're online and when you were last seen
//   show_on_boards   "1"        you appear on the site leaderboards
//   hand_default     "private"  new handwritten solutions start private ("public" shares them)
// Already enforced elsewhere, so not repeated here: who can message you (chat_settings,
// src/chat.js), "Private profile" (member_profile, src/routes/profile.js) and the points line
// (showPoints, src/member-prefs.js).
"use strict";

const { all, get } = require("./db");

const PRIVACY_DEFAULTS = Object.freeze({ show_online: "1", show_on_boards: "1", hand_default: "private" });
const KEYS = Object.keys(PRIVACY_DEFAULTS);

/** A value as stored: yes/no keys become "1"/"0", hand_default "private"/"public". */
function normalizePrivacySetting(key, value) {
  if (!KEYS.includes(key)) return value;
  const v = String(value).trim().toLowerCase();
  if (key === "hand_default") return v === "public" || v === "shared" ? "public" : "private";
  return ["0", "false", "off", "no"].includes(v) ? "0" : "1";
}

const isName = (u) => typeof u === "string" && u.length > 0 && u.length <= 64;

/** Privacy settings for several members: Map(username → { show_online, show_on_boards, hand_default }). */
async function privacyMany(usernames) {
  const names = [...new Set((usernames || []).filter(isName))];
  const out = new Map(names.map((u) => [u, { ...PRIVACY_DEFAULTS }]));
  if (!names.length) return out;
  for (let i = 0; i < names.length; i += 400) {
    const part = names.slice(i, i + 400);
    const rows = await all(
      `SELECT username, key, value FROM settings WHERE key IN ('show_online', 'show_on_boards', 'hand_default') AND username IN (${part.map(() => "?").join(",")})`,
      part,
    ).catch(() => []);
    for (const r of rows) out.get(r.username)[r.key] = normalizePrivacySetting(r.key, r.value);
  }
  return out;
}

async function privacyOf(username) {
  return (await privacyMany([username])).get(username) || { ...PRIVACY_DEFAULTS };
}

/** Does this member show when they're online? */
async function showsOnline(username) {
  return (await privacyOf(username)).show_online !== "0";
}

/**
 * Hide presence for members who chose to: their `status` reads "offline" and `last_seen` null,
 * except to themselves. Changes the rows in place and returns them. Rows need `username`.
 */
async function scrubPresence(rows, viewer = null) {
  const list = (rows || []).filter((r) => r && isName(r.username) && r.username !== viewer);
  if (!list.length) return rows;
  const prefs = await privacyMany(list.map((r) => r.username));
  for (const r of list) {
    if (prefs.get(r.username)?.show_online !== "0") continue;
    if ("status" in r) r.status = "offline";
    if ("last_seen" in r) r.last_seen = null;
  }
  return rows;
}

/**
 * A SQL condition keeping out members who left the leaderboards, for `column` (the settings table
 * is in the same store as users; no parameters).
 */
function onBoardsSql(column) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)?$/.test(String(column))) throw new Error(`onBoardsSql: not a column name: ${column}`);
  return `${column} NOT IN (SELECT username FROM settings WHERE key = 'show_on_boards' AND value = '0')`;
}

/** The members (of `usernames`) who left the leaderboards, as a Set. */
async function offBoards(usernames) {
  const prefs = await privacyMany(usernames);
  return new Set([...prefs].filter(([, p]) => p.show_on_boards === "0").map(([u]) => u));
}

/** The visibility a new handwritten solution starts with. */
async function handDefault(username) {
  const row = await get("SELECT value FROM settings WHERE username = ? AND key = 'hand_default'", [username]).catch(() => null);
  return normalizePrivacySetting("hand_default", row?.value ?? "private");
}

module.exports = {
  PRIVACY_DEFAULTS,
  normalizePrivacySetting,
  privacyMany,
  privacyOf,
  showsOnline,
  scrubPresence,
  onBoardsSql,
  offBoards,
  handDefault,
};
