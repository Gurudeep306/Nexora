// The numbers behind Admin → Dashboard and the console's bell
// (docs/redesign/polish/research/admin-premium.md).
//
//   overview({ days })  the last 7, 30 or 90 days, day by day, with the same
//                       number of days before them to compare against
//   insights()          do new members come back (weekly cohorts), what new
//                       members do, and the subjects being practised
//
// Counts only: no statement here returns a member's name. Every answer is
// shared by all staff for a short while (src/shared-cache.js), so a dashboard
// left open costs the database almost nothing. All of it is the core store.
"use strict";

const { sharedCache } = require("./shared-cache");

const RANGES = [7, 30, 90];
const COHORTS = 8;
const DAY_MS = 86400000;
const overviewCache = sharedCache({ name: "admin-overview", ttlMs: 60 * 1000 });
const insightsCache = sharedCache({ name: "admin-insights", ttlMs: 10 * 60 * 1000 });

const dayOf = (now, ago) => new Date(now - ago * DAY_MS).toISOString().slice(0, 10);
const rangeOf = (v) => (RANGES.includes(Number(v)) ? Number(v) : 30);

/** Rows of { d, c } as one number per day of `days`; a day with no row is 0. */
function fill(rows, days, key = "c") {
  const m = new Map(rows.map((r) => [r.d, Number(r[key]) || 0]));
  return days.map((d) => m.get(d) || 0);
}

async function readOverview({ all, get }, days, now) {
  const keys = Array.from({ length: days * 2 }, (_, i) => dayOf(now, days * 2 - 1 - i));
  const from = keys[0];
  const start = keys[days];
  const fromIso = `${from}T00:00:00.000Z`;
  const week = dayOf(now, 6);
  const [totals, signups, dau, subs, gate, ai, recent] = await Promise.all([
    get(
      `SELECT
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM users WHERE created_at >= ?) AS signups7,
        (SELECT COUNT(DISTINCT username) FROM user_daily_active WHERE day >= ?) AS wau,
        (SELECT COUNT(DISTINCT username) FROM user_daily_active WHERE day >= ?) AS active,
        (SELECT COUNT(DISTINCT username) FROM user_daily_active WHERE day >= ? AND day < ?) AS active_before,
        (SELECT COUNT(DISTINCT username) FROM ai_usage WHERE day >= ?) AS ai_users7,
        (SELECT COALESCE(SUM(tokens), 0) FROM ai_usage WHERE day >= ?) AS ai_tokens7`,
      [`${week}T00:00:00.000Z`, week, start, from, start, week, week],
    ),
    all("SELECT substr(created_at, 1, 10) AS d, COUNT(*) AS c FROM users WHERE created_at >= ? GROUP BY d", [fromIso]),
    all("SELECT day AS d, COUNT(*) AS c FROM user_daily_active WHERE day >= ? GROUP BY day", [from]),
    all("SELECT substr(submitted_at, 1, 10) AS d, COUNT(*) AS c FROM submissions WHERE submitted_at >= ? GROUP BY d", [fromIso]),
    all("SELECT date(created_at / 1000, 'unixepoch') AS d, COUNT(*) AS c FROM gate_attempts WHERE created_at >= ? GROUP BY d", [Date.parse(fromIso)]),
    all("SELECT day AS d, SUM(tokens) AS c, COUNT(DISTINCT username) AS u FROM ai_usage WHERE day >= ? GROUP BY day", [from]),
    all("SELECT username, display_name, avatar, avatar_url, role, verified, created_at FROM users ORDER BY created_at DESC LIMIT 8"),
  ]);
  const both = {
    signups: fill(signups, keys),
    dau: fill(dau, keys),
    submissions: fill(subs, keys),
    gate: fill(gate, keys),
    aiTokens: fill(ai, keys),
    aiUsers: fill(ai, keys, "u"),
  };
  const cut = (a, b) => Object.fromEntries(Object.entries(both).map(([k, v]) => [k, v.slice(a, b)]));
  return {
    range: days,
    at: now,
    totals: { ...totals, dau: both.dau[both.dau.length - 1] },
    days: keys.slice(days),
    previousDays: keys.slice(0, days),
    series: cut(days),
    previous: cut(0, days),
    recentSignups: recent,
  };
}

