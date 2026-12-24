// Lesson health (docs/languages/PLAN.md §10): for staff, where students of the
// languages course answer wrong, need many tries or stop. Counts only: no
// names leave this file, and nothing is said about a page, or about one thing
// on it, before MIN_PEOPLE students have used it. Staff's own answers are left
// out, since they open lessons to check them. Rows come from src/learn/keep.js.
"use strict";

const express = require("express");
const { requirePerm } = require("../authz/permissions");
const { errMessage } = require("../http-error");
const { sharedCache } = require("../shared-cache");
const { createTable } = require("./keep");

const MIN_PEOPLE = 10;
/** Someone who has not come back to an unfinished page for this long has stopped there. */
const STOPPED_MS = 3 * 86400000;
const DAYS = [30, 90, 365];

/** The answers that count: a learner's, first given in the time asked about. */
const COUNTED = `counted AS (
  SELECT * FROM learn_answers
   WHERE first_at >= ? AND username <> ?
     AND username NOT IN (SELECT username FROM users WHERE role IN ('moderator','admin','owner'))
)`;
const n = (v) => Number(v) || 0;

function createHealthStore({ all }, owner = process.env.OWNER_USERNAME || "") {
  const since = (days, now) => [now - days * 86400000, owner];

  /** Every page and language with enough people. */
  async function pages(days, now = Date.now()) {
    const rows = await all(
      `WITH ${COUNTED},
       visits AS (
         SELECT lang, topic, page, username,
                MAX(CASE WHEN kind = 'page' THEN solved ELSE 0 END) AS finished,
                MAX(last_at) AS last_at
           FROM counted GROUP BY lang, topic, page, username
       ),
       people AS (
         SELECT lang, topic, page, COUNT(*) AS people, SUM(finished) AS finished,
                SUM(finished = 0 AND last_at < ?) AS stopped
           FROM visits GROUP BY lang, topic, page HAVING COUNT(*) >= ${MIN_PEOPLE}
       ),
       answers AS (
         SELECT lang, topic, page,
                SUM(kind IN ('ask','lab','break','move','q')) AS asked,
                SUM(kind IN ('ask','lab','break','move','q') AND first_ok = 0) AS wrong,
                SUM(kind IN ('arrange','make')) AS tasks,
                SUM(CASE WHEN kind IN ('arrange','make') THEN tries ELSE 0 END) AS tries
           FROM counted GROUP BY lang, topic, page
       )
       SELECT p.*, a.asked, a.wrong, a.tasks, a.tries FROM people p JOIN answers a USING (lang, topic, page)
       ORDER BY topic, page, lang`,
      [...since(days, now), now - STOPPED_MS],
    );
    return rows.map((r) => ({ topic: r.topic, page: r.page, lang: r.lang, people: n(r.people), finished: n(r.finished), stopped: n(r.stopped), asked: n(r.asked), wrong: n(r.wrong), tasks: n(r.tasks), tries: n(r.tries) }));
  }

  /** One page in one language: each thing on it, the wrong answers people take, and what they did last before stopping. Null below MIN_PEOPLE. */
  async function page({ topic, page: id, lang }, days, now = Date.now()) {
    const at = [...since(days, now), topic, id, lang];
    const here = `${COUNTED}, here AS (SELECT * FROM counted WHERE topic = ? AND page = ? AND lang = ?)`;
    const [total, items, picks, stops] = await Promise.all([
      all(`WITH ${here} SELECT COUNT(DISTINCT username) AS people FROM here`, at),
      all(
        `WITH ${here} SELECT kind, item, COUNT(*) AS people, SUM(first_ok = 0) AS wrong, SUM(tries) AS tries, SUM(solved) AS solved
           FROM here WHERE kind <> 'page' GROUP BY kind, item`,
        at,
      ),
      all(`WITH ${here} SELECT kind, item, pick, COUNT(*) AS people FROM here WHERE pick IS NOT NULL GROUP BY kind, item, pick ORDER BY people DESC`, at),
      all(
        `WITH ${here},
         away AS (
           SELECT username FROM here GROUP BY username
           HAVING MAX(CASE WHEN kind = 'page' THEN solved ELSE 0 END) = 0 AND MAX(last_at) < ?
         ),
         latest AS (
           SELECT kind, item, ROW_NUMBER() OVER (PARTITION BY username ORDER BY kind = 'page', last_at DESC) AS place
             FROM here WHERE username IN (SELECT username FROM away)
         )
         SELECT kind, item, COUNT(*) AS people FROM latest WHERE place = 1 GROUP BY kind, item ORDER BY people DESC`,
        [...at, now - STOPPED_MS],
      ),
    ]);
    const people = n(total[0]?.people);
    if (people < MIN_PEOPLE) return null;
    return {
      people,
      items: items.map((r) => {
        const base = { kind: r.kind, item: r.item };
        // Too few answers to say anything about it.
        if (n(r.people) < MIN_PEOPLE) return { ...base, few: true };
        const own = picks.filter((p) => p.kind === r.kind && p.item === r.item);
        return { ...base, people: n(r.people), wrong: n(r.wrong), tries: n(r.tries), solved: n(r.solved), picks: own.slice(0, 5).map((p) => ({ pick: p.pick, people: n(p.people) })) };
      }),
      // `page` here: they answered nothing at all.
      stops: stops.map((s) => ({ kind: s.kind, item: s.item, people: n(s.people) })),
    };
  }

  return { pages, page };
}

function createHealthRouter(db) {
  const router = express.Router();
  const store = createHealthStore(db);
  const ready = createTable(db.run).catch((e) => console.error("[health] table:", e.message));
  // Whole-table counts: worked out at most every ten minutes.
  const cache = sharedCache({ name: "lesson-health", ttlMs: 10 * 60 * 1000 });
  const daysOf = (v) => (DAYS.includes(Number(v)) ? Number(v) : 90);
  const staff = (fn) => [
    requirePerm("analytics.view"),
    async (req, res) => {
      try {
        await ready;
        await fn(req, res);
      } catch (e) {
        res.status(500).json({ ok: false, error: errMessage(e) });
      }
    },
  ];

  router.get("/api/admin/lesson-health", ...staff(async (req, res) => {
    const days = daysOf(req.query.days);
    res.json({ ok: true, days, least: MIN_PEOPLE, pages: await cache.get(`all:${days}`, () => store.pages(days)) });
  }));
  router.get("/api/admin/lesson-health/page", ...staff(async (req, res) => {
    const days = daysOf(req.query.days);
    const text = (v) => (typeof v === "string" ? v.slice(0, 80) : "");
    const at = { topic: text(req.query.topic), page: text(req.query.page), lang: text(req.query.lang) };
    const found = await cache.get(`one:${days}:${at.topic}/${at.page}/${at.lang}`, () => store.page(at, days));
    if (!found) return res.status(404).json({ ok: false, error: `Fewer than ${MIN_PEOPLE} people have used this page` });
    res.json({ ok: true, days, ...found });
  }));
  return router;
}

module.exports = { MIN_PEOPLE, STOPPED_MS, createHealthStore, createHealthRouter };
