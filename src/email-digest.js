// The daily summary email (docs/redesign/06 E4, Settings → Notifications → "Daily summary").
// Off until a member turns it on. Personal /api/settings keys:
//   digest        "1" turns it on
//   digest_hour   "0".."23", the hour it arrives in the member's zone (default 8)
//   quiet_tz      the device's time zone (shared with quiet hours; default Asia/Kolkata)
// It says only counts with links (unread messages, notifications, reviews due), never code,
// answers or message text, and nothing is sent when there is nothing to say. One a day at most,
// and a daily cap keeps room for password-reset emails inside the providers' free tiers
// (Brevo 300 a day, Resend 100 a day).
"use strict";

const { all, get, run } = require("./db");
const { dayOf } = require("./day");
const email = require("./email");

const DAILY_CAP = Number(process.env.DIGEST_DAILY_CAP) || 80;
const HOUR_MS = 60 * 60 * 1000;
const EMAIL_RE = /^[^\s@<>]{1,64}@[^\s@<>]{1,190}\.[A-Za-z]{2,}$/;

let ready = null;
function init() {
  ready ||= run(`CREATE TABLE IF NOT EXISTS email_digest_log (
      username TEXT NOT NULL,
      day TEXT NOT NULL,
      sent_at INTEGER NOT NULL,
      PRIMARY KEY (username, day)
    )`).catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

/** Hour (0–23) and calendar day (YYYY-MM-DD) in a zone; Asia/Kolkata when the name is bad. */
function localClock(tz, now) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz || "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hour12: false,
    }).formatToParts(now);
    const v = (t) => parts.find((p) => p.type === t).value;
    return { hour: Number(v("hour")) % 24, day: `${v("year")}-${v("month")}-${v("day")}` };
  } catch {
    return localClock("Asia/Kolkata", now);
  }
}

const hourOf = (s) => {
  const n = Number(s);
  return Number.isInteger(n) && n >= 0 && n <= 23 ? n : 8;
};

/** Members who turned the summary on, with their hour and zone. */
async function subscribers() {
  const rows = await all(
    "SELECT username, key, value FROM settings WHERE username <> '' AND key IN ('digest', 'digest_hour', 'quiet_tz')",
  ).catch(() => []);
  const by = new Map();
  for (const r of rows) {
    if (!by.has(r.username)) by.set(r.username, {});
    by.get(r.username)[r.key] = String(r.value);
  }
  return [...by.entries()].filter(([, s]) => s.digest === "1").map(([username, s]) => ({ username, hour: hourOf(s.digest_hour), tz: s.quiet_tz }));
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** The counts for one member, as rows of { text, href }; [] when there is nothing to say. */
async function rowsFor(username, today) {
  const rows = [];
  try {
    const chat = require("./chat");
    const u = await chat.unread(username);
    if (u.total > 0) rows.push({ text: `${plural(u.total, "unread message", "unread messages")}`, href: "/social?tab=messages" });
  } catch {
    /* chat tables missing: nothing to count */
  }
  const now = Date.now();
  const n = await get(
    `SELECT COUNT(*) AS n FROM social_notifications
     WHERE username = ? AND read_at IS NULL AND cleared_at IS NULL AND (snoozed_until IS NULL OR snoozed_until <= ?)`,
    [username, now],
  ).catch(() => null);
  if (Number(n?.n) > 0) rows.push({ text: plural(Number(n.n), "new notification", "new notifications"), href: "/social?tab=notifications" });
  const r = await get("SELECT COUNT(*) AS n FROM gate_qstate WHERE username = ? AND suspended = 0 AND due IS NOT NULL AND due <= ?", [
    username,
    today,
  ]).catch(() => null);
  if (Number(r?.n) > 0) rows.push({ text: `${plural(Number(r.n), "GATE question", "GATE questions")} due for review`, href: "/gate/review" });
  return rows;
}

/**
 * One pass: send today's summary to every member whose hour it is. deps (for tests): now, send,
 * configured, banned. Returns { sent, skipped }.
 */
async function runDigest({ now = new Date(), send = email.sendEmail, configured = email.emailConfigured, banned = isBanned } = {}) {
  await init();
  if (!(await configured())) return { sent: 0, skipped: "email off" };
  const utcDay = now.toISOString().slice(0, 10);
  const used = await get("SELECT COUNT(*) AS n FROM email_digest_log WHERE sent_at >= ?", [Date.parse(`${utcDay}T00:00:00Z`)]);
  let budget = DAILY_CAP - Number(used?.n || 0);
  let sent = 0;
  for (const s of await subscribers()) {
    if (budget <= 0) break;
    const clock = localClock(s.tz, now);
    if (clock.hour !== s.hour) continue;
    const done = await get("SELECT 1 AS x FROM email_digest_log WHERE username = ? AND day = ?", [s.username, clock.day]);
    if (done) continue;
    const user = await get("SELECT username, email FROM users WHERE username = ?", [s.username]);
    if (!user || !EMAIL_RE.test(String(user.email || ""))) continue;
    if (await banned(s.username)) continue;
    const rows = await rowsFor(s.username, dayOf(now));
    // Marked first, so a failure or a crash never sends twice in a day.
    await run("INSERT OR IGNORE INTO email_digest_log(username, day, sent_at) VALUES(?,?,?)", [s.username, clock.day, now.getTime()]);
    if (!rows.length) continue;
    budget -= 1;
    try {
      await send({ to: user.email, ...email.digestEmail({ username: s.username, rows }) });
      sent += 1;
    } catch (e) {
      console.warn("[digest] not sent:", e.message);
    }
  }
  return { sent };
}

async function isBanned(username) {
  try {
    const { loadUserAccess } = require("./authz/access");
    return !!(await loadUserAccess(username))?.ban;
  } catch {
    return false;
  }
}

/** Removes log rows older than 40 days. */
async function prune(now = Date.now()) {
  await init();
  await run("DELETE FROM email_digest_log WHERE sent_at < ?", [now - 40 * 24 * HOUR_MS]);
}

let timer = null;
/** Every hour, a few minutes past it. Not under tests. */
function startHourly() {
  if (timer || process.env.NODE_ENV === "test") return;
  const tick = () => runDigest().then(() => prune()).catch((e) => console.warn("[digest]", e.message));
  const first = HOUR_MS - (Date.now() % HOUR_MS) + 5 * 60 * 1000;
  timer = setTimeout(() => {
    tick();
    timer = setInterval(tick, HOUR_MS);
    timer.unref?.();
  }, first);
  timer.unref?.();
}

module.exports = { init, runDigest, rowsFor, localClock, subscribers, prune, startHourly, DAILY_CAP };
