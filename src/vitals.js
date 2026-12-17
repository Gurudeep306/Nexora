// Real-user speed (docs/redesign/06 F15; research 10 §8.6): the browser reports Core Web Vitals
// (web-vitals, Apache-2.0) for a quarter of page views; we keep one row per measure in the `vitals`
// table (logs store) with the page's route pattern, the metric, its value, phone or desktop and, for
// INP, the element that was slow. No user, session or IP is stored. Admin → Server health shows the
// 75th percentile per route, as Google judges the vitals, and the slowest interactions.
"use strict";

const { all, run, get } = require("./db");

const METRICS = {
  INP: { max: 60_000, good: 200, poor: 500 },
  LCP: { max: 120_000, good: 2500, poor: 4000 },
  CLS: { max: 10, good: 0.1, poor: 0.25 },
  FCP: { max: 120_000, good: 1800, poor: 3000 },
  TTFB: { max: 120_000, good: 800, poor: 1800 },
};
const DEVICES = new Set(["mobile", "desktop"]);
const DAILY_CAP = 50_000; // rows a day; past it reports are dropped (a flood can't fill the disk)
const KEEP_DAYS = 30;
const MAX_PER_REPORT = 10;

let ready = null;
const ensure = () =>
  (ready ||= (async () => {
    await run(
      `CREATE TABLE IF NOT EXISTS vitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        day TEXT NOT NULL, at INTEGER NOT NULL, route TEXT NOT NULL, metric TEXT NOT NULL,
        value REAL NOT NULL, device TEXT NOT NULL, target TEXT
      )`,
    );
    await run("CREATE INDEX IF NOT EXISTS idx_vitals_day ON vitals(day, metric)");
  })().catch((e) => {
    ready = null;
    throw e;
  }));

/**
 * The route pattern of a path, so no member's name or a problem id becomes a row of its own:
 * numbers, long hex and id-like segments become ":id", a profile's name ":name". Query and hash dropped.
 */
function routeOf(path) {
  if (typeof path !== "string" || !path.startsWith("/")) return null;
  const clean = path.split(/[?#]/)[0].slice(0, 200);
  const parts = clean.split("/").filter(Boolean).slice(0, 6);
  const out = parts.map((seg, i) => {
    let s;
    try {
      s = decodeURIComponent(seg);
    } catch {
      return ":id";
    }
    if (/^\d+$/.test(s) || /^[0-9a-f]{8,}$/i.test(s) || /^[0-9a-f-]{20,}$/i.test(s)) return ":id";
    if (/^(u|profile|profiles|user|users)$/i.test(parts[i - 1] || "") ) return ":name";
    if (/^(reset|pad|snap|d|join|invite)$/i.test(parts[i - 1] || "")) return ":token";
    if (!/^[a-z0-9][a-z0-9._-]{0,48}$/i.test(s)) return ":id";
    return s.toLowerCase();
  });
  return "/" + out.join("/");
}

/** A CSS-selector-like target from web-vitals attribution, trimmed; anything else dropped. */
function cleanTarget(t) {
  if (typeof t !== "string") return null;
  const s = t.trim().slice(0, 120);
  return /^[\w#.\-\[\]="' >:()*+~,]+$/.test(s) ? s : null;
}

/** Validate a report from the browser. Returns rows ready to store, or null when nothing is valid. */
function parseReport(body) {
  if (!body || typeof body !== "object") return null;
  const route = routeOf(body.route);
  const device = DEVICES.has(body.device) ? body.device : null;
  if (!route || !device || !Array.isArray(body.metrics)) return null;
  const rows = [];
  for (const m of body.metrics.slice(0, MAX_PER_REPORT)) {
    const spec = METRICS[m?.name];
    const v = Number(m?.value);
    if (!spec || !Number.isFinite(v) || v < 0 || v > spec.max) continue;
    rows.push({ route, device, metric: m.name, value: Math.round(v * 1000) / 1000, target: m.name === "INP" ? cleanTarget(m.target) : null });
  }
  return rows.length ? rows : null;
}

const dayOf = (t) => new Date(t).toISOString().slice(0, 10);

/** Store rows unless today's cap is reached. Returns how many were stored. */
async function store(rows, now = Date.now()) {
  await ensure();
  const day = dayOf(now);
  const n = (await get("SELECT COUNT(*) AS n FROM vitals WHERE day = ?", [day]))?.n || 0;
  if (n >= DAILY_CAP) return 0;
  const take = rows.slice(0, DAILY_CAP - n);
  for (const r of take) {
    await run("INSERT INTO vitals(day, at, route, metric, value, device, target) VALUES(?,?,?,?,?,?,?)", [
      day,
      now,
      r.route,
      r.metric,
      r.value,
      r.device,
      r.target,
    ]);
  }
  return take.length;
}

/** The 75th percentile by the nearest-rank method (what CrUX and web-vitals reporting use). */
function p75(values) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.ceil(0.75 * s.length) - 1];
}

const ratingOf = (metric, v) => (v == null ? null : v <= METRICS[metric].good ? "good" : v <= METRICS[metric].poor ? "needs-improvement" : "poor");

/** p75 per route and device for the last `days` days, the site overall, and the 10 slowest INP targets. */
async function summary({ days = 7, now = Date.now() } = {}) {
  await ensure();
  const since = dayOf(now - (days - 1) * 86400000);
  const rows = await all("SELECT route, metric, value, device, target FROM vitals WHERE day >= ?", [since]);
  const group = (keyOf) => {
    const m = new Map();
    for (const r of rows) {
      const k = keyOf(r);
      if (k == null) continue;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(r);
    }
    return m;
  };
  const measures = (list) => {
    const out = {};
    for (const name of ["INP", "LCP", "CLS"]) {
      const vals = list.filter((r) => r.metric === name).map((r) => r.value);
      const v = p75(vals);
      out[name] = { p75: v, n: vals.length, rating: ratingOf(name, v) };
    }
    return out;
  };
  const routes = [...group((r) => `${r.route}\u0000${r.device}`)]
    .map(([k, list]) => {
      const [route, device] = k.split("\u0000");
      return { route, device, views: list.length, ...measures(list) };
    })
    .sort((a, b) => (b.INP.p75 ?? -1) - (a.INP.p75 ?? -1));
  const site = Object.fromEntries([...DEVICES].map((d) => [d, measures(rows.filter((r) => r.device === d))]));
  const slowest = [...group((r) => (r.metric === "INP" && r.target ? `${r.route}\u0000${r.target}` : null))]
    .map(([k, list]) => {
      const [route, target] = k.split("\u0000");
      return { route, target, p75: p75(list.map((r) => r.value)), n: list.length };
    })
    .sort((a, b) => b.p75 - a.p75)
    .slice(0, 10);
  return { days, since, rows: rows.length, site, routes, slowest };
}

async function prune(now = Date.now()) {
  await ensure();
  await run("DELETE FROM vitals WHERE day < ?", [dayOf(now - KEEP_DAYS * 86400000)]);
}

module.exports = { routeOf, cleanTarget, parseReport, store, p75, summary, prune, ratingOf, METRICS, DAILY_CAP };
