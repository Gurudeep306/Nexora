const express = require("express");
const crypto = require("crypto");
const { get, all, run } = require("../db");
const { requireAuthenticatedUser } = require("../middleware/auth");
const { loadGateBank, sortPaperQuestions } = require("./gate");
const { recordAttempts } = require("../gate/attempts");
const { gradeQuestion } = require("../gate/grade");
const { evaluatePaper, rankAmongMembers, membersMedianTimes } = require("../gate/paper-eval");
const { sharedCache } = require("../shared-cache");
const { parseAttemptState, gradedResponses, answerChanges } = require("../gate/attempt-state");

/*
 * Past-paper attempts kept on the server (docs/redesign/04-practice-gate.md
 * §3.5.9). Before this, a paper attempt lived only in the browser's
 * localStorage, so it could not resume on another device and "your best"
 * could not exist.
 *
 *   POST /api/gate/papers/:paperId/attempts      start (or resume the open one)
 *   GET  /api/gate/attempts/:attemptId           the attempt, its state, its result
 *   PUT  /api/gate/attempts/:attemptId/state     the console's mirror (≤ 64 KB)
 *   POST /api/gate/attempts/:attemptId/submit    grade once (Idempotency-Key)
 *   GET  /api/gate/me/papers                     best and last per paper, open attempts
 *   PUT  /api/gate/tests/:id/state               the same mirror for custom tests
 *
 * Rules: the end time is fixed when the attempt starts. A submit more than
 * GRACE_MS after it is graded from the last mirrored state, never from what
 * the late request carries. A second submit with the same key returns the
 * first result. Only the owner can read an attempt (others get 404). A rank
 * among members is given only with its count, and only once 30 members have
 * sat the paper.
 */

const PAPER_MINUTES = 180;
const GRACE_MS = 60 * 1000;
const ATTEMPT_ID_RE = /^pa_[0-9a-f]{16}$/;
const TEST_ID_RE = /^t_[0-9a-f]{16}$/;
const KEY_RE = /^[A-Za-z0-9_:.-]{8,100}$/;

const fail = (res, status, error, extra) => res.status(status).json({ ok: false, error, ...extra });
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((err) => {
    console.error(`[gate-papers] ${req.method} ${req.path}: ${err.message}`);
    if (!res.headersSent) fail(res, 500, "Something went wrong");
  });
const parseJson = (s, fallback) => {
  try {
    return s == null ? fallback : JSON.parse(s);
  } catch {
    return fallback;
  }
};

/* Small per-user fixed-window limiter (keyed by the session username). */
function userLimiter(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.sessionUser.username;
    const now = Date.now();
    let h = hits.get(key);
    if (!h || now - h.start >= windowMs) {
      h = { start: now, n: 0 };
      hits.set(key, h);
      if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
    }
    if (++h.n > max) return fail(res, 429, "Too many requests — please slow down.");
    next();
  };
}

function paperOf(paperId) {
  const b = loadGateBank();
  const paper = b.papers.find((p) => p.id === paperId);
  if (!paper) return null;
  const questions = sortPaperQuestions(b.questions.filter((x) => x.paper === paper.id));
  return { paper, questions, title: `GATE ${paper.exam} ${paper.year}${paper.set ? ` Set ${paper.set}` : ""}` };
}

/** Each member's best submitted score on a paper. */
async function memberBests(paperId) {
  const rows = await all(
    `SELECT MAX(score) AS s FROM gate_paper_attempts
     WHERE paper_id=? AND submitted_at IS NOT NULL AND score IS NOT NULL GROUP BY username`,
    [paperId],
  );
  return rows.map((r) => Number(r.s) || 0);
}

// Members' median time per question, per paper: hourly (it reads every
// member's latest attempt on the paper).
const timesCache = sharedCache({ name: "gate-paper-times", ttlMs: 60 * 60 * 1000, max: 100 });
function paperMedianTimes(paperId) {
  return timesCache.get(paperId, async () => {
    const rows = await all(
      `SELECT username, state FROM gate_paper_attempts
       WHERE paper_id=? AND submitted_at IS NOT NULL ORDER BY submitted_at DESC LIMIT 3000`,
      [paperId],
    );
    const seen = new Set();
    const maps = [];
    for (const r of rows) {
      if (seen.has(r.username)) continue;
      seen.add(r.username);
      maps.push(parseJson(r.state, null)?.timeSpent);
    }
    return membersMedianTimes(maps);
  });
}

