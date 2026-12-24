// "Keep it" (docs/languages/PLAN.md §10): what a student of the languages
// course answered, and what to bring back to them and when. Research and the
// numbers' sources: docs/redesign/polish/research/languages-keep.md.
//
// learn_answers holds one row per learner, language and thing to answer. It is
// written while they learn (the first answer, the tries, the wrong option they
// took) and moved on by its own dates. src/learn/health.js reads the same rows
// as counts for staff. An answer given in Keep it only moves the dates: it
// says nothing about how a lesson works the first time.
"use strict";

const express = require("express");
const { me } = require("../context");
const { errMessage } = require("../http-error");
const { dayOf, addDays } = require("../day");

/** Days until something comes back: after a miss 1, then 3, 10 and 30 as it goes right. Right once more, and it is kept. */
const STEPS = [1, 3, 10, 30];
/** Right the first time: it comes back once, after the longest gap. */
const KNOWN = STEPS.length - 1;
const A_DAY = 5;
const PER_STOP = 2;
const MAX_ROWS = 20000;

/** What can be answered. `ask` is the animation's question; `page` is the page itself: opened, then read to its end. */
const KINDS = ["page", "ask", "lab", "break", "arrange", "make", "move", "q"];
/** The ones short enough to come back, and the same every time (an `ask` follows the reader's input; a `make` takes minutes). */
const COMES_BACK = ["q", "lab", "break", "arrange"];

const LANG = /^[a-z]{1,12}$/;
const TOPIC = /^pl-[a-z0-9-]{1,60}$/;
const NAME = /^[a-z0-9][a-z0-9_.-]{0,79}$/i;
/** A wrong option: its number, a tapped line, a known mistake's id. Never text a student typed. */
const PICK = /^[a-z0-9-]{1,40}$/;

/**
 * Where an answer moves something. Only the first answer on or after its day
 * counts as remembering it; trying again until it is right does not. A miss
 * always starts it over.
 * @param {{step:number,due:string|null}|null} was
 */
function moved(was, ok, day) {
  if (!ok) return { step: 0, due: addDays(day, STEPS[0]) };
  if (!was) return { step: KNOWN, due: addDays(day, STEPS[KNOWN]) };
  if (!was.due || day < was.due) return { step: was.step, due: was.due };
  const step = was.step + 1;
  return step < STEPS.length ? { step, due: addDays(day, STEPS[step]) } : { step, due: null };
}

/** Today's few: what was missed before what was only a while ago, longest waiting first, from more than one stop where there is a choice. */
function choose(rows, n) {
  const sorted = [...rows].sort((a, b) => Number(b.missed) - Number(a.missed) || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0) || a.last_at - b.last_at);
  const perStop = new Map();
  const first = [];
  const rest = [];
  for (const r of sorted) {
    const k = perStop.get(r.topic) ?? 0;
    if (k < PER_STOP) first.push(r);
    else rest.push(r);
    perStop.set(r.topic, k + 1);
  }
  return [...first, ...rest].slice(0, Math.max(0, n));
}

/** The answer a request carries, or null when it is not one. */
function readAnswer(b) {
  if (!b || typeof b !== "object") return null;
  const { lang, topic, page, item, kind, ok, pick = null, keep } = b;
  const text = (v, re) => typeof v === "string" && re.test(v);
  if (!text(lang, LANG) || !text(topic, TOPIC) || !text(page, NAME) || !text(item, NAME)) return null;
  if (!KINDS.includes(kind) || typeof ok !== "boolean") return null;
  if (pick !== null && !text(pick, PICK)) return null;
  if (keep && !COMES_BACK.includes(kind)) return null;
  return { lang, topic, page, item, kind, ok, pick: ok ? null : pick, keep: keep === true };
}

function createTable(run) {
  return run(`CREATE TABLE IF NOT EXISTS learn_answers (
    username TEXT NOT NULL,
    lang TEXT NOT NULL,
    topic TEXT NOT NULL,
    kind TEXT NOT NULL,
    item TEXT NOT NULL,
    page TEXT NOT NULL,
    first_ok INTEGER NOT NULL,
    pick TEXT,
    tries INTEGER NOT NULL DEFAULT 1,
    solved INTEGER NOT NULL DEFAULT 0,
    missed INTEGER NOT NULL DEFAULT 0,
    step INTEGER NOT NULL DEFAULT 0,
    due TEXT,
    keep_day TEXT,
    first_at INTEGER NOT NULL,
    last_at INTEGER NOT NULL,
    PRIMARY KEY (username, lang, topic, kind, item)
  )`);
}

