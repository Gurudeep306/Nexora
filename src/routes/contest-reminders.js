// Contest reminders (docs/redesign/04-practice-gate.md §2.5.1): the bell on an
// upcoming judge contest. A member's reminder is one row; a job checks every
// minute and sends a Web Push (src/push.js) 30 minutes before the start, once.
//
//   GET    /api/contests/reminders          { keys: [...] } the member's future reminders
//   POST   /api/contests/:key/reminder      { name, platform, url, startTime }
//   DELETE /api/contests/:key/reminder
//
// Judge contests have no id of their own, so the key is the platform and the
// start time (`contestKey`, the same rule in the client's contestsLogic.ts).
const express = require("express");
const { all, get, run } = require("../db");

const LEAD_MS = 30 * 60_000;
const MAX_AHEAD_MS = 90 * 24 * 3600_000;
const MAX_PER_MEMBER = 100;
const KEY_RE = /^[a-z0-9]{1,24}-\d{10,14}$/;

/** The stable key of a judge contest: "codeforces-1766500000000". */
function contestKey(platform, startTime) {
  const p = String(platform || "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 24);
  const t = Math.round(Number(startTime));
  return p && Number.isFinite(t) && t > 0 ? `${p}-${t}` : null;
}

let ready = null;
function ensureTable() {
  ready ||= run(
    `CREATE TABLE IF NOT EXISTS contest_reminders (
       username TEXT NOT NULL,
       contest_key TEXT NOT NULL,
       name TEXT NOT NULL,
       platform TEXT NOT NULL,
       url TEXT NOT NULL DEFAULT '',
       start_ms INTEGER NOT NULL,
       sent_at INTEGER,
       created_at INTEGER NOT NULL,
       PRIMARY KEY (username, contest_key)
     )`,
  ).catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

/** Checks a reminder request; returns the row's values or an error sentence. */
function reminderInput(key, body, now = Date.now()) {
  if (!KEY_RE.test(String(key || ""))) return { error: "That contest can't be found" };
  const name = String(body?.name || "").replace(/\s+/g, " ").trim().slice(0, 200);
  const platform = String(body?.platform || "").trim().slice(0, 40);
  const startTime = Math.round(Number(body?.startTime));
  const url = String(body?.url || "").trim();
  if (!name || !platform) return { error: "The contest needs a name and a platform" };
  if (contestKey(platform, startTime) !== key) return { error: "That contest can't be found" };
  if (!(startTime > now + 60_000)) return { error: "This contest has already started" };
  if (startTime > now + MAX_AHEAD_MS) return { error: "Reminders can be set up to 90 days ahead" };
  if (url && !/^https:\/\/[^\s]{3,300}$/.test(url)) return { error: "That contest link is not valid" };
  return { name, platform, startTime, url };
}

/** What the push says: the name and when it starts. */
function reminderPayload(r) {
  return {
    title: `${r.name} starts in 30 minutes`,
    body: `${r.platform} · tap to open the contest`,
    url: r.url || "/contests?tab=upcoming",
    tag: `contest-${r.contest_key}`,
    icon: "/apple-touch-icon.png",
  };
}

/**
 * Sends every reminder that is due (start within 30 minutes and not yet
 * begun more than 5 minutes ago) and marks each sent, so it goes once.
 * `send(username, payload)` is src/push.js's sendTo in the app.
 */
async function sendDue(send, now = Date.now()) {
  await ensureTable();
  const due = await all(
    "SELECT * FROM contest_reminders WHERE sent_at IS NULL AND start_ms <= ? AND start_ms > ? LIMIT 500",
    [now + LEAD_MS, now - 5 * 60_000],
  );
  for (const r of due) {
    // Mark first: a slow or failed push must not repeat the alert next minute.
    await run("UPDATE contest_reminders SET sent_at=? WHERE username=? AND contest_key=?", [now, r.username, r.contest_key]);
    await Promise.resolve(send(r.username, reminderPayload(r))).catch(() => {});
  }
  // Old rows are no use to anyone.
  await run("DELETE FROM contest_reminders WHERE start_ms < ?", [now - 7 * 24 * 3600_000]);
  return due.length;
}

function createContestRemindersRouter() {
  const router = express.Router();
  const me = (req) => req.session?.user?.username || null;
  const auth = (req, res, next) => (me(req) ? next() : res.status(401).json({ ok: false, error: "Sign in to get reminders" }));
  const h = (fn) => (req, res) =>
    fn(req, res).catch((e) => res.status(500).json({ ok: false, error: e?.message || "Something went wrong" }));

  router.get("/api/contests/reminders", auth, h(async (req, res) => {
    await ensureTable();
    const rows = await all("SELECT contest_key FROM contest_reminders WHERE username=? AND start_ms > ? ORDER BY start_ms", [me(req), Date.now()]);
    res.json({ ok: true, keys: rows.map((r) => r.contest_key) });
  }));

  router.post("/api/contests/:key/reminder", auth, h(async (req, res) => {
    const input = reminderInput(req.params.key, req.body);
    if (input.error) return res.status(400).json({ ok: false, error: input.error });
    await ensureTable();
    const n = await get("SELECT COUNT(*) AS n FROM contest_reminders WHERE username=? AND start_ms > ?", [me(req), Date.now()]);
    const has = await get("SELECT 1 AS x FROM contest_reminders WHERE username=? AND contest_key=?", [me(req), req.params.key]);
    if (!has && Number(n?.n) >= MAX_PER_MEMBER) return res.status(409).json({ ok: false, error: `You can have up to ${MAX_PER_MEMBER} reminders` });
    await run(
      `INSERT INTO contest_reminders(username, contest_key, name, platform, url, start_ms, sent_at, created_at)
       VALUES(?,?,?,?,?,?,NULL,?)
       ON CONFLICT(username, contest_key) DO UPDATE SET name=excluded.name, platform=excluded.platform, url=excluded.url, start_ms=excluded.start_ms, sent_at=NULL`,
      [me(req), req.params.key, input.name, input.platform, input.url, input.startTime, Date.now()],
    );
    res.json({ ok: true, key: req.params.key, on: true });
  }));

  router.delete("/api/contests/:key/reminder", auth, h(async (req, res) => {
    if (!KEY_RE.test(req.params.key)) return res.status(400).json({ ok: false, error: "That contest can't be found" });
    await ensureTable();
    await run("DELETE FROM contest_reminders WHERE username=? AND contest_key=?", [me(req), req.params.key]);
    res.json({ ok: true, key: req.params.key, on: false });
  }));

  return router;
}

/** Every minute in the app (not in tests): send the reminders that are due. */
function startReminderJob(send) {
  const tick = () => sendDue(send).catch((e) => console.warn("[contest reminders]", e.message));
  const id = setInterval(tick, 60_000);
  id.unref?.();
  return id;
}

module.exports = { createContestRemindersRouter, startReminderJob, sendDue, reminderInput, reminderPayload, contestKey, LEAD_MS };
