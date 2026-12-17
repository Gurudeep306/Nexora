// Hourly health checks of our own code runners (Admin → Code runners → Health; docs/redesign/06 F12).
// Each hour every enabled runner gets the same check as the admin's Test button (src/runners.js
// testRunner: list languages, run a one-line program), and the result is one row in `runner_checks`
// (logs store): runner, the hour, ok, milliseconds. The admin page draws the last 24 hours as a tracker.
// Rows older than 30 days are dropped. Nothing runs under NODE_ENV=test unless called.
"use strict";

const { all, run } = require("./db");

const HOUR_MS = 3600 * 1000;
const KEEP_DAYS = 30;

let ready = null;
const ensure = () =>
  (ready ||= run(
    "CREATE TABLE IF NOT EXISTS runner_checks (runner_id TEXT NOT NULL, hour INTEGER NOT NULL, ok INTEGER NOT NULL, ms INTEGER, PRIMARY KEY (runner_id, hour))",
  ).catch((e) => {
    ready = null;
    throw e;
  }));

const hourOf = (t = Date.now()) => Math.floor(t / HOUR_MS);

/** Store one check; a second check in the same hour replaces the first. */
async function recordCheck(runnerId, { ok, ms }, now = Date.now()) {
  await ensure();
  await run(
    "INSERT INTO runner_checks(runner_id, hour, ok, ms) VALUES(?,?,?,?) ON CONFLICT(runner_id, hour) DO UPDATE SET ok = excluded.ok, ms = excluded.ms",
    [String(runnerId), hourOf(now), ok ? 1 : 0, Number.isFinite(ms) ? Math.round(ms) : null],
  );
}

/**
 * The last `hours` hours for each runner id, oldest first: [{ hour (ms at its start), ok, ms }],
 * with ok = null for an hour with no check. Also "N of M hours working" counts.
 */
async function history(runnerIds, { hours = 24, now = Date.now() } = {}) {
  await ensure();
  const last = hourOf(now);
  const first = last - hours + 1;
  const rows = await all("SELECT runner_id, hour, ok, ms FROM runner_checks WHERE hour >= ? AND hour <= ?", [first, last]);
  const out = {};
  for (const id of runnerIds) {
    const mine = new Map(rows.filter((r) => r.runner_id === String(id)).map((r) => [r.hour, r]));
    const list = [];
    for (let h = first; h <= last; h++) {
      const r = mine.get(h);
      list.push({ hour: h * HOUR_MS, ok: r ? !!r.ok : null, ms: r ? r.ms : null });
    }
    const checked = list.filter((x) => x.ok !== null);
    out[id] = { hours: list, checked: checked.length, working: checked.filter((x) => x.ok).length };
  }
  return out;
}

/** Check every enabled runner once and store the results. */
async function checkAll({ test } = {}) {
  const runners = require("./runners");
  const testRunner = test || runners.testRunner;
  const list = (await runners.loadRunners()).filter((r) => r.enabled !== false && r.url);
  for (const r of list) {
    const t = await testRunner(r).catch(() => ({ ok: false, ms: null }));
    await recordCheck(r.id, t).catch(() => {});
  }
  await ensure();
  await run("DELETE FROM runner_checks WHERE hour < ?", [hourOf() - KEEP_DAYS * 24]).catch(() => {});
  return list.length;
}

function startHourly() {
  if (process.env.NODE_ENV === "test") return;
  const t = setInterval(() => checkAll().catch(() => {}), HOUR_MS);
  t.unref?.();
  // The first round a few minutes after start, so a restart doesn't leave an empty hour.
  setTimeout(() => checkAll().catch(() => {}), 5 * 60 * 1000).unref?.();
}

module.exports = { recordCheck, history, checkAll, startHourly, hourOf, HOUR_MS };
