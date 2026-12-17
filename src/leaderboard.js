// The redesigned leaderboard (docs/redesign/05, "Leaderboard"): one metric, one period, one scope.
//   metric  xp | solved | lessons | days
//   period  week | month | all      (weeks start on Monday, days are UTC like daily_activity)
//   scope   everyone | friends      (friends: your accepted friends and you)
// Every count comes from existing tables, each read on its own (no statement spans two stores):
//   xp       user_stats (+ admin override) for all time, daily_activity.xp_earned for a period
//   solved   user_stats (+ override) for all time, daily_activity.problems_solved for a period
//   lessons  written lessons finished (gate_notes_progress) + DSA lessons read (learn_progress)
//   days     days with any judged work or XP (daily_activity)
// Hidden accounts and members who left the leaderboards (Settings → Privacy) are never ranked.
"use strict";

const { all } = require("./db");
const { isHiddenMember } = require("./members/hidden");
const { offBoards } = require("./member-privacy");

const METRICS = ["xp", "solved", "lessons", "days"];
const PERIODS = ["week", "month", "all"];
const SCOPES = ["everyone", "friends"];
const DAY_MS = 24 * 60 * 60 * 1000;

/** The first day (YYYY-MM-DD, UTC) of the period that holds `now`; null for all time. */
function periodStart(period, now = Date.now()) {
  const d = new Date(now);
  if (period === "week") {
    const back = (d.getUTCDay() + 6) % 7; // Monday = 0
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - back * DAY_MS).toISOString().slice(0, 10);
  }
  if (period === "month") return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString().slice(0, 10);
  return null;
}

function parseQuery(q = {}) {
  const pick = (v, list, dflt) => (list.includes(String(v)) ? String(v) : dflt);
  return { metric: pick(q.metric, METRICS, "xp"), period: pick(q.period, PERIODS, "all"), scope: pick(q.scope, SCOPES, "everyone") };
}

const add = (map, u, n) => {
  if (u && n > 0) map.set(u, (map.get(u) || 0) + n);
};

/** Map(username → value) for one metric and period, every member with a value above 0. */
async function totals(metric, period, now = Date.now()) {
  const start = periodStart(period, now);
  const out = new Map();
  if ((metric === "xp" || metric === "solved") && !start) {
    const col = metric === "xp" ? "xp" : "solved";
    const stats = await all(`SELECT username, ${col} AS n FROM user_stats`).catch(() => []);
    for (const r of stats) add(out, r.username, Number(r.n) || 0);
    const over = await all(`SELECT username, ${col}_override AS n FROM users WHERE ${col}_override <> 0`).catch(() => []);
    for (const r of over) {
      const v = (out.get(r.username) || 0) + (Number(r.n) || 0);
      if (v > 0) out.set(r.username, v);
      else out.delete(r.username);
    }
    return out;
  }
  if (metric === "xp" || metric === "solved") {
    const col = metric === "xp" ? "xp_earned" : "problems_solved";
    const rows = await all(`SELECT username, SUM(${col}) AS n FROM daily_activity WHERE date >= ? GROUP BY username`, [start]).catch(() => []);
    for (const r of rows) add(out, r.username, Number(r.n) || 0);
    return out;
  }
  if (metric === "days") {
    const rows = await all(
      `SELECT username, COUNT(DISTINCT date) AS n FROM daily_activity
       WHERE (problems_solved > 0 OR problems_attempted > 0 OR xp_earned > 0)${start ? " AND date >= ?" : ""} GROUP BY username`,
      start ? [start] : [],
    ).catch(() => []);
    for (const r of rows) add(out, r.username, Number(r.n) || 0);
    return out;
  }
  // lessons
  const since = start ? Date.parse(`${start}T00:00:00Z`) : 0;
  const notes = await all(
    `SELECT username, COUNT(*) AS n FROM gate_notes_progress WHERE completed = 1${start ? " AND completed_at >= ?" : ""} GROUP BY username`,
    start ? [since] : [],
  ).catch(() => []);
  for (const r of notes) add(out, r.username, Number(r.n) || 0);
  const dsa = await all(
    `SELECT username, COUNT(*) AS n FROM learn_progress WHERE status = 'read'${start ? " AND first_done_at >= ?" : ""} GROUP BY username`,
    start ? [new Date(since).toISOString()] : [],
  ).catch(() => []);
  for (const r of dsa) add(out, r.username, Number(r.n) || 0);
  return out;
}

/** Everyone ranked for a metric and period: [{ username, value, rank }], ties share a rank. */
async function ranking(metric, period, now = Date.now()) {
  const t = await totals(metric, period, now);
  const off = await offBoards([...t.keys()]);
  const list = [...t]
    .filter(([u]) => !isHiddenMember(u) && !off.has(u))
    .map(([username, value]) => ({ username, value }))
    .sort((a, b) => b.value - a.value || a.username.localeCompare(b.username));
  let rank = 0;
  let prev = null;
  list.forEach((r, i) => {
    if (r.value !== prev) {
      rank = i + 1;
      prev = r.value;
    }
    r.rank = rank;
  });
  return list;
}

async function friendsOf(username) {
  const rows = await all(
    "SELECT CASE WHEN from_user = ? THEN to_user ELSE from_user END AS u FROM friendships WHERE (from_user = ? OR to_user = ?) AND status = 'accepted'",
    [username, username, username],
  ).catch(() => []);
  return new Set(rows.map((r) => r.u));
}

/**
 * One board. `ranked` is the everyone ranking (cached by the caller). Returns
 * { rows: [{ rank, username, display_name, avatar, avatar_url, value }], you: row|null, total }.
 * Friends boards are re-ranked among the friends.
 */
async function board({ ranked, scope, viewer, limit = 25 }) {
  let list = ranked;
  if (scope === "friends") {
    const mine = await friendsOf(viewer);
    mine.add(viewer);
    let rank = 0;
    let prev = null;
    list = ranked
      .filter((r) => mine.has(r.username))
      .map((r, i) => {
        if (r.value !== prev) {
          rank = i + 1;
          prev = r.value;
        }
        return { ...r, rank };
      });
  }
  const top = list.slice(0, limit).map((r) => ({ ...r }));
  const youRow = viewer ? list.find((r) => r.username === viewer) : null;
  const you = youRow ? { ...youRow } : null;
  const names = [...new Set([...top.map((r) => r.username), ...(you ? [you.username] : [])])];
  const people = names.length
    ? await all(`SELECT username, display_name, avatar, avatar_url, role FROM users WHERE username IN (${names.map(() => "?").join(",")})`, names)
    : [];
  const by = new Map(people.map((p) => [p.username, p]));
  const dress = (r) => ({ ...r, display_name: by.get(r.username)?.display_name || null, avatar: by.get(r.username)?.avatar || null, avatar_url: by.get(r.username)?.avatar_url || null });
  return { rows: top.map(dress), you: you ? dress(you) : null, total: list.length };
}

module.exports = { METRICS, PERIODS, SCOPES, periodStart, parseQuery, totals, ranking, board };
