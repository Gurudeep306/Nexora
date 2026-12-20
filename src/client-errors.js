// Errors from members' devices (docs/redesign/02-shell.md §15): the Nexora Ink
// page and app error boundaries report what broke, once per reference, so the
// admins can see it later (Admin → Server health, phase 12e).
//
//   POST /api/client-errors  { ref, route, message, stack?, build?, kind? } → 204
//   kind: page | app | chunk | panel (a crash) or link ("Report a broken link" on the 404)
//
// Anonymous on purpose (a crash can happen before or without sign-in) and
// small: no username, no page content, no query string, no IP stored. Rate
// limited per IP; a flood stops being stored, never the page. The logs store
// (src/db-stores.js), so it never touches members' data.
"use strict";

const express = require("express");

const MAX_PER_MINUTE = 20;
const DAY_CAP = 5000;
const MAX_BYTES = 6 * 1024;
const LIMITS = { ref: 16, route: 200, message: 300, stack: 2048, build: 40, kind: 20, ua: 40 };

/** One device's report, cleaned: plain text, cut to size, the route without its query. */
function cleanReport(body, userAgent = "") {
  const b = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const text = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");
  const ref = text(b.ref, LIMITS.ref);
  if (!/^NG-[A-Z0-9]{4,12}$/.test(ref)) return null;
  const message = text(b.message, LIMITS.message);
  if (!message) return null;
  // Keep the path only: a query or a fragment can hold someone's search or a token.
  const route = text(b.route, LIMITS.route).split(/[?#]/)[0];
  if (!/^\/[^\s]*$/.test(route)) return null;
  // "link": someone reported a broken link from the 404 page (06 D1); the route is the missing address.
  const kind = ["page", "app", "chunk", "panel", "link"].includes(b.kind) ? b.kind : "page";
  return {
    ref,
    route,
    message,
    stack: text(b.stack, LIMITS.stack),
    build: text(b.build, LIMITS.build),
    kind,
    ua: uaFamily(userAgent),
  };
}

/** The browser family only ("Chrome 131", "Safari 18"), never the full user agent. */
function uaFamily(ua) {
  const s = String(ua || "");
  const pick = [
    [/Edg\/(\d+)/, "Edge"],
    [/OPR\/(\d+)/, "Opera"],
    [/Firefox\/(\d+)/, "Firefox"],
    [/Chrome\/(\d+)/, "Chrome"],
    [/Version\/(\d+).*Safari/, "Safari"],
  ];
  for (const [re, name] of pick) {
    const m = re.exec(s);
    if (m) return `${name} ${m[1]}`;
  }
  return "Other";
}

function ipLimiter(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    let h = hits.get(key);
    if (!h || now - h.start >= windowMs) {
      h = { start: now, n: 0 };
      hits.set(key, h);
      if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
    }
    if (++h.n > max) return res.status(429).json({ ok: false, error: "Too many reports" });
    next();
  };
}

function createClientErrorsRouter({ get, run }) {
  const router = express.Router();
  router.post("/api/client-errors", ipLimiter(MAX_PER_MINUTE, 60_000), express.json({ limit: "6kb" }), async (req, res) => {
    // The site-wide JSON parser may have read the body already, with a larger limit: check the size here.
    const size = Number(req.get("content-length")) || Buffer.byteLength(JSON.stringify(req.body ?? {}));
    if (size > MAX_BYTES) return res.status(413).json({ ok: false, error: "Report too large" });
    const r = cleanReport(req.body, req.get("user-agent"));
    if (!r) return res.status(400).json({ ok: false, error: "Not a valid report" });
    try {
      const day = new Date().toISOString().slice(0, 10);
      const seen = await get("SELECT COUNT(*) AS c FROM client_errors WHERE day = ?", [day]);
      if (Number(seen?.c) >= DAY_CAP) {
        await run("UPDATE client_errors SET n = n + 1, last_at = ? WHERE day = ? AND ref = ?", [Date.now(), day, r.ref]);
      } else {
        await run(
          `INSERT INTO client_errors (day, ref, kind, route, message, stack, build, ua, n, first_at, last_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
           ON CONFLICT(day, ref) DO UPDATE SET n = n + 1, last_at = excluded.last_at`,
          [day, r.ref, r.kind, r.route, r.message, r.stack, r.build, r.ua, Date.now(), Date.now()],
        );
      }
    } catch (e) {
      console.warn("[client-errors]", e.message);
    }
    res.status(204).end();
  });
  return router;
}

/**
 * The reports for Admin → Server health: the latest of the last `days` days,
 * newest first, each with its stack, and the same failure (route, kind and
 * message) counted together. `ref` finds one reference (NG-…) on any day.
 */
async function listClientErrors({ all }, { days = 7, ref = "", limit = 100 } = {}) {
  const d = Math.min(30, Math.max(1, Math.floor(Number(days)) || 7));
  const since = Date.now() - d * 86_400_000;
  const one = typeof ref === "string" && /^NG-[A-Z0-9]{4,12}$/.test(ref.trim().toUpperCase()) ? ref.trim().toUpperCase() : "";
  const rows = one
    ? await all(
        "SELECT ref, kind, route, message, stack, build, ua, n, first_at, last_at FROM client_errors WHERE ref = ? ORDER BY last_at DESC LIMIT 5",
        [one],
      )
    : await all(
        `SELECT ref, kind, route, message, stack, build, ua, n, first_at, last_at FROM client_errors
         WHERE last_at >= ? AND kind <> 'link' ORDER BY last_at DESC LIMIT ?`,
        [since, Math.min(500, Math.max(1, Number(limit) || 100))],
      );
  const groups = new Map();
  for (const r of rows) {
    const key = `${r.kind}\u0000${r.route}\u0000${r.message}`;
    const g = groups.get(key);
    if (g) {
      g.times += Number(r.n) || 1;
      g.refs.push(r.ref);
    } else {
      groups.set(key, {
        kind: r.kind,
        route: r.route,
        message: r.message,
        stack: r.stack,
        build: r.build,
        ua: r.ua,
        times: Number(r.n) || 1,
        refs: [r.ref],
        lastAt: Number(r.last_at),
      });
    }
  }
  return { days: d, errors: [...groups.values()] };
}

module.exports = { createClientErrorsRouter, cleanReport, uaFamily, listClientErrors };
