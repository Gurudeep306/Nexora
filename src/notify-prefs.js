// What reaches a member, and when (docs/redesign/06 E4, Settings →
// Notifications). Choices are stored as personal /api/settings keys:
//   notify_<type>_push   "1" or "0"  (types below; calls, messages and job alerts default on)
//   quiet_on             "1" turns quiet hours on (off until the member chooses)
//   quiet_from, quiet_to "22:00", "07:00" (the defaults)
//   quiet_tz             the device's time zone, e.g. "Asia/Kolkata"
// During quiet hours nothing is pushed, except a call from a friend.
const { all, get } = require("./db");

const TYPES = ["message", "mention", "call", "lecture", "gate_daily", "review", "announcement", "friend_request", "job_alert"];
const PUSH_DEFAULT_ON = new Set(["message", "call", "job_alert"]);
const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Minutes past midnight of a time in a zone (the server's own zone if the name is bad). */
function minutesIn(tz, now) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz || "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === "hour").value) % 24;
    const m = Number(parts.find((p) => p.type === "minute").value);
    return h * 60 + m;
  } catch {
    return minutesIn("Asia/Kolkata", now);
  }
}
const toMin = (s, dflt) => {
  const m = HHMM.exec(String(s || ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : dflt;
};

/** Is it quiet hours for these settings now? A window may cross midnight. */
function inQuietHours(s, now = new Date()) {
  if (s.quiet_on !== "1") return false;
  const from = toMin(s.quiet_from, 22 * 60);
  const to = toMin(s.quiet_to, 7 * 60);
  if (from === to) return false;
  const t = minutesIn(s.quiet_tz, now);
  return from < to ? t >= from && t < to : t >= from || t < to;
}

/**
 * May this alert be pushed? `s`: the member's settings; `friendCall`: a call
 * from an accepted friend (rings through quiet hours).
 */
function mayPush(s, type, { friendCall = false, now = new Date() } = {}) {
  if (!TYPES.includes(type)) return true; // an alert kind with no choice yet
  const v = s[`notify_${type}_push`];
  const on = v === undefined ? PUSH_DEFAULT_ON.has(type) : v === "1" || v === "true";
  if (!on) return false;
  if (inQuietHours(s, now)) return type === "call" && friendCall;
  return true;
}

/** A member's notification settings (missing table or rows: the defaults). */
async function loadPrefs(username) {
  try {
    const rows = await all("SELECT key, value FROM settings WHERE username = ? AND (key LIKE 'notify\\_%' ESCAPE '\\' OR key LIKE 'quiet\\_%' ESCAPE '\\')", [username]);
    return Object.fromEntries(rows.map((r) => [r.key, String(r.value)]));
  } catch {
    return {};
  }
}

async function areFriends(a, b) {
  if (!a || !b) return false;
  try {
    return !!(await get("SELECT 1 AS x FROM friendships WHERE status = 'accepted' AND ((from_user = ? AND to_user = ?) OR (from_user = ? AND to_user = ?))", [a, b, b, a]));
  } catch {
    return false;
  }
}

/** Should this member get a push of this type now? */
async function shouldPush(username, type, { from = null, now = new Date() } = {}) {
  const s = await loadPrefs(username);
  const friendCall = type === "call" && inQuietHours(s, now) ? await areFriends(username, from) : false;
  return mayPush(s, type, { friendCall, now });
}

module.exports = { TYPES, PUSH_DEFAULT_ON, inQuietHours, mayPush, loadPrefs, shouldPush };
