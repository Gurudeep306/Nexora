// Admin → Device errors: the reports members' devices send (src/client-errors.js)
// as a list of issues, each with a state, the way Sentry keeps its issue list
// (https://docs.sentry.io/product/issues/states-triage/):
//
//   open      nobody has dealt with it yet
//   resolved  fixed; a report that arrives later opens it again as "back"
//   ignored   known and harmless: stays out of the list and the counts
//
// An issue is one failure: the same kind, route and message, however many
// devices met it. All of it is the logs store.
"use strict";

const crypto = require("crypto");

const STATES = ["open", "resolved", "ignored"];
const KINDS = ["page", "app", "chunk", "panel", "link"];
const DAY_MS = 86400000;
const MAX_ISSUES = 300;

const keyOf = (r) => crypto.createHash("sha256").update(`${r.kind}\u0000${r.route}\u0000${r.message}`).digest("hex").slice(0, 16);
const daysOf = (v) => Math.min(30, Math.max(1, Math.floor(Number(v)) || 7));
const dayKeys = (days, now) => Array.from({ length: days }, (_, i) => new Date(now - (days - 1 - i) * DAY_MS).toISOString().slice(0, 10));

/** The state an issue shows: a resolved one that was reported again is "back". */
function stateNow(saved, lastAt) {
  if (!saved || saved.state === "open") return "open";
  if (saved.state === "resolved" && lastAt > Number(saved.at)) return "back";
  return saved.state;
}

async function listIssues({ all }, { days = 7, now = Date.now() } = {}) {
  const d = daysOf(days);
  const keys = dayKeys(d, now);
  const [groups, perDay, saved] = await Promise.all([
    all(
      `SELECT kind, route, message, SUM(n) AS times, COUNT(DISTINCT ref) AS devices, MIN(first_at) AS first_at, MAX(last_at) AS last_at
         FROM client_errors WHERE day >= ? GROUP BY kind, route, message ORDER BY last_at DESC LIMIT ?`,
      [keys[0], MAX_ISSUES],
    ),
    all("SELECT kind, route, message, day, SUM(n) AS c FROM client_errors WHERE day >= ? GROUP BY kind, route, message, day", [keys[0]]),
    all("SELECT key, state, by_user, at FROM client_error_states"),
  ]);
  const trend = new Map();
  for (const r of perDay) {
    const k = keyOf(r);
    if (!trend.has(k)) trend.set(k, new Map());
    trend.get(k).set(r.day, Number(r.c) || 0);
  }
  const states = new Map(saved.map((s) => [s.key, s]));
  return {
    days: d,
    issues: groups.map((g) => {
      const key = keyOf(g);
      const s = states.get(key);
      const lastAt = Number(g.last_at);
      const state = stateNow(s, lastAt);
      return {
        key,
        kind: g.kind,
        route: g.route,
        message: g.message,
        times: Number(g.times) || 0,
        reports: Number(g.devices) || 0,
        firstAt: Number(g.first_at),
        lastAt,
        state,
        by: state === "open" ? null : (s?.by_user ?? null),
        trend: keys.map((day) => trend.get(key)?.get(day) || 0),
      };
    }),
  };
}

/** Crashes nobody has dealt with (broken links are counted apart). */
async function openCount(db, { days = 7, now = Date.now() } = {}) {
  const { issues } = await listIssues(db, { days, now });
  return issues.filter((i) => i.kind !== "link" && (i.state === "open" || i.state === "back")).length;
}

/** One issue's reports: the newest stack, the browsers and versions it happened on, and its references. */
async function issueDetail({ all }, { kind, route, message }) {
  const rows = await all(
    `SELECT ref, stack, build, ua, n, first_at, last_at FROM client_errors
      WHERE kind = ? AND route = ? AND message = ? ORDER BY last_at DESC LIMIT 200`,
    [kind, route, message],
  );
  const tally = (field) => {
    const m = new Map();
    for (const r of rows) m.set(r[field] || "Unknown", (m.get(r[field] || "Unknown") || 0) + (Number(r.n) || 1));
    return [...m].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n);
  };
  return {
    stack: rows.find((r) => r.stack)?.stack || "",
    browsers: tally("ua"),
    builds: tally("build"),
    refs: [...new Map(rows.map((r) => [r.ref, { ref: r.ref, at: Number(r.last_at), ua: r.ua }])).values()].slice(0, 50),
  };
}

/** The issue one member's reference (NG-…) belongs to, on any day, or null. */
async function findRef({ all }, ref) {
  const one = String(ref || "").trim().toUpperCase();
  if (!/^NG-[A-Z0-9]{4,12}$/.test(one)) return null;
  const r = (await all("SELECT kind, route, message, first_at, last_at, n FROM client_errors WHERE ref = ? ORDER BY last_at DESC LIMIT 1", [one]))[0];
  if (!r) return null;
  const key = keyOf(r);
  const s = (await all("SELECT key, state, by_user, at FROM client_error_states WHERE key = ?", [key]))[0];
  const totals = (
    await all(
      "SELECT SUM(n) AS times, COUNT(DISTINCT ref) AS devices, MIN(first_at) AS f, MAX(last_at) AS l FROM client_errors WHERE kind = ? AND route = ? AND message = ?",
      [r.kind, r.route, r.message],
    )
  )[0];
  const lastAt = Number(totals.l);
  const state = stateNow(s, lastAt);
  return {
    key,
    kind: r.kind,
    route: r.route,
    message: r.message,
    times: Number(totals.times),
    reports: Number(totals.devices),
    firstAt: Number(totals.f),
    lastAt,
    state,
    by: state === "open" ? null : (s?.by_user ?? null),
    trend: [],
  };
}

/** Marks an issue; "open" forgets the mark. Returns the issue's key, or null when the input is not an issue. */
async function setState({ run }, { kind, route, message, state }, by, now = Date.now()) {
  if (!STATES.includes(state) || !KINDS.includes(kind)) return null;
  if (typeof route !== "string" || !route.startsWith("/") || route.length > 200) return null;
  if (typeof message !== "string" || !message || message.length > 300) return null;
  const key = keyOf({ kind, route, message });
  if (state === "open") await run("DELETE FROM client_error_states WHERE key = ?", [key]);
  else
    await run(
      `INSERT INTO client_error_states (key, state, by_user, at) VALUES (?, ?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET state = excluded.state, by_user = excluded.by_user, at = excluded.at`,
      [key, state, by, now],
    );
  return key;
}

module.exports = { STATES, KINDS, keyOf, stateNow, listIssues, openCount, issueDetail, findRef, setState };
