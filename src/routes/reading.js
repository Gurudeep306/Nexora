// Reading position sync (docs/redesign/03 §E14): open any lesson on any
// device exactly where you left it. The reader saves { key, anchor, frac,
// page, step, device, at } every few seconds and when the tab is hidden (by
// navigator.sendBeacon, which posts text/plain), so both PUT and POST are
// accepted and a text body is read as JSON. The newest position wins: a late
// beacon from another device never moves you back.
//
//   PUT|POST /api/me/reading-position          save one
//   GET      /api/me/reading-position?key=     one lesson's place (or null)
//   GET      /api/me/reading-positions?limit=5 the most recent places
const express = require("express");
const { all, get, run } = require("../db");

const KEY_RE = /^[a-z0-9][a-z0-9:/_.-]{0,159}$/i; // "notes:dl/place-value", "dsa:arrays/what-is-an-array"
const ANCHOR_RE = /^[A-Za-z0-9][A-Za-z0-9_:.-]{0,119}$/; // a heading id
const DEVICES = new Set(["phone", "tablet", "desktop"]);
const SKEW_MS = 7 * 24 * 60 * 60 * 1000;

class Bad extends Error {}
const bad = (m) => {
  throw new Bad(m);
};

/** A checked position from a request body. */
function parsePosition(b, now = Date.now()) {
  if (!b || typeof b !== "object") bad("Send a position");
  const key = String(b.key || "");
  if (!KEY_RE.test(key)) bad("key is not a lesson");
  let anchor = null;
  if (b.anchor != null && b.anchor !== "") {
    if (typeof b.anchor !== "string" || !ANCHOR_RE.test(b.anchor)) bad("anchor must be a heading id");
    anchor = b.anchor;
  }
  const frac = b.frac == null ? 0 : Number(b.frac);
  if (!Number.isFinite(frac) || frac < 0 || frac > 1) bad("frac must be between 0 and 1");
  const int = (v, max, field) => {
    if (v == null || v === "") return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0 || n > max) bad(`${field} must be a whole number from 0 to ${max}`);
    return n;
  };
  const page = int(b.page, 999, "page");
  const step = int(b.step, 100000, "step");
  const device = DEVICES.has(b.device) ? b.device : "desktop";
  // The device's own time orders saves (a beacon can arrive late), kept
  // within a week of ours and never in the future.
  const at = Number(b.at);
  const updatedAt = Number.isFinite(at) && at > now - SKEW_MS ? Math.min(Math.round(at), now) : now;
  return { key, anchor, frac: Math.round(frac * 10000) / 10000, page, step, device, updatedAt };
}

const shape = (r) =>
  r && { key: r.key, anchor: r.anchor || null, frac: r.frac, page: r.page ?? null, step: r.step ?? null, device: r.device, at: r.updated_at };

function createReadingRouter({ requireAuthenticatedUser }) {
  const router = express.Router();
  const hits = new Map();
  // 60 saves a minute per member, like the notes progress limit.
  const limit = (req, res, next) => {
    const key = req.sessionUser.username;
    const now = Date.now();
    let h = hits.get(key);
    if (!h || now - h.start >= 60_000) {
      h = { start: now, n: 0 };
      hits.set(key, h);
      if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start >= 60_000) hits.delete(k);
    }
    if (++h.n > 60) return res.status(429).json({ ok: false, error: "Too many requests — please slow down." });
    next();
  };
  // sendBeacon posts a string as text/plain.
  const beaconText = express.text({ type: "text/plain", limit: "4kb" });

  const save = async (req, res) => {
    try {
      let body = req.body;
      if (typeof body === "string") {
        try {
          body = JSON.parse(body);
        } catch {
          bad("The body must be JSON");
        }
      }
      const p = parsePosition(body);
      await run(
        `INSERT INTO reading_positions(username, key, anchor, frac, page, step, device, updated_at) VALUES(?,?,?,?,?,?,?,?)
         ON CONFLICT(username, key) DO UPDATE SET anchor=excluded.anchor, frac=excluded.frac, page=excluded.page,
           step=excluded.step, device=excluded.device, updated_at=excluded.updated_at
         WHERE excluded.updated_at >= reading_positions.updated_at`,
        [req.sessionUser.username, p.key, p.anchor, p.frac, p.page, p.step, p.device, p.updatedAt],
      );
      const row = await get("SELECT * FROM reading_positions WHERE username=? AND key=?", [req.sessionUser.username, p.key]);
      res.json({ ok: true, position: shape(row) });
    } catch (e) {
      if (e instanceof Bad) return res.status(400).json({ ok: false, error: e.message });
      console.error("[reading]", e);
      res.status(500).json({ ok: false, error: "Could not save your place" });
    }
  };
  router.put("/api/me/reading-position", requireAuthenticatedUser, limit, beaconText, save);
  router.post("/api/me/reading-position", requireAuthenticatedUser, limit, beaconText, save);

  router.get("/api/me/reading-position", requireAuthenticatedUser, async (req, res) => {
    const key = String(req.query.key || "");
    if (!KEY_RE.test(key)) return res.status(400).json({ ok: false, error: "key is not a lesson" });
    const row = await get("SELECT * FROM reading_positions WHERE username=? AND key=?", [req.sessionUser.username, key]);
    res.set("Cache-Control", "no-store");
    res.json({ ok: true, position: shape(row) || null });
  });

  router.get("/api/me/reading-positions", requireAuthenticatedUser, async (req, res) => {
    const n = Math.min(20, Math.max(1, Number.parseInt(req.query.limit, 10) || 5));
    const rows = await all("SELECT * FROM reading_positions WHERE username=? ORDER BY updated_at DESC LIMIT ?", [req.sessionUser.username, n]);
    res.set("Cache-Control", "no-store");
    res.json({ ok: true, positions: rows.map(shape) });
  });

  return router;
}

module.exports = { createReadingRouter, parsePosition };