/** The dashboard's numbers for the last `days` days (7, 30 or 90), kept for a minute. */
function overview(db, { days, now = Date.now() } = {}) {
  const r = rangeOf(days);
  return overviewCache.get(`${r}:${dayOf(now, 0)}`, () => readOverview(db, r, now));
}

/**
 * Weekly cohorts, newest first. Cohort k joined between 7k and 7k+6 days ago,
 * and "week n" is a member's own days 7n to 7n+6 after joining. A cell is
 * filled only when that week is over for the whole cohort (n < k), so a
 * half-finished week never reads as members leaving.
 */
function cohortsFrom(sizes, back, now) {
  const size = new Map(sizes.map((r) => [Number(r.k), Number(r.c)]));
  const seen = new Map(back.map((r) => [`${r.k}:${r.w}`, Number(r.c)]));
  const out = [];
  for (let k = 2; k < 2 + COHORTS; k++) {
    const joined = size.get(k) || 0;
    const weeks = [];
    for (let n = 1; n < k && n <= COHORTS; n++) weeks.push(joined ? (seen.get(`${k}:${n}`) || 0) / joined : null);
    out.push({ from: dayOf(now, 7 * k + 6), to: dayOf(now, 7 * k), joined, weeks });
  }
  return out;
}

async function readInsights({ all, get }, now) {
  const today = dayOf(now, 0);
  const oldest = dayOf(now, 7 * (1 + COHORTS) + 6);
  const month = dayOf(now, 29);
  const age = "CAST(julianday(?) - julianday(substr(u.created_at, 1, 10)) AS INTEGER)";
  const [sizes, back, news, subjects] = await Promise.all([
    all(`SELECT ${age} / 7 AS k, COUNT(*) AS c FROM users u WHERE u.created_at >= ? GROUP BY k`, [today, oldest]),
    all(
      `SELECT ${age} / 7 AS k, CAST(julianday(a.day) - julianday(substr(u.created_at, 1, 10)) AS INTEGER) / 7 AS w,
              COUNT(DISTINCT u.username) AS c
         FROM user_daily_active a JOIN users u ON u.username = a.username
        WHERE a.day >= ? AND u.created_at >= ? AND a.day > substr(u.created_at, 1, 10)
        GROUP BY k, w`,
      [today, oldest, oldest],
    ),
    get(
      `WITH n AS (SELECT username FROM users WHERE created_at >= ?),
            d AS (SELECT a.username, COUNT(*) AS days, MAX(a.day) AS last
                    FROM user_daily_active a JOIN n ON n.username = a.username WHERE a.day >= ? GROUP BY a.username)
       SELECT (SELECT COUNT(*) FROM n) AS joined,
              (SELECT COUNT(*) FROM n WHERE EXISTS (SELECT 1 FROM gate_attempts g WHERE g.username = n.username)
                                         OR EXISTS (SELECT 1 FROM submissions s WHERE s.username = n.username)) AS answered,
              (SELECT COUNT(*) FROM d WHERE days >= 2) AS returned,
              (SELECT COUNT(*) FROM d WHERE days >= 5) AS regular,
              (SELECT COUNT(*) FROM d WHERE last >= ?) AS week`,
      [`${month}T00:00:00.000Z`, month, dayOf(now, 6)],
    ),
    all(
      `SELECT subject, COUNT(*) AS c, COUNT(DISTINCT username) AS people, AVG(CASE WHEN outcome = 'correct' THEN 1.0 ELSE 0 END) AS correct
         FROM gate_attempts WHERE created_at >= ? AND subject IS NOT NULL AND subject <> ''
        GROUP BY subject ORDER BY c DESC LIMIT 6`,
      [Date.parse(`${month}T00:00:00.000Z`)],
    ),
  ]);
  const num = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, Number(v) || 0]));
  return {
    at: now,
    cohorts: cohortsFrom(sizes, back, now),
    newMembers: { days: 30, ...num(news) },
    subjects: subjects.map((s) => ({ subject: s.subject, answers: Number(s.c), people: Number(s.people), correct: Number(s.correct) })),
  };
}

/** Retention, what new members do and the subjects practised, kept for ten minutes. */
function insights(db, { now = Date.now() } = {}) {
  return insightsCache.get(dayOf(now, 0), () => readInsights(db, now));
}

module.exports = { RANGES, rangeOf, fill, cohortsFrom, overview, insights, readOverview, readInsights };
