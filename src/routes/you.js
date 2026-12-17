// The redesigned "You" pages' data (docs/redesign/04-practice-gate.md §4):
//   GET /api/milestones                    your milestones: next 5, earned, all,
//                                          hidden count, "% of members"
//   GET /api/analytics/summary?period=     4w | year | all: a sentence, four
//                                          numbers, by topic, by band, weekly
// Both are your own data only (signed in). The old pages keep reading
// /api/stats and /api/performance, which are unchanged.
const express = require("express");
const { me } = require("../context");
const { sharedCache } = require("../shared-cache");
const { errMessage } = require("../http-error");
const milestones = require("../milestones");
const { summarize, activeInLast } = require("../analytics/summary");

// "% of members" is the same for everyone and changes slowly: once a day.
const sharesCache = sharedCache({ name: "milestone-shares", ttlMs: 24 * 60 * 60 * 1000, max: 4 });

function createYouRouter({ all, get, requireAuthenticatedUser }) {
  const router = express.Router();
  const h = (fn) => (req, res) =>
    Promise.resolve(fn(req, res)).catch((e) => res.status(500).json({ ok: false, error: errMessage(e) }));

  const sharesToday = () => sharesCache.get(new Date().toISOString().slice(0, 10), () => milestones.computeShares({ all, get }));

  router.get(
    "/api/milestones",
    requireAuthenticatedUser,
    h(async (_req, res) => {
      const u = me();
      const [rows, shares] = await Promise.all([
        all(
          `SELECT a.id, a.title, a.title_plain, a.description, a.category, a.target, a.hidden,
             COALESCE(ua.progress, 0) AS progress, ua.unlocked_at
           FROM achievements a LEFT JOIN user_achievements ua ON ua.achievement_id = a.id AND ua.username = ?
           ORDER BY a.category, a.target, a.id`,
          [u],
        ),
        sharesToday(),
      ]);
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
          `SELECT s.submitted_at AS at, s.verdict, p.tags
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
