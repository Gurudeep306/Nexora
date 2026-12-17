/* ========== Guru's hint strip: the ladder, per question, per day ==========
   The "Stuck?" strip under a question (docs/redesign/05-social-live-ai.md §31)
   asks for the next rung with no text: POST /api/voice/guru { mode: 'hint',
   target: { kind, id } }. The rungs given today are kept here, so the strip
   comes back after a reload (GET /api/voice/guru/ladder), and each new rung
   stands one step above the last (src/voice/guru.js holds the ladder rules:
   never the solution while unsolved).

   Table voice_hint_rungs (core store): one row per member, item, day and rung.
   A day is India's calendar day (Asia/Kolkata), the day the students live in.
   Only real hints are kept: rule replies (a test running, off-topic) and
   "no AI reachable" replies are not a rung. */

const KINDS = new Set(["gate", "problem", "learn"]);
const GATE_ID = /^[a-z0-9][a-z0-9_-]{2,59}$/i;
const LEARN_ID = /^[a-z0-9][a-z0-9-]{1,79}$/;
const IST_MS = 330 * 60 * 1000;

/** India's calendar day for a time ("2026-12-17"). */
function istDay(ms = Date.now()) {
  return new Date(ms + IST_MS).toISOString().slice(0, 10);
}

/**
 * The thing a hint is about, checked: a GATE question, a judge problem (its
 * number) or a course problem (its slug). Returns { kind, id, item, page }
 * or null. `item` keys the ladder; `page` is what Guru reads.
 */
function cleanTarget(target, { gateExists = () => true, learnExists = () => true } = {}) {
  if (!target || typeof target !== "object" || Array.isArray(target)) return null;
  const kind = String(target.kind || "");
  const id = String(target.id ?? "").trim();
  if (!KINDS.has(kind) || !id) return null;
  if (kind === "gate") {
    if (!GATE_ID.test(id) || !gateExists(id)) return null;
    return { kind, id, item: `gate:${id}`, page: { gateQuestionId: id, path: `/gate/practice` } };
  }
  if (kind === "problem") {
    if (!/^\d{1,9}$/.test(id)) return null;
    return { kind, id, item: id, page: { problemId: id, path: `/solve/${id}` } };
  }
  if (!LEARN_ID.test(id) || !learnExists(id)) return null;
  return { kind, id, item: id, page: { problemId: id, path: `/solve/learn/${id}` } };
}

let ready = null;
function ensureTables(db) {
  if (!ready) {
    ready = (async () => {
      await db.run(`CREATE TABLE IF NOT EXISTS voice_hint_rungs (
        username TEXT NOT NULL,
        item TEXT NOT NULL,
        day TEXT NOT NULL,
        step INTEGER NOT NULL,
        title TEXT NOT NULL,
        say TEXT NOT NULL,
        source TEXT NOT NULL,
        cites TEXT NOT NULL DEFAULT '[]',
        at INTEGER NOT NULL,
        PRIMARY KEY (username, item, day, step)
      )`);
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

/** Today's rungs for one member and item, lowest first. */
async function rungsToday(db, username, item, now = Date.now()) {
  await ensureTables(db);
  const rows = await db.all("SELECT step, title, say, source, cites, at FROM voice_hint_rungs WHERE username=? AND item=? AND day=? ORDER BY step", [username, item, istDay(now)]);
  return rows.map((r) => ({ step: Number(r.step), title: r.title, say: r.say, source: r.source, cites: safeJson(r.cites), at: Number(r.at) }));
}

function safeJson(s) {
  try {
    const v = JSON.parse(s || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Keeps one rung (a later hint on the same rung replaces it). */
async function saveRung(db, username, item, rung, now = Date.now()) {
  await ensureTables(db);
  await db.run(
    `INSERT INTO voice_hint_rungs(username, item, day, step, title, say, source, cites, at) VALUES(?,?,?,?,?,?,?,?,?)
     ON CONFLICT(username, item, day, step) DO UPDATE SET title=excluded.title, say=excluded.say, source=excluded.source, cites=excluded.cites, at=excluded.at`,
    [username, item, istDay(now), rung.step, rung.title, String(rung.say || "").slice(0, 2000), rung.source, JSON.stringify(rung.cites || []), now],
  );
}

/** Is this reply a rung on the ladder? (A rule reply or "no AI reachable" is not.) */
const isRung = (out) => out && out.step > 0 && out.source !== "rule" && out.source !== "none";

module.exports = { istDay, cleanTarget, ensureTables, rungsToday, saveRung, isRung, KINDS };