function createKeepStore({ get, all, run }) {
  /** Saves one answer. Returns when it comes back (null: never). */
  async function record(user, a, now = Date.now()) {
    const day = dayOf(now);
    const key = [user, a.lang, a.topic, a.kind, a.item];
    const was = await get("SELECT solved, missed, step, due FROM learn_answers WHERE username=? AND lang=? AND topic=? AND kind=? AND item=?", key);
    const next = COMES_BACK.includes(a.kind) ? moved(was ?? null, a.ok, day) : { step: 0, due: null };
    const missed = a.ok && next.due === null ? 0 : was?.missed || !a.ok ? 1 : 0;
    if (!was) {
      await run(
        `INSERT OR IGNORE INTO learn_answers(username, lang, topic, kind, item, page, first_ok, pick, tries, solved, missed, step, due, keep_day, first_at, last_at)
         SELECT ?,?,?,?,?,?,?,?,1,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM learn_answers WHERE username=?) < ${MAX_ROWS}`,
        [...key, a.page, a.ok ? 1 : 0, a.pick, a.ok ? 1 : 0, missed, next.step, next.due, a.keep ? day : null, now, now, user],
      );
    } else if (a.keep) {
      await run("UPDATE learn_answers SET missed=?, step=?, due=?, keep_day=?, last_at=? WHERE username=? AND lang=? AND topic=? AND kind=? AND item=?", [missed, next.step, next.due, day, now, ...key]);
    } else {
      // Tries are counted up to the first right answer; the first named mistake is kept.
      await run(
        `UPDATE learn_answers SET page=?, tries = tries + (solved = 0), solved = MAX(solved, ?), pick = COALESCE(pick, ?), missed=?, step=?, due=?, last_at=?
          WHERE username=? AND lang=? AND topic=? AND kind=? AND item=?`,
        [a.page, a.ok ? 1 : 0, was.solved ? null : a.pick, missed, next.step, next.due, now, ...key],
      );
    }
    return next.due;
  }

  /** What to bring back today, at most five a day. */
  async function due(user, lang, now = Date.now()) {
    const day = dayOf(now);
    const kept = Number((await get("SELECT COUNT(*) AS n FROM learn_answers WHERE username=? AND lang=? AND keep_day=?", [user, lang, day]))?.n) || 0;
    if (kept >= A_DAY) return [];
    const rows = await all(
      `SELECT topic, page, item, kind, missed, due, last_at FROM learn_answers
        WHERE username=? AND lang=? AND due IS NOT NULL AND due <= ? AND kind IN (${COMES_BACK.map(() => "?").join(",")})
        ORDER BY missed DESC, due, last_at LIMIT 200`,
      [user, lang, day, ...COMES_BACK],
    );
    return choose(rows, A_DAY - kept).map((r) => ({ topic: r.topic, page: r.page, item: r.item, kind: r.kind, missed: !!r.missed, at: Number(r.last_at) }));
  }

  /** The lesson no longer has it: stop asking. */
  const drop = (user, a) => run("UPDATE learn_answers SET due=NULL WHERE username=? AND lang=? AND topic=? AND kind=? AND item=?", [user, a.lang, a.topic, a.kind, a.item]);

  return { record, due, drop };
}

function createKeepRouter(db) {
  const router = express.Router();
  const store = createKeepStore(db);
  const ready = createTable(db.run).catch((e) => console.error("[keep] table:", e.message));
  /** For a signed-in learner, once the table is there. */
  const mine = (fn) => async (req, res) => {
    const user = me();
    if (!user) return res.status(401).json({ ok: false, error: "Sign in to keep what you learn" });
    try {
      await ready;
      await fn(req, res, user);
    } catch (e) {
      res.status(500).json({ ok: false, error: errMessage(e) });
    }
  };
  const answerOf = (req, res) => {
    const a = readAnswer(req.body);
    if (!a) res.status(400).json({ ok: false, error: "Not an answer from a lesson" });
    return a;
  };

  router.post("/api/learn/answers", mine(async (req, res, user) => {
    const a = answerOf(req, res);
    if (a) res.json({ ok: true, today: dayOf(), due: await store.record(user, a) });
  }));
  router.get("/api/learn/keep", mine(async (req, res, user) => {
    const lang = String(req.query.lang || "");
    if (!LANG.test(lang)) return res.status(400).json({ ok: false, error: "Which language?" });
    res.json({ ok: true, items: await store.due(user, lang) });
  }));
  router.post("/api/learn/keep/drop", mine(async (req, res, user) => {
    const a = answerOf(req, res);
    if (!a) return;
    await store.drop(user, a);
    res.json({ ok: true });
  }));
  return router;
}

module.exports = { STEPS, KNOWN, A_DAY, PER_STOP, KINDS, COMES_BACK, moved, choose, readAnswer, createTable, createKeepStore, createKeepRouter };
