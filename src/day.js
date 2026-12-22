/*
 * The site's day. Members are in India, so a day runs from midnight to
 * midnight in Indian Standard Time (UTC+5:30, no daylight saving). The UTC day
 * turns at 5:30 in the morning there, which counted late-night study for the
 * day before.
 *
 * Every day stored or compared as YYYY-MM-DD (daily_activity.date, a review's
 * due day, the daily question, streaks, leaderboard weeks) is this day. In
 * SQL, shift the time first: date(submitted_at, IST), date('now', IST).
 * Arithmetic on a YYYY-MM-DD day itself stays in UTC, where every day is 24 hours.
 */
"use strict";

const DAY_MS = 86400000;
const IST_MS = 330 * 60 * 1000;
/** The SQLite date modifier that turns a UTC time into India's, as a quoted literal. */
const IST_SQL = "'+330 minutes'";

/** India's YYYY-MM-DD for a time: ms, a Date or an ISO string ("" when it is not a time). */
function dayOf(t = Date.now()) {
  const text = typeof t === "string" ? t.trim() : null;
  if (text !== null && /^\d{4}-\d{2}-\d{2}$/.test(text)) return text; // already a day
  // SQLite's own "YYYY-MM-DD HH:MM:SS" is UTC, without saying so.
  const ms = text === null ? Number(t) : Date.parse(/^\d{4}-\d{2}-\d{2} [\d:.]+$/.test(text) ? `${text.replace(" ", "T")}Z` : text);
  return Number.isFinite(ms) ? new Date(ms + IST_MS).toISOString().slice(0, 10) : "";
}

/** The day `n` days after a YYYY-MM-DD day (before it when negative). */
const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + Math.round(n) * DAY_MS).toISOString().slice(0, 10);

/** Midnight in India at the start of a YYYY-MM-DD day, in ms. */
const dayStart = (day) => Date.parse(`${day}T00:00:00Z`) - IST_MS;

/** The Monday of the week holding a YYYY-MM-DD day. */
const mondayOf = (day) => addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));

/** The hour (0–23) in India. */
const hourOf = (ms = Date.now()) => new Date(ms + IST_MS).getUTCHours();

module.exports = { DAY_MS, IST_MS, IST_SQL, dayOf, addDays, dayStart, mondayOf, hourOf };
