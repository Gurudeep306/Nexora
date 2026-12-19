// The services behind the site, checked now and once an hour (Admin → Server health → Services;
// docs/redesign/06 F15). Each check is cheap and never sends anything to anyone: the database
// answers `SELECT 1`, email and push are read from their settings, our code runners from their
// last tests, Live from its chosen transport. One row per service per hour in `service_checks`
// (logs store), so the page can draw a 24-hour tracker like the runners'. Rows older than 30 days
// are dropped. Nothing runs under NODE_ENV=test unless called.
"use strict";

const { all, get, run } = require("./db");

const HOUR_MS = 3600 * 1000;
const KEEP_DAYS = 30;
const SERVICES = [
  { id: "api", name: "API" },
  { id: "database", name: "Database" },
  { id: "email", name: "Email" },
  { id: "push", name: "Push notifications" },
  { id: "judge", name: "Code runners" },
  { id: "live", name: "Live" },
];

let ready = null;
const ensure = () =>
  (ready ||= run(
    "CREATE TABLE IF NOT EXISTS service_checks (service TEXT NOT NULL, hour INTEGER NOT NULL, state TEXT NOT NULL, ms INTEGER, PRIMARY KEY (service, hour))",
  ).catch((e) => {
    ready = null;
    throw e;
  }));

const hourOf = (t = Date.now()) => Math.floor(t / HOUR_MS);

/** Run one probe and time it; a probe that throws is "err" with its message. */
async function timed(fn, now = () => Date.now()) {
  const t0 = now();
  try {
    const out = await fn();
    return { ...out, ms: out.ms ?? Math.max(0, now() - t0) };
  } catch (e) {
    return { state: "err", text: `Error: ${String(e?.message || e).slice(0, 120)}`, ms: Math.max(0, now() - t0) };
  }
}

/** The real probes. Each returns { state: ok|warn|err|off, text }. */
function defaultProbes() {
  return {
    api: async () => ({ state: "ok", text: "Working", ms: 0 }),
    database: async () => {
      const r = await get("SELECT 1 AS one");
      if (!r || Number(r.one) !== 1) return { state: "err", text: "Error: no answer" };
      const where = process.env.TURSO_DATABASE_URL || process.env.LIBSQL_URL ? "Turso" : "a file on the server";
      return { state: "ok", text: `Working · ${where}` };
    },
    email: async () => ((await require("./email").emailConfigured()) ? { state: "ok", text: "Set up" } : { state: "off", text: "Not set up" }),
    push: async () => ((await require("./push").publicKey()) ? { state: "ok", text: "Set up" } : { state: "off", text: "Not set up" }),
    judge: async () => {
      const list = (await require("./runners").loadRunners()).filter((r) => r.enabled !== false);
      const working = list.filter((r) => r.test?.ok).length;
      if (!list.length) return { state: "warn", text: "Public runners only" };
      if (!working) return { state: "err", text: `None of our ${list.length} runners working` };
      return { state: working < list.length ? "warn" : "ok", text: `${working} of ${list.length} of our runners working` };
    },
    live: async () => {
      const t = await require("./live/config").chooseTransport();
      const how = { cf: "Cloudflare video server", sfu: "LiveKit video server", mesh: "Direct, up to 5 devices" }[t.kind] || "Direct";
      return { state: t.over || t.lkOver ? "warn" : "ok", text: t.over || t.lkOver ? `${how} · monthly limit reached` : how };
    },
  };
}

/** Check every service now. `probes` replaces the real checks in tests. */
async function checkNow({ probes = defaultProbes(), now = () => Date.now() } = {}) {
  const out = [];
  for (const s of SERVICES) {
    const p = probes[s.id];
    const r = p ? await timed(p, now) : { state: "off", text: "Not checked", ms: null };
    out.push({ id: s.id, name: s.name, state: r.state, text: r.text, ms: r.ms ?? null, at: now() });
  }
  return out;
}

/** Store one hour's results; a second round in the same hour replaces the first. */
async function record(results, at = Date.now()) {
  await ensure();
  for (const r of results) {
    await run(
      "INSERT INTO service_checks(service, hour, state, ms) VALUES(?,?,?,?) ON CONFLICT(service, hour) DO UPDATE SET state = excluded.state, ms = excluded.ms",
      [r.id, hourOf(at), r.state, Number.isFinite(r.ms) ? Math.round(r.ms) : null],
    );
  }
}

/**
 * The last `hours` hours of each service, oldest first: [{ hour (ms at its start), state, ms }],
 * state null for an hour with no check, plus "working" and "checked" counts ("off" counts as checked
 * and not failing: a service that is not set up is not broken).
 */
async function history({ hours = 24, now = Date.now() } = {}) {
  await ensure();
  const last = hourOf(now);
  const first = last - hours + 1;
  const rows = await all("SELECT service, hour, state, ms FROM service_checks WHERE hour >= ? AND hour <= ?", [first, last]);
  const out = {};
  for (const s of SERVICES) {
    const mine = new Map(rows.filter((r) => r.service === s.id).map((r) => [r.hour, r]));
    const list = [];
    for (let h = first; h <= last; h++) {
      const r = mine.get(h);
      list.push({ hour: h * HOUR_MS, state: r ? r.state : null, ms: r ? r.ms : null });
    }
    const checked = list.filter((x) => x.state !== null);
    out[s.id] = { hours: list, checked: checked.length, working: checked.filter((x) => x.state === "ok" || x.state === "off").length };
  }
  return out;
}

async function checkAndRecord(opts = {}) {
  const results = await checkNow(opts);
  await record(results).catch(() => {});
  await ensure();
  await run("DELETE FROM service_checks WHERE hour < ?", [hourOf() - KEEP_DAYS * 24]).catch(() => {});
  return results;
}

function startHourly() {
  if (process.env.NODE_ENV === "test") return;
  const t = setInterval(() => checkAndRecord().catch(() => {}), HOUR_MS);
  t.unref?.();
  setTimeout(() => checkAndRecord().catch(() => {}), 4 * 60 * 1000).unref?.();
}

module.exports = { SERVICES, checkNow, record, history, checkAndRecord, startHourly, hourOf, HOUR_MS };