async function attemptShape(row, { withRank = true } = {}) {
  const a = {
    id: row.id,
    paperId: row.paper_id,
    startedAt: Number(row.started_at),
    endsAt: Number(row.ends_at),
    now: Date.now(),
    state: parseJson(row.state, null),
    stateAt: row.state_at ? Number(row.state_at) : null,
  };
  if (row.submitted_at) {
    a.submittedAt = Number(row.submitted_at);
    a.result = parseJson(row.result, null);
    if (withRank && a.result) {
      const bests = await memberBests(row.paper_id);
      a.result.members = bests.length;
      a.result.rank = rankAmongMembers(Number(row.score) || 0, bests);
      // Only questions 30 members spent time on; {} until then.
      a.result.membersMedianSeconds = await paperMedianTimes(row.paper_id);
    }
  }
  return a;
}

function idempotencyKey(req) {
  const k = req.get("Idempotency-Key") ?? req.body?.key;
  if (k === undefined || k === null || k === "") return { key: null };
  if (typeof k !== "string" || !KEY_RE.test(k)) return { error: "Invalid Idempotency-Key" };
  return { key: k };
}

function createGatePapersRouter() {
  const router = express.Router();
  const auth = requireAuthenticatedUser;
  const startLimit = userLimiter(20, 60 * 1000);
  const mirrorLimit = userLimiter(60, 60 * 1000);
  const submitLimit = userLimiter(20, 60 * 1000);
  const user = (req) => req.sessionUser.username;

  async function ownAttempt(req) {
    const id = req.params.attemptId;
    if (!ATTEMPT_ID_RE.test(id)) return null;
    return get("SELECT * FROM gate_paper_attempts WHERE id=? AND username=?", [id, user(req)]);
  }

  /* Start a paper, or hand back the attempt already running on it. */
  router.post("/api/gate/papers/:paperId/attempts", auth, startLimit, wrap(async (req, res) => {
    const p = paperOf(req.params.paperId);
    if (!p) return fail(res, 404, "Paper not found");
    const u = user(req);
    const now = Date.now();
    const open = await get(
      `SELECT * FROM gate_paper_attempts WHERE username=? AND paper_id=? AND submitted_at IS NULL AND ends_at > ?
       ORDER BY started_at DESC LIMIT 1`,
      [u, p.paper.id, now],
    );
    if (open) return res.json({ ok: true, resumed: true, attempt: await attemptShape(open) });
    const id = `pa_${crypto.randomBytes(8).toString("hex")}`;
    const endsAt = now + PAPER_MINUTES * 60 * 1000;
    await run(
      "INSERT INTO gate_paper_attempts(id, username, paper_id, started_at, ends_at) VALUES(?,?,?,?,?)",
      [id, u, p.paper.id, now, endsAt],
    );
    res.status(201).json({
      ok: true,
      resumed: false,
      attempt: { id, paperId: p.paper.id, startedAt: now, endsAt, now, state: null, stateAt: null },
    });
  }));

  router.get("/api/gate/attempts/:attemptId", auth, wrap(async (req, res) => {
    const row = await ownAttempt(req);
    if (!row) return fail(res, 404, "Attempt not found");
    res.json({ ok: true, attempt: await attemptShape(row) });
  }));

  /* The console's mirror: refused once submitted or after the end time. */
  router.put("/api/gate/attempts/:attemptId/state", auth, mirrorLimit, wrap(async (req, res) => {
    const row = await ownAttempt(req);
    if (!row) return fail(res, 404, "Attempt not found");
    if (row.submitted_at) return fail(res, 409, "This attempt was already submitted");
    const now = Date.now();
    if (now > Number(row.ends_at) + GRACE_MS) return fail(res, 409, "Time is up for this attempt", { endsAt: Number(row.ends_at) });
    const p = paperOf(row.paper_id);
    if (!p) return fail(res, 404, "Paper not found");
    const { state, error } = parseAttemptState(req.body, p.questions.map((q) => q.id));
    if (error) return fail(res, 400, error);
    await run(
      "UPDATE gate_paper_attempts SET state=?, state_at=? WHERE id=? AND username=? AND submitted_at IS NULL",
      [JSON.stringify(state), now, row.id, row.username],
    );
    res.json({ ok: true, stateAt: now, endsAt: Number(row.ends_at), now });
  }));

  /* Grade once. A late submit is graded from the mirror. */
  router.post("/api/gate/attempts/:attemptId/submit", auth, submitLimit, wrap(async (req, res) => {
    const { key, error: keyError } = idempotencyKey(req);
    if (keyError) return fail(res, 400, keyError);
    const row = await ownAttempt(req);
    if (!row) return fail(res, 404, "Attempt not found");
    const repeat = async (r) => {
      if (key && r.submit_key === key) return res.json({ ok: true, repeated: true, attempt: await attemptShape(r) });
      return fail(res, 409, "This attempt was already submitted");
    };
    if (row.submitted_at) return repeat(row);
    const p = paperOf(row.paper_id);
    if (!p) return fail(res, 404, "Paper not found");

    const now = Date.now();
    const late = now > Number(row.ends_at) + GRACE_MS;
    let state = parseJson(row.state, null) || { responses: {}, statuses: {}, timeSpent: {}, current: 0, log: [] };
    const body = req.body || {};
    const carriesState = !late && (body.responses !== undefined || body.statuses !== undefined || body.timeSpent !== undefined);
    if (carriesState) {
      const { key: _k, ...rest } = body;
      const parsed = parseAttemptState({ ...rest, log: rest.log ?? state.log ?? [] }, p.questions.map((q) => q.id));
      if (parsed.error) return fail(res, 400, parsed.error);
      state = parsed.state;
    }

    const { summary, graded } = evaluatePaper(p.questions, gradedResponses(state), state.timeSpent);
    const byId = new Map(p.questions.map((q) => [q.id, q]));
    const changes = answerChanges(state.log, (qid, r) => {
      const q = byId.get(qid);
      return !!q && gradeQuestion(q, r).correct;
    });
    const result = {
      paperId: p.paper.id,
      paperTitle: p.title,
      ...summary,
      timeTakenMs: Math.min(now, Number(row.ends_at)) - Number(row.started_at),
      late,
      changes,
    };
    const upd = await run(
      `UPDATE gate_paper_attempts SET submitted_at=?, submit_key=?, score=?, result=?, state=?, state_at=?
       WHERE id=? AND username=? AND submitted_at IS NULL`,
      [now, key, summary.totalScore, JSON.stringify(result), JSON.stringify(state), now, row.id, row.username],
    );
    if (!upd.changes) {
      // Another request submitted it first.
      return repeat(await ownAttempt(req));
    }
    if (graded.length) {
      try {
        await recordAttempts(row.username, graded.map((x) => ({ ...x, mode: "cbt" })));
      } catch (err) {
        console.error(`[gate-papers] could not record attempts: ${err.message}`);
      }
    }
    const fresh = await ownAttempt(req);
    res.json({ ok: true, repeated: false, attempt: await attemptShape(fresh) });
  }));

  /* Best and last per paper, and attempts still open. */
  router.get("/api/gate/me/papers", auth, wrap(async (req, res) => {
    const rows = await all(
      `SELECT id, paper_id, started_at, ends_at, submitted_at, score FROM gate_paper_attempts
       WHERE username=? ORDER BY started_at DESC LIMIT 1000`,
      [user(req)],
    );
    const now = Date.now();
    const byPaper = new Map();
    const open = [];
    for (const r of rows) {
      if (!r.submitted_at) {
        open.push({
          attemptId: r.id,
          paperId: r.paper_id,
          startedAt: Number(r.started_at),
          endsAt: Number(r.ends_at),
          // Past its end time: submitting grades the last mirrored state.
          overdue: now > Number(r.ends_at),
        });
        continue;
      }
      const entry = { attemptId: r.id, score: Number(r.score) || 0, submittedAt: Number(r.submitted_at) };
      const p = byPaper.get(r.paper_id) || { paperId: r.paper_id, attempts: 0, best: null, last: null };
      p.attempts++;
      if (!p.last || entry.submittedAt > p.last.submittedAt) p.last = entry;
      if (!p.best || entry.score > p.best.score) p.best = entry;
      byPaper.set(r.paper_id, p);
    }
    res.json({ ok: true, now, papers: [...byPaper.values()], open });
  }));

  /* Custom tests keep the same mirror (they are graded by /tests/:id/submit). */
  router.put("/api/gate/tests/:id/state", auth, mirrorLimit, wrap(async (req, res) => {
    const id = req.params.id;
    if (!TEST_ID_RE.test(id)) return fail(res, 404, "Test not found");
    const row = await get("SELECT id, question_ids, submitted_at FROM gate_tests WHERE id=? AND username=?", [id, user(req)]);
    if (!row) return fail(res, 404, "Test not found");
    if (row.submitted_at) return fail(res, 409, "This test was already submitted");
    const { state, error } = parseAttemptState(req.body, parseJson(row.question_ids, []));
    if (error) return fail(res, 400, error);
    const now = Date.now();
    await run("UPDATE gate_tests SET state=?, state_at=? WHERE id=? AND username=? AND submitted_at IS NULL", [
      JSON.stringify(state),
      now,
      id,
      user(req),
    ]);
    res.json({ ok: true, stateAt: now });
  }));

  return router;
}

module.exports = { createGatePapersRouter, PAPER_MINUTES, GRACE_MS };
