// The redesigned "You" pages' data (docs/redesign/04-practice-gate.md §4):
//   GET /api/milestones                    your milestones: next 5, earned, all,
//                                          hidden count, "% of members"
//   GET /api/analytics/summary?period=     4w | year | all: a sentence, four
//                                          numbers, by topic, by band, weekly
// Both are your own data only (signed in). The old pages keep reading
// /api/stats and /api/performance, which are unchanged.
const express = require("express");
const { me } = require("../context");
const { errMessage } = require("../http-error");
const milestones = require("../milestones");
const { summarize, activeInLast } = require("../analytics/summary");

function createYouRouter({ all, get, requireAuthenticatedUser }) {
  const router = express.Router();
  const h = (fn) => (req, res) =>
    Promise.resolve(fn(req, res)).catch((e) => res.status(500).json({ ok: false, error: errMessage(e) }));

  router.get(
    "/api/milestones",
    requireAuthenticatedUser,
    h(async (_req, res) => {
      const u = me();
      const [rows, shares] = await Promise.all([milestones.milestoneRows({ all }, u), milestones.sharesToday({ all, get })]);
      res.json({ ok: true, ...milestones.buildMilestones(rows, shares, { own: true }) });
    }),
  );

  router.get(
    "/api/analytics/summary",
    requireAuthenticatedUser,
    h(async (req, res) => {
      const u = me();
      const period = String(req.query.period || "4w");
      const [solves, submissions, days, any] = await Promise.all([
        all(
          `SELECT pr.solved_at AS solvedAt, pr.attempts, p.tags, p.rating
           FROM progress pr JOIN problems p ON p.id = pr.problem_rowid
           WHERE pr.username = ? AND pr.status = 'solved'`,
          [u],
        ),
        // A year and a bit covers 4w, year and the previous period; "all" reads everything (capped).
        all(
          `SELECT s.submitted_at AS at, s.verdict, s.language, p.tags
           FROM submissions s JOIN problems p ON p.id = s.problem_rowid
           WHERE s.username = ? ${period === "all" ? "" : "AND s.submitted_at >= date('now', '-800 days')"}
           ORDER BY s.submitted_at DESC LIMIT 50000`,
          [u],
        ),
        all(
          `SELECT date FROM daily_activity
           WHERE username = ? AND (COALESCE(problems_solved, 0) > 0 OR COALESCE(problems_attempted, 0) > 0)`,
          [u],
        ),
        get("SELECT 1 AS x FROM submissions WHERE username = ? LIMIT 1", [u]),
      ]);
      const activeDays = days.map((d) => d.date);
      res.json({
        ok: true,
        ...summarize({ solves, submissions, activeDays, anyJudged: !!any }, { period }),
        lastWeek: activeInLast(activeDays, 7),
      });
    }),
  );

  return router;
}

module.exports = { createYouRouter };
