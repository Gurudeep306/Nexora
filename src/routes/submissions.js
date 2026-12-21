// Submissions: every judged run, filtered and paged on the server
// (docs/redesign/04-practice-gate.md §2.4).
//
//   GET /api/submissions?verdict=&lang=&source=&from=&to=&q=&offset=&limit=
//       → { items, total, summary: { count, acceptedShare, topLanguage, verdicts, last14 }, facets }
//   GET /api/submissions/export.csv        your runs as CSV (formulas defused)
//   GET /api/submissions/:id               one run; another member's code only
//                                          once you have solved that problem
//   PUT /api/submissions/:id/note { note } your private note on your own run
//
// Submissions and problems both live in the core store (docs/ops/DATA_SPLIT.md).
const express = require("express");
const { all, get, run } = require("../db");
const { IST_SQL, dayOf, addDays, dayStart } = require("../day");

const MAX_LIMIT = 100;
const NOTE_MAX = 4000;
const VERDICT_RE = /^[A-Z]{2,4}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** WHERE clause and its arguments for one member's runs and the query's filters. */
function buildFilter(username, q = {}) {
  const where = ["s.username = ?"];
  const args = [username];
  const list = (v) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 12);
  const verdicts = list(q.verdict).filter((v) => VERDICT_RE.test(v));
  if (verdicts.length) {
    where.push(`s.verdict IN (${verdicts.map(() => "?").join(",")})`);
    args.push(...verdicts);
  }
  const langs = list(q.lang).filter((v) => /^[a-z0-9+#._-]{1,24}$/i.test(v));
  if (langs.length) {
    where.push(`s.language IN (${langs.map(() => "?").join(",")})`);
    args.push(...langs);
  }
  const sources = list(q.source).filter((v) => /^[a-z0-9 ._-]{1,32}$/i.test(v));
  if (sources.length) {
    where.push(`LOWER(p.platform) IN (${sources.map(() => "?").join(",")})`);
    args.push(...sources.map((s) => s.toLowerCase()));
  }
  if (DAY_RE.test(String(q.from || ""))) {
    where.push("s.submitted_at >= ?");
    args.push(new Date(dayStart(q.from)).toISOString());
  }
  if (DAY_RE.test(String(q.to || ""))) {
    where.push("s.submitted_at < ?");
    args.push(new Date(dayStart(addDays(q.to, 1))).toISOString());
  }
  const text = String(q.q || "").trim().slice(0, 80);
  if (text) {
    where.push("(p.title LIKE ? ESCAPE '\\' OR p.problem_id LIKE ? ESCAPE '\\')");
    const like = `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    args.push(like, like);
  }
  return { where: where.join(" AND "), args };
}

/** The stored test results → passed, total and the first failing test (1-based). */
function testFacts(json) {
  try {
    const t = JSON.parse(json || "[]");
    if (!Array.isArray(t) || !t.length) return { passed: null, total: null, failedTest: null };
    const i = t.findIndex((x) => !x || !x.passed);
    return { passed: t.filter((x) => x && x.passed).length, total: t.length, failedTest: i < 0 ? null : i + 1 };
  } catch {
    return { passed: null, total: null, failedTest: null };
  }
}

/** Tests as the detail shows them: hidden cases keep only whether they passed. */
function publicTests(json) {
  try {
    const t = JSON.parse(json || "[]");
    if (!Array.isArray(t)) return [];
    return t.slice(0, 200).map((x, i) => {
      const r = x || {};
      const hidden = !!r.hidden;
      return {
        n: i + 1,
        passed: !!r.passed,
        timeMs: Number(r.timeMs) || 0,
        hidden,
        input: hidden ? "" : String(r.input ?? "").slice(0, 4000),
        expected: hidden ? "" : String(r.expected ?? "").slice(0, 4000),
        actual: hidden ? "" : String(r.actual ?? "").slice(0, 4000),
        stderr: hidden ? "" : String(r.stderr ?? "").slice(0, 2000),
      };
    });
  } catch {
    return [];
  }
}

const row = (r) => ({
  id: r.id,
  problemId: r.problem_rowid,
  title: r.title || "A problem no longer listed",
  platform: r.platform || null,
  code: r.problem_id || null,
  verdict: r.verdict,
  language: r.language,
  timeMs: r.exec_time_ms || 0,
  memoryKb: r.memory_kb || 0,
  at: r.submitted_at,
  ...testFacts(r.test_results),
});

/** One CSV cell: quoted, inner quotes doubled, spreadsheet formulas defused. */
function csvCell(v) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

let notesReady = null;
const ensureNotes = () =>
  (notesReady ??= run(
    `CREATE TABLE IF NOT EXISTS submission_notes (
       username TEXT NOT NULL,
       submission_id INTEGER NOT NULL,
       note TEXT NOT NULL DEFAULT '',
       updated_at INTEGER NOT NULL,
       PRIMARY KEY (username, submission_id)
     )`,
  ).catch((e) => {
    notesReady = null;
    throw e;
  }));

function createSubmissionsRouter() {
  const router = express.Router();
  const me = (req) => req.session?.user?.username || null;
  const auth = (req, res, next) => (me(req) ? next() : res.status(401).json({ ok: false, error: "Please sign in first" }));
  const FROM = "FROM submissions s LEFT JOIN problems p ON p.id = s.problem_rowid";

  router.get("/api/submissions", auth, async (req, res) => {
    try {
      const u = me(req);
      const { where, args } = buildFilter(u, req.query);
      const limit = Math.min(MAX_LIMIT, Math.max(1, Number(req.query.limit) || 50));
      const offset = Math.max(0, Number(req.query.offset) || 0);
      const [items, count, langs, facetLangs, facetSources, verdicts, days] = await Promise.all([
        all(
          `SELECT s.id, s.problem_rowid, s.verdict, s.language, s.exec_time_ms, s.memory_kb, s.submitted_at, s.test_results,
                  p.title, p.platform, p.problem_id
             ${FROM} WHERE ${where} ORDER BY s.submitted_at DESC, s.id DESC LIMIT ? OFFSET ?`,
          [...args, limit, offset],
        ),
        get(`SELECT COUNT(*) AS n, SUM(s.verdict = 'AC') AS ac ${FROM} WHERE ${where}`, args),
        all(`SELECT s.language, COUNT(*) AS n ${FROM} WHERE ${where} GROUP BY s.language ORDER BY n DESC LIMIT 1`, args),
        all("SELECT language, COUNT(*) AS n FROM submissions WHERE username = ? GROUP BY language ORDER BY n DESC LIMIT 30", [u]),
        all(
          "SELECT p.platform, COUNT(*) AS n FROM submissions s JOIN problems p ON p.id = s.problem_rowid WHERE s.username = ? AND p.platform IS NOT NULL GROUP BY p.platform ORDER BY n DESC LIMIT 20",
          [u],
        ),
        // At a glance (lane P-B): verdicts of the runs shown, and every run of the last 14 days.
        all(`SELECT s.verdict, COUNT(*) AS n ${FROM} WHERE ${where} GROUP BY s.verdict ORDER BY n DESC`, args),
        all(`SELECT date(submitted_at, ${IST_SQL}) AS d, COUNT(*) AS n FROM submissions WHERE username = ? AND submitted_at >= ? GROUP BY d`, [
          u,
          addDays(dayOf(), -14), // a day early: the times are UTC; only the last 14 days in India are read below
        ]),
      ]);
      const total = count?.n || 0;
      const byDay = new Map(days.map((r) => [r.d, r.n]));
      const today = dayOf();
      const last14 = Array.from({ length: 14 }, (_, i) => {
        const d = addDays(today, i - 13);
        return { day: d, runs: byDay.get(d) || 0 };
      });
      res.json({
        ok: true,
        items: items.map(row),
        total,
        summary: {
          count: total,
          acceptedShare: total ? (count.ac || 0) / total : 0,
          topLanguage: langs[0]?.language || null,
          verdicts: verdicts.map((r) => ({ verdict: r.verdict, count: r.n })),
          last14,
        },
        facets: { languages: facetLangs.map((r) => ({ value: r.language, count: r.n })), sources: facetSources.map((r) => ({ value: r.platform, count: r.n })) },
      });
    } catch (e) {
      console.error("[submissions]", e);
      res.status(500).json({ ok: false, error: "Could not load your submissions" });
    }
  });

  router.get("/api/submissions/export.csv", auth, async (req, res) => {
    try {
      const { where, args } = buildFilter(me(req), req.query);
      const rows = await all(
        `SELECT s.id, s.submitted_at, p.title, p.platform, p.problem_id, s.language, s.verdict, s.exec_time_ms, s.memory_kb, s.test_results
           ${FROM} WHERE ${where} ORDER BY s.submitted_at DESC LIMIT 20000`,
        args,
      );
      const head = ["id", "submitted_at", "problem", "source", "problem_code", "language", "verdict", "failed_test", "time_ms", "memory_kb"];
      const lines = [head.join(",")];
      for (const r of rows) {
        const f = testFacts(r.test_results);
        lines.push([r.id, r.submitted_at, r.title, r.platform, r.problem_id, r.language, r.verdict, f.failedTest, r.exec_time_ms, r.memory_kb].map(csvCell).join(","));
      }
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="nexoraguru-submissions.csv"');
      res.send(`${lines.join("\n")}\n`);
    } catch (e) {
      console.error("[submissions export]", e);
      res.status(500).json({ ok: false, error: "Could not export your submissions" });
    }
  });

  router.get("/api/submissions/:id", auth, async (req, res) => {
    try {
      const u = me(req);
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ ok: false, error: "Not a submission id" });
      const s = await get(
        `SELECT s.*, p.title, p.platform, p.problem_id ${FROM} WHERE s.id = ?`,
        [id],
      );
      if (!s) return res.status(404).json({ ok: false, error: "That submission doesn't exist" });
      const mine = s.username === u;
      // Another member's code: only once you have solved the problem yourself.
      const solved = mine || !!(await get("SELECT 1 AS y FROM progress WHERE username = ? AND problem_rowid = ? AND status = 'solved'", [u, s.problem_rowid]));
      const base = { ...row(s), author: s.username, mine };
      if (!solved) return res.json({ ok: true, submission: { ...base, code: null, tests: [], codeHidden: true } });

      let attempts = [];
      let note = "";
      let fastest = null;
      if (mine) {
        await ensureNotes();
        const [list, n] = await Promise.all([
          all("SELECT id, verdict, language, exec_time_ms, submitted_at FROM submissions WHERE username = ? AND problem_rowid = ? ORDER BY submitted_at ASC, id ASC LIMIT 200", [u, s.problem_rowid]),
          get("SELECT note FROM submission_notes WHERE username = ? AND submission_id = ?", [u, id]),
        ]);
        attempts = list.map((a) => ({ id: a.id, verdict: a.verdict, language: a.language, timeMs: a.exec_time_ms || 0, at: a.submitted_at }));
        note = n?.note || "";
        const ac = attempts.filter((a) => a.verdict === "AC");
        if (s.verdict === "AC" && ac.length > 1 && ac.every((a) => a.timeMs >= (s.exec_time_ms || 0))) fastest = ac.length;
      }
      const idx = attempts.findIndex((a) => a.id === id);
      const previousId = idx > 0 ? attempts[idx - 1].id : null;
      res.json({
        ok: true,
        submission: { ...base, code: s.code, tests: publicTests(s.test_results), codeHidden: false, attempts, previousId, note, fastestOf: fastest },
      });
    } catch (e) {
      console.error("[submission]", e);
      res.status(500).json({ ok: false, error: "Could not load that submission" });
    }
  });

  router.put("/api/submissions/:id/note", auth, async (req, res) => {
    try {
      const u = me(req);
      const id = Number(req.params.id);
      const note = String(req.body?.note ?? "");
      if (note.length > NOTE_MAX) return res.status(400).json({ ok: false, error: `A note can be at most ${NOTE_MAX} characters` });
      const s = await get("SELECT username FROM submissions WHERE id = ?", [id]);
      if (!s || s.username !== u) return res.status(404).json({ ok: false, error: "That isn't one of your submissions" });
      await ensureNotes();
      if (note.trim()) {
        await run(
          "INSERT INTO submission_notes(username, submission_id, note, updated_at) VALUES(?,?,?,?) ON CONFLICT(username, submission_id) DO UPDATE SET note = excluded.note, updated_at = excluded.updated_at",
          [u, id, note, Date.now()],
        );
      } else {
        await run("DELETE FROM submission_notes WHERE username = ? AND submission_id = ?", [u, id]);
      }
      res.json({ ok: true, note });
    } catch (e) {
      console.error("[submission note]", e);
      res.status(500).json({ ok: false, error: "Could not save the note" });
    }
  });

  return router;
}

module.exports = { createSubmissionsRouter, buildFilter, testFacts, publicTests, csvCell };
