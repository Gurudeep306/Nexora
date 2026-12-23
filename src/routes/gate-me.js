const express = require("express");
const crypto = require("crypto");
const { get, all, run, runBatch } = require("../db");
const { me } = require("../context");
const { requireAuthenticatedUser } = require("../middleware/auth");
const { loadGateBank } = require("./gate");
const { gradeQuestion, isAnswered, questionMarks } = require("../gate/grade");
const { recordAttempts, reviewState } = require("../gate/attempts");
const { DAY_MS, IST_SQL, addDays, dayOf: isoDay, dayStart: startOfDay } = require("../day");
const { sharedCache } = require("../shared-cache");
const { rankBoard, LEADERBOARD_MIN_ANSWERS, CONSISTENT_DAYS, BOARDS, SCOPES, PERIODS } = require("../gate/leaderboard");
const { questionCommunity, membersMedians, rightShareMap } = require("../gate/community");
const { parseReviewSettings, readReviewSettings, writeReviewSettings } = require("../gate/review-settings");
const { invalidateNexusUser } = require("../nexus/user-cache");

// Leaderboard rows per period (all ranked users), shared by every visitor.
const gateBoardCache = sharedCache({ name: "gate-leaderboard", ttlMs: 10 * 60 * 1000, minAgeMs: 5 * 60 * 1000, tables: ["gate_attempts", "users"] });

/*
 * GATE learning platform — the server half of client/src/gate/api.ts.
 *
 * Per-user routes (/api/gate/attempts, /api/gate/me/*, /api/gate/tests*)
 * require a signed-in user and only ever read/write that user's rows (the
 * username comes from the session, never from the request). Public routes:
 * question stats / similar, daily, leaderboard, trends.
 *
 * Accuracy values are percentages 0–100 (one decimal), as in /evaluate.
 * Dates (activity, review due) are India's YYYY-MM-DD, like daily_activity (src/day.js).
 */

const OUTCOMES_ANSWERED = "('correct','wrong','partial')";
const MODES = new Set(["practice", "test", "review", "daily", "cbt"]);
const STATS_TTL_MS = 5 * 60 * 1000;

const round1 = (n) => Math.round(n * 10) / 10;
const round2 = (n) => Math.round(n * 100) / 100;
const pct = (num, den) => (den > 0 ? round1((num / den) * 100) : 0);
const fail = (res, status, error) => res.status(status).json({ ok: false, error });
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((err) => {
    console.error(`[gate-me] ${req.method} ${req.path}: ${err.message}`);
    if (!res.headersSent) fail(res, 500, "Something went wrong");
  });
const placeholders = (n) => Array(n).fill("?").join(",");
const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const cleanId = (v) => (typeof v === "string" && v.length > 0 && v.length <= 80 ? v : null);
const parseJson = (s, fallback) => {
  try {
    return s == null ? fallback : JSON.parse(s);
  } catch {
    return fallback;
  }
};

/* Response shapes accepted for one question: letter(s), number or short text. */
function validResponse(r) {
  if (r === null || r === undefined) return true;
  if (typeof r === "number") return Number.isFinite(r);
  if (typeof r === "string") return r.length <= 500;
  if (Array.isArray(r)) return r.length <= 10 && r.every((x) => typeof x === "string" && x.length <= 20);
  return false;
}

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

/* ── Derived views of the bank (rebuilt when questions.json changes) ── */
const derived = new WeakMap();
function bankViews() {
  const b = loadGateBank();
  let d = derived.get(b);
  if (d) return d;
  const paperIds = new Map();
  for (const q of b.questions) {
    if (!q.paper) continue;
    if (!paperIds.has(q.paper)) paperIds.set(q.paper, []);
    paperIds.get(q.paper).push(q.id);
  }
  // Daily challenge: answerable (non-descriptive) questions in a stable order.
  const dailyPool = b.questions
    .filter((q) => q.type !== "DESC" && q.answer !== null && q.answer !== undefined)
    .map((q) => q.id)
    .sort();
  d = { bank: b, paperIds, dailyPool, trends: new Map(), similar: new Map() };
  derived.set(b, d);
  return d;
}

/* ── Community stats ── */
function difficultyOf(n, correct, avgTimeMs, marks) {
  if (n < 5) return null;
  const acc = correct / n;
  let d = acc >= 0.85 ? 1 : acc >= 0.7 ? 2 : acc >= 0.5 ? 3 : acc >= 0.3 ? 4 : 5;
  const expected = (marks || 1) * 90 * 1000; // ~1.5 min per mark
  if (avgTimeMs > expected * 1.5) d += 1;
  else if (avgTimeMs < expected * 0.5) d -= 1;
  return Math.min(5, Math.max(1, d));
}

const statsCache = new Map(); // question id → { at, stats }
async function questionStats(q) {
  const hit = statsCache.get(q.id);
  if (hit && Date.now() - hit.at < STATS_TTL_MS) return hit.stats;
  const [agg, byResp] = await Promise.all([
    get(
      `SELECT COUNT(*) AS n, COUNT(DISTINCT username) AS users, SUM(outcome='correct') AS c, AVG(time_ms) AS t
       FROM gate_attempts WHERE question_id=? AND outcome IN ${OUTCOMES_ANSWERED}`,
      [q.id],
    ),
    q.type === "MCQ" || q.type === "MSQ"
      ? all(
          `SELECT response, COUNT(*) AS n FROM gate_attempts
           WHERE question_id=? AND outcome IN ${OUTCOMES_ANSWERED} GROUP BY response`,
          [q.id],
        )
      : Promise.resolve([]),
  ]);
  const n = Number(agg?.n) || 0;
  const optionShare = {};
  for (const r of byResp) {
    const v = parseJson(r.response, null);
    for (const letter of Array.isArray(v) ? v : [v]) {
      if (typeof letter !== "string" || !letter.trim()) continue;
      const k = letter.trim().toUpperCase();
      optionShare[k] = (optionShare[k] || 0) + Number(r.n);
    }
  }
  for (const k of Object.keys(optionShare)) optionShare[k] = pct(optionShare[k], n);
  const avg = n ? Math.round(Number(agg.t) || 0) : null;
  const stats = {
    attempts: n,
    users: Number(agg?.users) || 0,
    accuracy: n ? pct(Number(agg.c) || 0, n) : null,
    avgTimeMs: avg,
    optionShare,
    difficulty: difficultyOf(n, Number(agg?.c) || 0, avg || 0, q.marks),
  };
  if (statsCache.size > 5000) statsCache.clear();
  statsCache.set(q.id, { at: Date.now(), stats });
  return stats;
}

/* Difficulty of every question with ≥ 5 attempts (for test filters), cached.
 * It aggregates all of gate_attempts and moves slowly, so an hour. */
const DIFF_TTL_MS = 60 * 60 * 1000;
let diffCache = { at: 0, map: new Map() };
async function difficultyMap() {
  if (Date.now() - diffCache.at < DIFF_TTL_MS) return diffCache.map;
  const rows = await all(
    `SELECT question_id, COUNT(*) AS n, SUM(outcome='correct') AS c, AVG(time_ms) AS t
     FROM gate_attempts WHERE outcome IN ${OUTCOMES_ANSWERED}
     GROUP BY question_id HAVING COUNT(*) >= 5`,
  );
  const { bank } = bankViews();
  const map = new Map();
  for (const r of rows) {
    const q = bank.byId.get(r.question_id);
    map.set(r.question_id, difficultyOf(Number(r.n), Number(r.c) || 0, Number(r.t) || 0, q?.marks));
  }
  diffCache = { at: Date.now(), map };
  return map;
}

function similarIds(q) {
  const v = bankViews();
  if (v.similar.has(q.id)) return v.similar.get(q.id);
  const tags = new Set(q.tags || []);
  const scored = [];
  for (const x of v.bank.questions) {
    if (x.id === q.id || (q.group && x.group === q.group)) continue;
    const sameTopic = x.subject === q.subject && !!q.topic && x.topic === q.topic;
    let overlap = 0;
    for (const t of x.tags || []) if (tags.has(t)) overlap++;
    if (!sameTopic && !overlap) continue;
    const score = (sameTopic ? 100 : 0) + overlap * 10 + (x.exam === q.exam ? 5 : 0) + (x.subject === q.subject ? 1 : 0);
    scored.push([score, x]);
  }
  scored.sort((a, b) => b[0] - a[0] || (b[1].year || 0) - (a[1].year || 0) || (a[1].id < b[1].id ? -1 : 1));
  const ids = scored.slice(0, 6).map(([, x]) => x.id);
  if (v.similar.size > 5000) v.similar.clear();
  v.similar.set(q.id, ids);
  return ids;
}

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function dailyQuestionId(date) {
  const { dailyPool } = bankViews();
  if (!dailyPool.length) return null;
  return dailyPool[fnv1a(`gate-daily:${date}`) % dailyPool.length];
}

function trendsFor(exam) {
  const v = bankViews();
  if (v.trends.has(exam)) return v.trends.get(exam);
  const perPaper = new Map(); // paper → subject → marks
  const paperYear = new Map();
  const topicCounts = {};
  for (const q of v.bank.questions) {
    if ((q.exam === "DA" ? "DA" : "CSE") !== exam || !q.subject) continue;
    if (q.paper && q.year) {
      paperYear.set(q.paper, q.year);
      if (!perPaper.has(q.paper)) perPaper.set(q.paper, {});
      const m = perPaper.get(q.paper);
      m[q.subject] = (m[q.subject] || 0) + questionMarks(q);
    }
    if (q.topic) {
      topicCounts[q.subject] = topicCounts[q.subject] || {};
      topicCounts[q.subject][q.topic] = (topicCounts[q.subject][q.topic] || 0) + 1;
    }
  }
  const papersPerYear = {};
  for (const y of paperYear.values()) papersPerYear[y] = (papersPerYear[y] || 0) + 1;
  const marksBySubjectYear = {};
  for (const [paper, subj] of perPaper) {
    const y = paperYear.get(paper);
    for (const [s, m] of Object.entries(subj)) {
      marksBySubjectYear[s] = marksBySubjectYear[s] || {};
      marksBySubjectYear[s][y] = (marksBySubjectYear[s][y] || 0) + m / papersPerYear[y];
    }
  }
  for (const s of Object.keys(marksBySubjectYear)) {
    for (const y of Object.keys(marksBySubjectYear[s])) marksBySubjectYear[s][y] = round2(marksBySubjectYear[s][y]);
  }
  const trends = {
    marksBySubjectYear,
    topicCounts,
    years: Object.keys(papersPerYear).map(Number).sort((a, b) => a - b),
  };
  v.trends.set(exam, trends);
  return trends;
}

/* ── Streaks from activity days (newest first) ── */
function streakFromDays(days, today) {
  const sorted = [...days].sort().reverse();
  const yesterday = addDays(today, -1);
  let current = 0;
  if (sorted.length && (sorted[0] === today || sorted[0] === yesterday)) {
    current = 1;
    for (let i = 1; i < sorted.length && addDays(sorted[i - 1], -1) === sorted[i]; i++) current++;
  }
  let best = sorted.length ? 1 : 0;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    run = addDays(sorted[i - 1], -1) === sorted[i] ? run + 1 : 1;
    if (run > best) best = run;
  }
  return { current, best: Math.max(best, current), todayDone: sorted[0] === today };
}

/* ── Stat rows ── */
const emptyAgg = () => ({ n: 0, c: 0, t: 0, g: 0, l: 0 });
function addAgg(a, r) {
  a.n += Number(r.n) || 0;
  a.c += Number(r.c) || 0;
  a.t += Number(r.t) || 0;
  a.g += Number(r.g) || 0;
  a.l += Number(r.l) || 0;
}
const subjectStat = (subject, a) => ({
  subject,
  attempted: a.n,
  correct: a.c,
  accuracy: pct(a.c, a.n),
  avgTimeMs: a.n ? Math.round(a.t / a.n) : 0,
  marksGained: round2(a.g),
  marksLost: round2(a.l),
});

/* ── Tests ── */
const TEST_ID_RE = /^t_[0-9a-f]{16}$/;
const ONE_MARK_SHARE = 30 / 65; // a real GATE paper: 30 one-mark + 35 two-mark questions
const ONE_MARK_MARKS = 30 / 100; // …so 30 of its 100 marks are one-mark questions
const SOURCES = ["all", "unseen", "mistakes", "weak", "saved"];
const BANKS = ["past", "mock", "both"];
/** The level (1 to 5) we give our own mock questions; past questions have none. */
const LEVELS = { easier: [1, 2], medium: [3, 3], harder: [4, 5] };
/** Share of members right on their first answer, as three bands. */
const RIGHT_BANDS = { low: (s) => s < 0.3, mid: (s) => s >= 0.3 && s <= 0.6, high: (s) => s > 0.6 };

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function strList(v, max, itemMax = 80) {
  if (v === undefined || v === null) return undefined;
  if (!Array.isArray(v) || v.length > max) return null;
  if (!v.every((x) => typeof x === "string" && x.length > 0 && x.length <= itemMax)) return null;
  return [...new Set(v)];
}

/** Validates a TestConfig; returns { config } or { error }. */
function parseTestConfig(body, opts = {}) {
  if (!isPlainObject(body)) return { error: "Test config required" };
  const config = {};
  if (body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.length > 120) return { error: "Invalid title" };
    if (body.title.trim()) config.title = body.title.trim().slice(0, 80);
  }
  if (body.exam !== undefined && body.exam !== null) {
    if (body.exam !== "CSE" && body.exam !== "DA") return { error: "exam must be CSE or DA" };
    config.exam = body.exam;
  }
  for (const k of ["subjects", "topics", "papers", "types"]) {
    const l = strList(body[k], 200);
    if (l === null) return { error: `Invalid ${k}` };
    if (l && l.length) config[k] = l;
  }
  if (body.years !== undefined && body.years !== null) {
    if (!Array.isArray(body.years) || body.years.length > 100 || !body.years.every((y) => Number.isInteger(y) && y >= 1980 && y <= 2100)) {
      return { error: "Invalid years" };
    }
    if (body.years.length) config.years = [...new Set(body.years)];
  }
  if (body.difficulty !== undefined && body.difficulty !== null) {
    const d = body.difficulty;
    if (!Array.isArray(d) || d.length !== 2 || !d.every((x) => Number.isFinite(x) && x >= 1 && x <= 5) || d[0] > d[1]) {
      return { error: "difficulty must be [min, max] within 1..5" };
    }
    config.difficulty = [d[0], d[1]];
  }
  if (body.focus !== undefined && body.focus !== null) {
    if (!["any", "unseen", "mistakes", "weak"].includes(body.focus)) return { error: "Invalid focus" };
    config.focus = body.focus;
  }
  // The builder's "From" (04 §3.4): unlike focus (which only puts those
  // questions first), a source keeps only them.
  if (body.source !== undefined && body.source !== null) {
    if (!SOURCES.includes(body.source)) return { error: `source must be one of ${SOURCES.join(", ")}` };
    if (body.source !== "all") config.source = body.source;
  }
  // Past papers (the default), our own mock questions, or both.
  if (body.bank !== undefined && body.bank !== null) {
    if (!BANKS.includes(body.bank)) return { error: `bank must be one of ${BANKS.join(", ")}` };
    if (body.bank !== "past") config.bank = body.bank;
  }
  if (body.marksEach !== undefined && body.marksEach !== null) {
    if (body.marksEach !== 1 && body.marksEach !== 2) return { error: "marksEach must be 1 or 2" };
    config.marksEach = body.marksEach;
  }
  if (body.figures !== undefined && body.figures !== null) {
    if (body.figures !== "with" && body.figures !== "without") return { error: "figures must be with or without" };
    config.figures = body.figures;
  }
  if (body.right !== undefined && body.right !== null) {
    if (!Object.hasOwn(RIGHT_BANDS, body.right)) return { error: "right must be low, mid or high" };
    config.right = body.right;
  }
  if (body.level !== undefined && body.level !== null) {
    if (!Object.hasOwn(LEVELS, body.level)) return { error: "level must be easier, medium or harder" };
    config.level = body.level;
  }
  if (body.spread !== undefined && body.spread !== null) {
    if (typeof body.spread !== "boolean") return { error: "spread must be a boolean" };
    if (body.spread) config.spread = true;
  }
  // The size: total marks when given, else a number of questions.
  if (body.marks !== undefined && body.marks !== null) {
    if (!Number.isFinite(body.marks)) return { error: "marks must be a number" };
    config.marks = Math.min(100, Math.max(5, Math.round(body.marks)));
  }
  const count = Number(body.count);
  if (config.marks === undefined && Number.isFinite(count)) config.count = Math.min(100, Math.max(5, Math.round(count)));
  if (opts.preview) return { config };
  const duration = Number(body.durationMin);
  if ((config.marks === undefined && config.count === undefined) || !Number.isFinite(duration)) return { error: "count (or marks) and durationMin are required numbers" };
  config.durationMin = Math.min(240, Math.max(5, Math.round(duration)));
  if (body.negativeMarking !== undefined && body.negativeMarking !== null) {
    if (typeof body.negativeMarking !== "boolean") return { error: "negativeMarking must be a boolean" };
    config.negativeMarking = body.negativeMarking;
  }
  return { config };
}

/**
 * Which questions a focus or source prefers: 0 = preferred, 1 = filler.
 * "weak" means the member's weakest topics: under 60% right (up to 8) plus
 * the three lowest, each with at least 2 answers.
 */
function focusTier(focus, qstate) {
  const { bank } = bankViews();
  if (focus === "unseen") return (q) => (qstate.get(q.id)?.attempts > 0 ? 1 : 0);
  if (focus === "mistakes") {
    return (q) => {
      const s = qstate.get(q.id);
      return s && (s.outcome === "wrong" || s.outcome === "revealed" || s.outcome === "partial") ? 0 : 1;
    };
  }
  if (focus === "saved") return (q) => (qstate.get(q.id)?.saved ? 0 : 1);
  if (focus === "weak") {
    const topics = new Map(); // subject/topic → { n, c }
    for (const [id, s] of qstate) {
      const q = bank.byId.get(id);
      if (!q || !(s.attempts > 0)) continue;
      const k = `${q.subject}/${q.topic}`;
      const t = topics.get(k) || { n: 0, c: 0 };
      t.n += s.attempts;
      t.c += s.correct;
      topics.set(k, t);
    }
    const ranked = [...topics.entries()].filter(([, t]) => t.n >= 2).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n);
    const weak = new Set(ranked.filter(([, t]) => t.c / t.n < 0.6).slice(0, 8).map(([k]) => k));
    for (const [k] of ranked.slice(0, 3)) weak.add(k);
    return (q) => (weak.has(`${q.subject}/${q.topic}`) ? 0 : 1);
  }
  return () => 0;
}

/**
 * Whether a question is in the chosen subjects and topics. A chosen subject
 * counts whole unless some of its own topics ("os/scheduling") are chosen
 * too; then only those. A bare topic id narrows whatever subjects are chosen.
 * With nothing chosen, everything still in the syllabus (a chosen past paper,
 * or your own mistakes and saved questions, keep their older ones).
 */
function inScope(config) {
  const { subjects, topics } = config;
  if (!subjects && !topics) {
    const older = !!config.papers || config.source === "mistakes" || config.source === "saved";
    return (q) => older || q.subject !== "legacy";
  }
  const full = new Set((topics || []).filter((t) => t.includes("/")));
  const bare = new Set((topics || []).filter((t) => !t.includes("/")));
  const narrowed = new Set([...full].map((t) => t.split("/")[0]));
  return (q) => {
    if (full.has(`${q.subject}/${q.topic}`)) return true;
    if (bare.size) return bare.has(q.topic) && (!subjects || subjects.includes(q.subject));
    return !!subjects && subjects.includes(q.subject) && !narrowed.has(q.subject);
  };
}


/**
 * A test config's filters, one test each, so a question can be counted under
 * all of them (matchingPool) or under all but one (filterCounts).
 */
function filterTests(config, qstate, diffMap, shares = new Map()) {
  const has = (list, v) => !list || list.includes(v);
  const tierOf = config.source ? focusTier(config.source, qstate) : null;
  return {
    // Not a choice of the builder's: gradable, this exam, these papers.
    base: (q) => {
      if (q.type === "DESC" || q.answer === null || q.answer === undefined) return false;
      if (config.exam && (q.exam === "DA" ? "DA" : "CSE") !== config.exam) return false;
      if (!has(config.papers, q.paper)) return false;
      if (config.marks && ![1, 2].includes(questionMarks(q))) return false; // so the marks add up exactly
      if (!config.difficulty) return true;
      const d = diffMap.get(q.id) ?? 3;
      return d >= config.difficulty[0] && d <= config.difficulty[1];
    },
    scope: inScope(config),
    bank: (q) => config.bank === "both" || !!q.mock === (config.bank === "mock"),
    years: (q) => !!q.mock || has(config.years, q.year), // a mock has no exam year
    types: (q) => has(config.types, q.type),
    marksEach: (q) => !config.marksEach || questionMarks(q) === config.marksEach,
    figures: (q) => !config.figures || (config.figures === "with") === (q.figures || []).length > 0,
    level: (q) => !config.level || inLevel(q, config.level),
    right: (q) => !config.right || (shares.has(q.id) && RIGHT_BANDS[config.right](shares.get(q.id))),
    source: (q) => !tierOf || tierOf(q) === 0,
  };
}
const inLevel = (q, level) => !!q.mock && q.level >= LEVELS[level][0] && q.level <= LEVELS[level][1];

/* Questions that pass a test config's filters (and its source, if any). */
function matchingPool(config, qstate, diffMap, shares = new Map()) {
  const { bank } = bankViews();
  const tests = Object.values(filterTests(config, qstate, diffMap, shares));
  return [...bank.questions, ...(config.bank === "mock" || config.bank === "both" ? bank.mockQuestions : [])].filter((q) => tests.every((t) => t(q)));
}

/**
 * How many questions each choice of each filter would leave, with the other
 * filters as they are: the numbers beside the builder's choices.
 */
function filterCounts(config, qstate, diffMap, shares = new Map()) {
  const { bank } = bankViews();
  const { base, ...tests } = filterTests(config, qstate, diffMap, shares);
  const names = Object.keys(tests);
  const tiers = ["unseen", "mistakes", "weak", "saved"].map((s) => [s, focusTier(s, qstate)]);
  const everywhere = !config.subjects && !config.topics;
  const out = {
    subject: {},
    topic: {},
    bank: { both: 0, past: 0, mock: 0 },
    years: {},
    types: { MCQ: 0, MSQ: 0, NAT: 0 },
    marksEach: { any: 0, 1: 0, 2: 0 },
    figures: { any: 0, with: 0, without: 0 },
    level: { any: 0, easier: 0, medium: 0, harder: 0 },
    right: { any: 0, low: 0, mid: 0, high: 0 },
    source: { all: 0, unseen: 0, mistakes: 0, weak: 0, saved: 0 },
  };
  const add = (tally, k) => { tally[k] = (tally[k] || 0) + 1; };
  for (const q of [...bank.questions, ...bank.mockQuestions]) {
    if (!base(q)) continue;
    // The one filter it fails, if it fails only one.
    let failed = null;
    let more = false;
    for (const n of names) {
      if (tests[n](q)) continue;
      if (failed) { more = true; break; }
      failed = n;
    }
    // Your own mistakes and saved questions keep the ones no longer in the syllabus (inScope).
    if (failed === "scope" && everywhere) {
      for (const [s, tier] of tiers) if ((s === "mistakes" || s === "saved") && !more && tier(q) === 0) add(out.source, s);
      continue;
    }
    if (more) continue;
    const counts = (n) => failed === null || failed === n;
    if (counts("scope")) {
      add(out.subject, q.subject);
      if (q.topic) add(out.topic, `${q.subject}/${q.topic}`);
    }
    if (counts("bank")) { add(out.bank, "both"); add(out.bank, q.mock ? "mock" : "past"); }
    if (counts("years") && !q.mock) add(out.years, q.year);
    if (counts("types")) add(out.types, q.type);
    if (counts("marksEach")) { add(out.marksEach, "any"); add(out.marksEach, questionMarks(q)); }
    if (counts("figures")) { add(out.figures, "any"); add(out.figures, (q.figures || []).length ? "with" : "without"); }
    if (counts("level")) { add(out.level, "any"); for (const l of Object.keys(LEVELS)) if (inLevel(q, l)) add(out.level, l); }
    if (counts("right")) {
      add(out.right, "any");
      if (shares.has(q.id)) for (const b of Object.keys(RIGHT_BANDS)) if (RIGHT_BANDS[b](shares.get(q.id))) add(out.right, b);
    }
    if (counts("source")) { add(out.source, "all"); for (const [s, tier] of tiers) if (tier(q) === 0) add(out.source, s); }
  }
  return out;
}

/** From an ordered list, about 30/65 one-mark questions; short of a kind, the other fills in. */
function takeCount(list, count) {
  const target = Math.min(count, list.length);
  const oneQuota = Math.round(target * ONE_MARK_SHARE);
  let ones = 0;
  const chosen = new Set();
  for (const q of list) {
    if (chosen.size >= target) break;
    if (questionMarks(q) === 1 ? ones >= oneQuota : chosen.size - ones >= target - oneQuota) continue;
    if (questionMarks(q) === 1) ones++;
    chosen.add(q);
  }
  for (const q of list) {
    if (chosen.size >= target) break;
    chosen.add(q);
  }
  return [...chosen];
}

/**
 * From an ordered list of 1- and 2-mark questions, exactly `marks` marks
 * whenever the list allows it, about 30% of them in one-mark questions as in
 * a real paper.
 */
function takeMarks(list, marks) {
  let oneQuota = Math.round(marks * ONE_MARK_MARKS);
  if ((marks - oneQuota) % 2) oneQuota += oneQuota > 0 ? -1 : 1;
  const quota = { 1: oneQuota, 2: (marks - oneQuota) / 2 };
  const chosen = new Set();
  let left = marks;
  const take = (q) => {
    chosen.add(q);
    left -= questionMarks(q);
  };
  for (const q of list) if (quota[questionMarks(q)]-- > 0) take(q);
  for (const q of list) if (left >= questionMarks(q) && !chosen.has(q)) take(q);
  if (left === 1) {
    // Only two-mark questions remain: one of them replaces a one-mark question.
    const two = list.find((q) => questionMarks(q) === 2 && !chosen.has(q));
    const one = [...chosen].reverse().find((q) => questionMarks(q) === 1);
    if (two && one) {
      chosen.delete(one);
      chosen.add(two);
    }
  }
  return [...chosen];
}

const marksOf = (list) => list.reduce((a, q) => a + questionMarks(q), 0);

/* Pick questions: filters (and source) → focus tiers → GATE-like 1-mark / 2-mark balance. */
function pickQuestions(config, qstate, diffMap, shares) {
  const pool = shuffle(matchingPool(config, qstate, diffMap, shares));
  // Focus: 0 = preferred, 1 = acceptable filler (a source already narrowed the pool).
  const tierOf = focusTier(config.focus || "any", qstate);
  // Spread: every topic gives its first question, then every topic its second, …
  const seen = new Map();
  const turn = (q) => {
    if (!config.spread) return 0;
    const k = `${tierOf(q)}|${q.subject}/${q.topic}|${questionMarks(q)}`;
    seen.set(k, (seen.get(k) || 0) + 1);
    return seen.get(k);
  };
  const ordered = pool
    .map((q) => [tierOf(q), turn(q), q])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map(([, , q]) => q);

  let chosen = null;
  if (!config.subjects && !config.topics && (config.marks === 100 || config.count === 65)) {
    // A whole paper: aptitude 15 marks (10 questions), the subjects 85 (55).
    const usable = ordered.filter((q) => [1, 2].includes(questionMarks(q)));
    const paper = [...takeMarks(usable.filter((q) => q.section === "ga"), 15), ...takeMarks(usable.filter((q) => q.section !== "ga"), 85)];
    if (marksOf(paper) === 100 && (config.marks || paper.length === 65)) chosen = paper;
  }
  if (!chosen) chosen = config.marks ? takeMarks(ordered, config.marks) : takeCount(ordered, config.count);
  // GA first, then by subject, one-mark questions before two-mark, like a paper.
  chosen.sort(
    (a, b) =>
      (a.section === "ga" ? 0 : 1) - (b.section === "ga" ? 0 : 1) ||
      String(a.subject).localeCompare(String(b.subject)) ||
      questionMarks(a) - questionMarks(b),
  );
  return chosen;
}

const qsetOf = (ids) => crypto.createHash("sha1").update([...ids].sort().join(",")).digest("hex");

function testShape(row) {
  const t = {
    id: row.id,
    title: row.title,
    config: parseJson(row.config, {}),
    questionIds: parseJson(row.question_ids, []),
    createdAt: Number(row.created_at),
  };
  if (row.submitted_at) {
    t.submittedAt = Number(row.submitted_at);
    const r = parseJson(row.result, null);
    if (r) t.result = r;
  } else if (row.state) {
    // The console's mirror (PUT /api/gate/tests/:id/state), so a reload or
    // another device resumes the test.
    t.state = parseJson(row.state, null);
    t.stateAt = row.state_at ? Number(row.state_at) : null;
  }
  return t;
}

async function percentileFor(qset, testId, score) {
  const r = await get(
    `SELECT COUNT(*) AS n, SUM(score < ?) AS beaten FROM gate_tests
     WHERE qset=? AND submitted_at IS NOT NULL AND id<>?`,
    [score, qset, testId],
  );
  const n = Number(r?.n) || 0;
  return n ? round1(((Number(r.beaten) || 0) / n) * 100) : null;
}

/* ── Study plan ── */
const PLAN_EXAMS = new Set(["CSE", "DA", "BOTH"]);
// The sittings of the CSE and DA papers in GATE 2027 (official schedule:
// client/src/gate/examSchedule.ts), or "other" for a date of the member's own.
const PLAN_SESSIONS = { CS1: "CSE", CS2: "CSE", CS3: "CSE", DA1: "DA", DA2: "DA", other: null };
const PLAN_MAX_BLOCKS = 2000;
const PLAN_BLOCK_RE = /^\d{4}-\d{2}-\d{2}:[A-Za-z0-9_.:-]{1,80}$/;
const isIsoDate = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`))
  && new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d;
/** Today's date in India (the exam's time zone), YYYY-MM-DD. */
const indiaToday = (now = Date.now()) => new Date(now + 330 * 60 * 1000).toISOString().slice(0, 10);

/**
 * Validate a plan. Fields the old planner doesn't send (exam, examSession,
 * blocks) keep their saved values when left out, so saving from either look
 * never wipes the other's choices.
 * @param {object} body
 * @param {object|null} saved  the plan already stored
 * @param {number} now
 */
function parsePlan(body, saved = null, now = Date.now()) {
  if (!isPlainObject(body)) return { error: "Plan required" };
  const { examDate, hoursPerDay, priorities, days } = body;
  if (examDate !== null && examDate !== undefined) {
    if (!isIsoDate(examDate)) return { error: "examDate must be YYYY-MM-DD or null" };
    // A date already passed is refused, unless it is the one already saved
    // (after the exam the plan stays readable and its ticks still save).
    if (examDate < indiaToday(now) && examDate !== saved?.examDate) return { error: "examDate is in the past" };
  }
  if (!Number.isFinite(hoursPerDay) || hoursPerDay < 0.5 || hoursPerDay > 16) return { error: "hoursPerDay must be 0.5–16" };
  if (!isPlainObject(priorities) || Object.keys(priorities).length > 64) return { error: "Invalid priorities" };
  const pr = {};
  for (const [k, v] of Object.entries(priorities)) {
    if (!/^[a-z0-9_-]{1,40}$/i.test(k) || !Number.isInteger(v) || v < 0 || v > 3) return { error: "Priorities map subject ids to 0..3" };
    pr[k] = v;
  }
  if (!Array.isArray(days) || days.length > 7 || !days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)) {
    return { error: "days must be weekday numbers 0..6" };
  }

  const keep = (k) => (body[k] === undefined ? saved?.[k] ?? null : body[k]);
  const exam = keep("exam");
  if (exam !== null && !PLAN_EXAMS.has(exam)) return { error: "exam must be CSE, DA or BOTH" };
  const examSession = keep("examSession");
  if (examSession !== null) {
    if (typeof examSession !== "string" || !Object.prototype.hasOwnProperty.call(PLAN_SESSIONS, examSession)) {
      return { error: "examSession must be CS1, CS2, CS3, DA1, DA2 or other" };
    }
    const paper = PLAN_SESSIONS[examSession];
    if (paper && exam && exam !== "BOTH" && exam !== paper) return { error: `${examSession} is not a ${exam} sitting` };
  }

  const rawBlocks = keep("blocks");
  let blocks = null;
  if (rawBlocks !== null) {
    if (!isPlainObject(rawBlocks)) return { error: "blocks must be an object" };
    const entries = Object.entries(rawBlocks);
    if (entries.length > PLAN_MAX_BLOCKS) return { error: `At most ${PLAN_MAX_BLOCKS} blocks` };
    blocks = {};
    for (const [id, b] of entries) {
      if (!PLAN_BLOCK_RE.test(id)) return { error: "Block ids are YYYY-MM-DD:<name>" };
      if (!isPlainObject(b)) return { error: `Invalid block ${id}` };
      const out = {};
      if (b.done !== undefined && b.done !== null) {
        if (typeof b.done !== "boolean") return { error: `done must be a boolean (${id})` };
        if (b.done) out.done = true;
      }
      if (b.movedTo !== undefined && b.movedTo !== null) {
        if (!isIsoDate(b.movedTo)) return { error: `movedTo must be YYYY-MM-DD (${id})` };
        if (b.movedTo !== id.slice(0, 10)) out.movedTo = b.movedTo;
      }
      if (Object.keys(out).length) blocks[id] = out;
    }
  }

  const plan = {
    examDate: examDate || null,
    hoursPerDay: round2(hoursPerDay),
    priorities: pr,
    days: [...new Set(days)].sort((a, b) => a - b),
  };
  if (exam !== null) plan.exam = exam;
  if (examSession !== null) plan.examSession = examSession;
  if (blocks && Object.keys(blocks).length) plan.blocks = blocks;
  return { plan };
}

function createGateMeRouter() {
  const router = express.Router();
  const auth = requireAuthenticatedUser;
  const attemptLimit = userLimiter(120, 60 * 1000);
  const testLimit = userLimiter(30, 60 * 1000);
  const user = (req) => req.sessionUser.username;
  const question = (id) => (typeof id === "string" ? bankViews().bank.byId.get(id) : undefined);

  /* Record one answer (graded here; the client's idea of correctness is ignored). */
  router.post("/api/gate/attempts", auth, attemptLimit, wrap(async (req, res) => {
    const b = req.body;
    if (!isPlainObject(b)) return fail(res, 400, "Attempt required");
    const q = question(b.questionId);
    if (!q) return fail(res, 404, "Unknown question");
    if (!validResponse(b.response)) return fail(res, 400, "Invalid response");
    const mode = b.mode === undefined ? "practice" : b.mode;
    if (!MODES.has(mode)) return fail(res, 400, "Invalid mode");
    if (b.confidence !== undefined && b.confidence !== null && ![1, 2, 3].includes(b.confidence)) {
      return fail(res, 400, "confidence must be 1, 2 or 3");
    }
    if (b.testId !== undefined && b.testId !== null && (typeof b.testId !== "string" || !TEST_ID_RE.test(b.testId))) {
      return fail(res, 400, "Invalid testId");
    }
    // The member's own recall after a review: 1 forgot, 2 partly recalled,
    // 3 recalled with effort, 4 easily recalled (04 §3.7).
    if (b.grade !== undefined && b.grade !== null && ![1, 2, 3, 4].includes(b.grade)) {
      return fail(res, 400, "grade must be 1, 2, 3 or 4");
    }
    const grade = gradeQuestion(q, b.response);
    const revealed = b.revealed === true;
    if (!grade.attempted && !revealed) {
      // Nothing answered: report it without touching the history or schedule.
      const s = await get(
        "SELECT ease, interval_days, due, srs_streak FROM gate_qstate WHERE username=? AND question_id=?",
        [user(req), q.id],
      );
      return res.json({ ok: true, outcome: "skipped", marks: 0, review: reviewState(s) });
    }
    const [r] = await recordAttempts(user(req), [
      {
        q,
        response: b.response,
        grade,
        revealed,
        timeMs: b.timeMs,
        mode,
        testId: mode === "test" ? b.testId : null,
        confidence: b.confidence,
        recall: b.grade ?? undefined,
      },
    ]);
    res.json({ ok: true, ...r });
  }));

  /* Dashboard / analytics. */
  router.get("/api/gate/me/summary", auth, wrap(async (req, res) => {
    const u = user(req);
    const now = Date.now();
    const today = isoDay(now);
    const since = startOfDay(addDays(today, -400));
    const [groups, days, recent, qs, notes] = await Promise.all([
      all(
        `SELECT subject, topic, type, year, COUNT(*) AS n, SUM(outcome='correct') AS c, SUM(time_ms) AS t,
                SUM(CASE WHEN marks > 0 THEN marks ELSE 0 END) AS g, SUM(CASE WHEN marks < 0 THEN -marks ELSE 0 END) AS l
         FROM gate_attempts WHERE username=? AND outcome IN ${OUTCOMES_ANSWERED}
         GROUP BY subject, topic, type, year`,
        [u],
      ),
      all(
        `SELECT date(created_at / 1000, 'unixepoch', ${IST_SQL}) AS d, COUNT(*) AS n FROM gate_attempts
         WHERE username=? AND created_at >= ? GROUP BY d`,
        [u, since],
      ),
      all(
        `SELECT question_id, outcome, time_ms, created_at, mode FROM gate_attempts
         WHERE username=? ORDER BY created_at DESC, id DESC LIMIT 50`,
        [u],
      ),
      all("SELECT question_id, attempts, bookmarked, due, suspended FROM gate_qstate WHERE username=?", [u]),
      get("SELECT COUNT(*) AS n FROM gate_notes WHERE username=?", [u]),
    ]);

    const total = emptyAgg();
    const bySubject = new Map();
    const byTopic = new Map();
    const byType = new Map();
    const byYear = new Map();
    const bump = (m, k, r, init) => {
      if (!m.has(k)) m.set(k, { ...init(), a: emptyAgg() });
      addAgg(m.get(k).a, r);
    };
    for (const r of groups) {
      addAgg(total, r);
      const s = r.subject || "unknown";
      bump(bySubject, s, r, () => ({ subject: s }));
      bump(byTopic, `${s}/${r.topic || ""}`, r, () => ({ subject: s, topic: r.topic || "" }));
      bump(byType, r.type || "unknown", r, () => ({ type: r.type || "unknown" }));
      if (r.year) bump(byYear, Number(r.year), r, () => ({ year: Number(r.year) }));
    }
    const topicStats = [...byTopic.values()].map((x) => ({ ...subjectStat(x.subject, x.a), topic: x.topic }));

    const { bank, paperIds } = bankViews();
    const attemptedIds = new Set();
    let reviewDue = 0;
    let bookmarks = 0;
    for (const r of qs) {
      if (r.attempts > 0) attemptedIds.add(r.question_id);
      if (r.due && r.due <= today && !Number(r.suspended)) reviewDue++;
      if (r.bookmarked) bookmarks++;
    }
    let papersCompleted = 0;
    for (const ids of paperIds.values()) if (ids.length && ids.every((id) => attemptedIds.has(id))) papersCompleted++;

    const activity = {};
    const yearAgo = addDays(today, -364);
    for (const r of days) if (r.d >= yearAgo) activity[r.d] = Number(r.n);

    res.json({
      ok: true,
      summary: {
        totals: {
          attempted: total.n,
          correct: total.c,
          accuracy: pct(total.c, total.n),
          avgTimeMs: total.n ? Math.round(total.t / total.n) : 0,
          questionsInBank: bank.questions.length,
          papersCompleted,
          reviewDue,
          bookmarks,
          notes: Number(notes?.n) || 0,
        },
        streak: streakFromDays(days.map((r) => r.d), today),
        activity,
        bySubject: [...bySubject.values()].map((x) => subjectStat(x.subject, x.a)).sort((a, b) => b.attempted - a.attempted),
        byTopic: topicStats.slice().sort((a, b) => b.attempted - a.attempted),
        byYear: [...byYear.values()]
          .map((x) => ({ year: x.year, attempted: x.a.n, accuracy: pct(x.a.c, x.a.n) }))
          .sort((a, b) => a.year - b.year),
        byType: [...byType.values()]
          .map((x) => ({ type: x.type, attempted: x.a.n, accuracy: pct(x.a.c, x.a.n), avgTimeMs: x.a.n ? Math.round(x.a.t / x.a.n) : 0 }))
          .sort((a, b) => b.attempted - a.attempted),
        // Real weak spots only: under 70% right, and still in the syllabus.
        weakTopics: topicStats
          .filter((t) => t.attempted >= 3 && t.accuracy < 70 && t.subject !== "legacy")
          .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted)
          .slice(0, 10),
        recent: recent.map((r) => ({
          questionId: r.question_id,
          outcome: r.outcome,
          timeMs: Number(r.time_ms) || 0,
          at: Number(r.created_at),
          mode: r.mode,
        })),
      },
    });
  }));

  /* Per-question progress (?ids=a,b — or everything). */
  router.get("/api/gate/me/progress", auth, wrap(async (req, res) => {
    const u = user(req);
    let ids = null;
    if (req.query.ids !== undefined) {
      ids = [...new Set(String(req.query.ids).split(",").map((s) => s.trim()).filter((s) => s && s.length <= 80))].slice(0, 500);
      if (!ids.length) return res.json({ ok: true, progress: {} });
    }
    const filter = ids ? ` AND question_id IN (${placeholders(ids.length)})` : "";
    const params = ids ? [u, ...ids] : [u];
    const [rows, noteRows] = await Promise.all([
      all(`SELECT * FROM gate_qstate WHERE username=?${filter}`, params),
      all(`SELECT question_id FROM gate_notes WHERE username=?${filter}`, params),
    ]);
    const progress = {};
    for (const r of rows) {
      const p = { attempts: Number(r.attempts) || 0, correct: Number(r.correct) || 0 };
      if (r.outcome) p.outcome = r.outcome;
      if (r.last_at) p.lastAt = Number(r.last_at);
      if (r.bookmarked) p.bookmarked = true;
      const cols = parseJson(r.collections, []);
      if (cols.length) p.collections = cols;
      if (r.due) p.review = reviewState(r);
      if (Number(r.suspended)) p.suspended = true;
      progress[r.question_id] = p;
    }
    for (const r of noteRows) {
      progress[r.question_id] = progress[r.question_id] || { attempts: 0, correct: 0 };
      progress[r.question_id].hasNote = true;
    }
    res.json({ ok: true, progress });
  }));

  /* One-time merge of the old localStorage progress (idempotent). */
  router.post("/api/gate/me/import", auth, wrap(async (req, res) => {
    const progress = req.body?.progress;
    if (!isPlainObject(progress)) return fail(res, 400, "progress object required");
    const entries = Object.entries(progress);
    if (entries.length > 5000) return fail(res, 413, "Too many entries (max 5000)");
    const { bank } = bankViews();
    const now = Date.now();
    const today = isoDay(now);
    const rows = [];
    for (const [id, p] of entries) {
      if (!bank.byId.has(id) || !isPlainObject(p)) continue;
      const outcome = ["correct", "wrong", "revealed"].includes(p.outcome) ? p.outcome : null;
      const bookmarked = p.bookmarked === true ? 1 : 0;
      if (!outcome && !bookmarked) continue;
      const at = Number.isFinite(p.at) && p.at > 0 ? Math.min(Math.round(p.at), now) : null;
      const answered = outcome === "correct" || outcome === "wrong";
      rows.push([
        req.sessionUser.username, id, outcome, answered ? 1 : 0, outcome === "correct" ? 1 : 0, at, bookmarked,
        outcome === "wrong" || outcome === "revealed" ? today : null,
      ]);
    }
    const stmts = [];
    for (let i = 0; i < rows.length; i += 100) {
      const chunk = rows.slice(i, i + 100);
      stmts.push([
        `INSERT INTO gate_qstate(username, question_id, outcome, attempts, correct, last_at, bookmarked, due)
         VALUES ${chunk.map(() => "(?,?,?,?,?,?,?,?)").join(",")}
         ON CONFLICT(username, question_id) DO UPDATE SET
           outcome = COALESCE(gate_qstate.outcome, excluded.outcome),
           attempts = CASE WHEN gate_qstate.attempts > 0 THEN gate_qstate.attempts ELSE excluded.attempts END,
           correct = CASE WHEN gate_qstate.attempts > 0 THEN gate_qstate.correct ELSE excluded.correct END,
           last_at = MAX(COALESCE(gate_qstate.last_at, 0), COALESCE(excluded.last_at, 0)),
           bookmarked = MAX(gate_qstate.bookmarked, excluded.bookmarked),
           due = COALESCE(gate_qstate.due, excluded.due)`,
        chunk.flat(),
      ]);
    }
    await runBatch(stmts);
    invalidateNexusUser(req.sessionUser.username);
    res.json({ ok: true, imported: rows.length });
  }));

  /* Bookmarks + collections. */
  router.put("/api/gate/me/bookmarks/:id", auth, wrap(async (req, res) => {
    const u = user(req);
    const q = question(req.params.id);
    if (!q) return fail(res, 404, "Unknown question");
    const { on, collections } = req.body || {};
    if (typeof on !== "boolean") return fail(res, 400, "on must be a boolean");
    let cols = strList(collections, 50, 40);
    if (cols === null) return fail(res, 400, "Invalid collections");
    if (cols && cols.length) {
      const owned = await all(`SELECT id FROM gate_collections WHERE username=? AND id IN (${placeholders(cols.length)})`, [u, ...cols]);
      if (owned.length !== cols.length) return fail(res, 404, "Unknown collection");
    }
    if (!on) cols = [];
    if (cols) {
      await run(
        `INSERT INTO gate_qstate(username, question_id, bookmarked, collections) VALUES(?,?,?,?)
         ON CONFLICT(username, question_id) DO UPDATE SET bookmarked=excluded.bookmarked, collections=excluded.collections`,
        [u, q.id, on ? 1 : 0, JSON.stringify(cols)],
      );
    } else {
      await run(
        `INSERT INTO gate_qstate(username, question_id, bookmarked) VALUES(?,?,1)
         ON CONFLICT(username, question_id) DO UPDATE SET bookmarked=1`,
        [u, q.id],
      );
    }
    res.json({ ok: true });
  }));

  const collectionShape = (r) => {
    const c = { id: r.id, name: r.name, count: Number(r.count) || 0 };
    if (r.color) c.color = r.color;
    return c;
  };

  router.get("/api/gate/me/collections", auth, wrap(async (req, res) => {
    const u = user(req);
    const [rows, items] = await Promise.all([
      all(
        `SELECT c.id, c.name, c.color,
           (SELECT COUNT(*) FROM gate_qstate s, json_each(s.collections) j WHERE s.username=c.username AND j.value=c.id) AS count
         FROM gate_collections c WHERE c.username=? ORDER BY c.created_at`,
        [u],
      ),
      all("SELECT collection_id, kind, COUNT(*) AS n FROM gate_collection_items WHERE username=? GROUP BY collection_id, kind", [u]),
    ]);
    const kinds = new Map(); // collection id → { kind: n }
    for (const r of items) {
      if (!kinds.has(r.collection_id)) kinds.set(r.collection_id, {});
      kinds.get(r.collection_id)[r.kind] = Number(r.n) || 0;
    }
    res.json({
      ok: true,
      collections: rows.map((r) => {
        const k = { question: Number(r.count) || 0, ...(kinds.get(r.id) || {}) };
        const c = collectionShape({ ...r, count: Object.values(k).reduce((a, b) => a + b, 0) });
        c.kinds = k;
        return c;
      }),
    });
  }));

  /* Items of any kind in a collection (04 §3.11): { kind, ref } where kind is
     question (a question id), note (a question id with the member's note),
     highlight (a highlight id), hand (a handwritten solution id) or video (an
     explanation video id). Only the member's own things, or a public video. */
  const ownCollection = async (req) => {
    const id = cleanId(req.params.id);
    if (!id) return null;
    return get("SELECT id FROM gate_collections WHERE id=? AND username=?", [id, user(req)]);
  };
  const ITEM_KINDS = new Set(["question", "note", "highlight", "hand", "video"]);
  async function itemExists(u, kind, ref) {
    if (typeof ref !== "string" || !ref || ref.length > 120) return false;
    const tryGet = (sql, params) => get(sql, params).catch(() => null); // a feature's table may not exist yet
    if (kind === "question") return !!question(ref);
    if (kind === "note") return !!(await tryGet("SELECT 1 AS x FROM gate_notes WHERE username=? AND question_id=?", [u, ref]));
    if (kind === "highlight") return !!(await tryGet("SELECT 1 AS x FROM gate_notes_highlights WHERE username=? AND id=?", [u, ref]));
    if (kind === "hand") return !!(await tryGet("SELECT 1 AS x FROM hand_solutions WHERE username=? AND id=?", [u, ref]));
    if (kind === "video") {
      return !!(await tryGet(
        "SELECT 1 AS x FROM explain_videos WHERE id=? AND (username=? OR (visibility='public' AND status='ready'))",
        [ref, u],
      ));
    }
    return false;
  }

  router.get("/api/gate/me/collections/:id/items", auth, wrap(async (req, res) => {
    const c = await ownCollection(req);
    if (!c) return fail(res, 404, "Unknown collection");
    const u = user(req);
    const [qs, items] = await Promise.all([
      all(
        `SELECT s.question_id FROM gate_qstate s, json_each(s.collections) j WHERE s.username=? AND j.value=?
         ORDER BY s.last_at DESC`,
        [u, c.id],
      ),
      all("SELECT kind, ref, added_at FROM gate_collection_items WHERE collection_id=? AND username=? ORDER BY added_at DESC", [c.id, u]),
    ]);
    res.json({
      ok: true,
      items: [
        ...items.map((r) => ({ kind: r.kind, ref: r.ref, addedAt: Number(r.added_at) })),
        ...qs.map((r) => ({ kind: "question", ref: r.question_id, addedAt: null })),
      ],
    });
  }));

  router.post("/api/gate/me/collections/:id/items", auth, wrap(async (req, res) => {
    const c = await ownCollection(req);
    if (!c) return fail(res, 404, "Unknown collection");
    const u = user(req);
    const { kind, ref } = req.body || {};
    if (!ITEM_KINDS.has(kind)) return fail(res, 400, "kind must be question, note, highlight, hand or video");
    if (!(await itemExists(u, kind, ref))) return fail(res, 404, "Unknown item");
    if (kind === "question") {
      // Questions keep living in gate_qstate (saved, with their collections).
      await run(
        `INSERT INTO gate_qstate(username, question_id, bookmarked, collections) VALUES(?,?,1,json_array(?))
         ON CONFLICT(username, question_id) DO UPDATE SET bookmarked=1,
           collections = CASE WHEN EXISTS (SELECT 1 FROM json_each(gate_qstate.collections) j WHERE j.value=?)
             THEN gate_qstate.collections ELSE json_insert(COALESCE(gate_qstate.collections, '[]'), '$[#]', ?) END`,
        [u, ref, c.id, c.id, c.id],
      );
    } else {
      const n = await get("SELECT COUNT(*) AS n FROM gate_collection_items WHERE username=?", [u]);
      if (Number(n?.n) >= 5000) return fail(res, 400, "Collections hold at most 5,000 items");
      await run(
        `INSERT INTO gate_collection_items(collection_id, username, kind, ref, added_at) VALUES(?,?,?,?,?)
         ON CONFLICT(collection_id, kind, ref) DO NOTHING`,
        [c.id, u, kind, ref, Date.now()],
      );
    }
    res.json({ ok: true, item: { kind, ref } });
  }));

  router.delete("/api/gate/me/collections/:id/items", auth, wrap(async (req, res) => {
    const c = await ownCollection(req);
    if (!c) return fail(res, 404, "Unknown collection");
    const u = user(req);
    const kind = String(req.query.kind || "");
    const ref = String(req.query.ref || "");
    if (!ITEM_KINDS.has(kind) || !ref) return fail(res, 400, "kind and ref are required");
    let changes = 0;
    if (kind === "question") {
      const r = await run(
        `UPDATE gate_qstate SET collections =
           (SELECT COALESCE(json_group_array(j.value), '[]') FROM json_each(gate_qstate.collections) j WHERE j.value <> ?)
         WHERE username=? AND question_id=? AND EXISTS (SELECT 1 FROM json_each(gate_qstate.collections) j WHERE j.value = ?)`,
        [c.id, u, ref, c.id],
      );
      changes = r.changes;
    } else {
      const r = await run("DELETE FROM gate_collection_items WHERE collection_id=? AND username=? AND kind=? AND ref=?", [c.id, u, kind, ref]);
      changes = r.changes;
    }
    if (!changes) return fail(res, 404, "Not in this collection");
    res.json({ ok: true });
  }));

  router.post("/api/gate/me/collections", auth, wrap(async (req, res) => {
    const u = user(req);
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    if (!name || name.length > 40) return fail(res, 400, "Name must be 1–40 characters");
    const color = req.body?.color;
    if (color !== undefined && color !== null && (typeof color !== "string" || !/^(#[0-9a-f]{3,8}|[a-z-]{1,20})$/i.test(color))) {
      return fail(res, 400, "Invalid color");
    }
    const existing = await get(
      "SELECT COUNT(*) AS n, SUM(lower(name)=lower(?)) AS dup FROM gate_collections WHERE username=?",
      [name, u],
    );
    if (Number(existing?.n) >= 50) return fail(res, 400, "You can have at most 50 collections");
    if (Number(existing?.dup) > 0) return fail(res, 409, "A collection with that name already exists");
    const id = `c_${crypto.randomBytes(6).toString("hex")}`;
    await run("INSERT INTO gate_collections(id, username, name, color, created_at) VALUES(?,?,?,?,?)", [
      id, u, name, color || null, Date.now(),
    ]);
    res.json({ ok: true, collection: collectionShape({ id, name, color, count: 0 }) });
  }));

  router.delete("/api/gate/me/collections/:id", auth, wrap(async (req, res) => {
    const u = user(req);
    const id = cleanId(req.params.id);
    if (!id) return fail(res, 404, "Unknown collection");
    const [del] = await runBatch([
      ["DELETE FROM gate_collections WHERE id=? AND username=?", [id, u]],
      ["DELETE FROM gate_collection_items WHERE collection_id=? AND username=?", [id, u]],
      [
        `UPDATE gate_qstate SET collections =
           (SELECT COALESCE(json_group_array(j.value), '[]') FROM json_each(gate_qstate.collections) j WHERE j.value <> ?)
         WHERE username=? AND EXISTS (SELECT 1 FROM json_each(gate_qstate.collections) j WHERE j.value = ?)`,
        [id, u, id],
      ],
    ]);
    if (!del.changes) return fail(res, 404, "Unknown collection");
    res.json({ ok: true });
  }));

  /* Notes. */
  const noteShape = (r) => ({ questionId: r.question_id, text: r.text, updatedAt: Number(r.updated_at) });

  router.get("/api/gate/me/notes", auth, wrap(async (req, res) => {
    const rows = await all(
      "SELECT question_id, text, updated_at FROM gate_notes WHERE username=? ORDER BY updated_at DESC LIMIT 2000",
      [user(req)],
    );
    res.json({ ok: true, notes: rows.map(noteShape) });
  }));

  router.get("/api/gate/me/notes/:id", auth, wrap(async (req, res) => {
    const q = question(req.params.id);
    if (!q) return fail(res, 404, "Unknown question");
    const r = await get("SELECT question_id, text, updated_at FROM gate_notes WHERE username=? AND question_id=?", [user(req), q.id]);
    res.json({ ok: true, note: r ? noteShape(r) : null });
  }));

  router.put("/api/gate/me/notes/:id", auth, wrap(async (req, res) => {
    const q = question(req.params.id);
    if (!q) return fail(res, 404, "Unknown question");
    const text = req.body?.text;
    if (typeof text !== "string") return fail(res, 400, "text must be a string");
    if (text.length > 10000) return fail(res, 413, "Notes are limited to 10 000 characters");
    const now = Date.now();
    if (!text.trim()) {
      await run("DELETE FROM gate_notes WHERE username=? AND question_id=?", [user(req), q.id]);
    } else {
      await run(
        `INSERT INTO gate_notes(username, question_id, text, updated_at) VALUES(?,?,?,?)
         ON CONFLICT(username, question_id) DO UPDATE SET text=excluded.text, updated_at=excluded.updated_at`,
        [user(req), q.id, text, now],
      );
    }
    res.json({ ok: true, note: { questionId: q.id, text: text.trim() ? text : "", updatedAt: now } });
  }));

  /* Spaced-repetition queue (04 §3.7). Suspended questions never come up.
     `due` is capped by what is left of the member's daily maximum;
     `dueCount` is every question due. `?countOnly=1` answers just the counts
     (the GATE frame's "Review 18" label). */
  router.get("/api/gate/me/review", auth, wrap(async (req, res) => {
    const u = user(req);
    const today = isoDay();
    const dayStart = startOfDay(today);
    const countOnly = req.query.countOnly === "1" || req.query.countOnly === "true";
    const [settings, doneToday] = await Promise.all([
      readReviewSettings(u),
      get(
        `SELECT COUNT(*) AS n, SUM(outcome <> 'correct' OR grade = 1) AS forgot FROM gate_attempts
         WHERE username=? AND mode='review' AND created_at >= ?`,
        [u, dayStart],
      ),
    ]);
    const reviewedToday = Number(doneToday?.n) || 0;
    const left = Math.max(0, settings.maxPerDay - reviewedToday);
    if (countOnly) {
      const c = await get(
        "SELECT COUNT(*) AS n FROM gate_qstate WHERE username=? AND suspended=0 AND due IS NOT NULL AND due <= ?",
        [u, today],
      );
      const dueCount = Number(c?.n) || 0;
      return res.json({ ok: true, dueCount, available: Math.min(dueCount, left) });
    }
    const limit = Math.min(100, Math.max(1, Math.round(Number(req.query.limit)) || 20));
    const horizon = addDays(today, 14);
    const since30 = startOfDay(addDays(today, -30));
    const [rows, ret, suspended] = await Promise.all([
      all(
        `SELECT question_id, due FROM gate_qstate WHERE username=? AND suspended=0 AND due IS NOT NULL AND due <= ?
         ORDER BY due ASC, last_at ASC`,
        [u, horizon],
      ),
      // Retention: the share of review answers right over the last 30 days.
      get(
        `SELECT COUNT(*) AS n, SUM(outcome='correct' AND (grade IS NULL OR grade > 1)) AS c FROM gate_attempts
         WHERE username=? AND mode='review' AND created_at >= ? AND outcome IN ('correct','wrong','partial','revealed')`,
        [u, since30],
      ),
      get("SELECT COUNT(*) AS n FROM gate_qstate WHERE username=? AND suspended=1", [u]),
    ]);
    const upcoming = {};
    for (let i = 1; i <= 14; i++) upcoming[addDays(today, i)] = 0;
    const due = [];
    for (const r of rows) {
      if (r.due <= today) due.push(r.question_id);
      else if (upcoming[r.due] !== undefined) upcoming[r.due]++;
    }
    const retN = Number(ret?.n) || 0;
    const retC = Number(ret?.c) || 0;
    res.json({
      ok: true,
      due: due.slice(0, Math.min(limit, left)),
      dueCount: due.length,
      available: Math.min(due.length, left),
      upcoming,
      today: { reviewed: reviewedToday, forgotten: Number(doneToday?.forgot) || 0 },
      retention: { days: 30, answered: retN, right: retC, share: retN ? Math.round((retC / retN) * 1000) / 1000 : null },
      suspendedCount: Number(suspended?.n) || 0,
      settings,
    });
  }));

  router.get("/api/gate/me/review/settings", auth, wrap(async (req, res) => {
    res.json({ ok: true, settings: await readReviewSettings(user(req)) });
  }));

  router.put("/api/gate/me/review/settings", auth, wrap(async (req, res) => {
    const u = user(req);
    const { settings, error } = parseReviewSettings(req.body, await readReviewSettings(u));
    if (error) return fail(res, 400, error);
    await writeReviewSettings(u, settings);
    res.json({ ok: true, settings });
  }));

  /* Suspend (or bring back) and reset questions in the queue: one by its
     address, or several with { ids: [...] } (the "Browse due" list). */
  const reviewIds = (req) => {
    if (req.params.id !== undefined) return question(req.params.id) ? [req.params.id] : null;
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || !ids.length || ids.length > 200) return null;
    const uniq = [...new Set(ids)];
    return uniq.every((id) => question(id)) ? uniq : null;
  };
  const suspend = wrap(async (req, res) => {
    const ids = reviewIds(req);
    if (!ids) return fail(res, 404, "Unknown question");
    const on = req.body?.suspended === undefined ? true : req.body.suspended;
    if (typeof on !== "boolean") return fail(res, 400, "suspended must be a boolean");
    const u = user(req);
    await runBatch(ids.map((id) => [
      `INSERT INTO gate_qstate(username, question_id, suspended) VALUES(?,?,?)
       ON CONFLICT(username, question_id) DO UPDATE SET suspended=excluded.suspended`,
      [u, id, on ? 1 : 0],
    ]));
    res.json({ ok: true, ids, suspended: on });
  });
  // Reset: the question starts over (due today, ease and streak back to the
  // start) and is no longer suspended. Its answer history stays.
  const reset = wrap(async (req, res) => {
    const ids = reviewIds(req);
    if (!ids) return fail(res, 404, "Unknown question");
    const u = user(req);
    const today = isoDay();
    await runBatch(ids.map((id) => [
      `INSERT INTO gate_qstate(username, question_id, ease, interval_days, srs_streak, due, suspended) VALUES(?,?,2.5,0,0,?,0)
       ON CONFLICT(username, question_id) DO UPDATE SET ease=2.5, interval_days=0, srs_streak=0, due=excluded.due, suspended=0`,
      [u, id, today],
    ]));
    res.json({ ok: true, ids, review: reviewState({ due: today, interval_days: 0, ease: 2.5, srs_streak: 0 }) });
  });
  router.post("/api/gate/me/review/suspend", auth, suspend);
  router.post("/api/gate/me/review/reset", auth, reset);
  router.post("/api/gate/me/review/:id/suspend", auth, suspend);
  router.post("/api/gate/me/review/:id/reset", auth, reset);

  /* Community stats (public, cached ~5 min). */
  router.get("/api/gate/questions/:id/stats", wrap(async (req, res) => {
    const q = question(req.params.id);
    if (!q) return fail(res, 404, "Unknown question");
    res.json({ ok: true, stats: await questionStats(q) });
  }));

  router.get("/api/gate/questions/:id/similar", (req, res) => {
    const q = question(req.params.id);
    if (!q) return fail(res, 404, "Unknown question");
    res.json({ ok: true, ids: similarIds(q) });
  });

  /* Daily challenge (public): the same question for everyone on a day in India. */
  router.get("/api/gate/daily", wrap(async (req, res) => {
    const date = isoDay();
    const questionId = dailyQuestionId(date);
    if (!questionId) return fail(res, 404, "No questions available");
    const out = { ok: true, date, questionId };
    // Members' numbers (04 §3.1): for today's question, and yesterday's
    // share right for Home's line. Null under 20 members.
    const yDate = addDays(date, -1);
    const yId = dailyQuestionId(yDate);
    const [stats, yStats] = await Promise.all([questionCommunity(questionId), yId ? questionCommunity(yId) : null]);
    out.stats = stats;
    if (yStats) out.yesterday = { date: yDate, questionId: yId, members: yStats.members, rightShare: yStats.rightShare };
    const u = me();
    if (u) {
      const start = startOfDay(date);
      const r = await get(
        `SELECT 1 AS hit FROM gate_attempts WHERE username=? AND question_id=? AND created_at >= ? AND created_at < ?
           AND outcome IN ${OUTCOMES_ANSWERED} LIMIT 1`,
        [u, questionId, start, start + DAY_MS],
      );
      out.solvedToday = !!r;
    }
    res.json(out);
  }));

  /* Custom / sectional tests. */
  async function testInputs(u, config, counting = false) {
    const needState = counting || (config.focus && config.focus !== "any") || !!config.source;
    const [stateRows, diffMap, shares] = await Promise.all([
      needState ? all("SELECT question_id, outcome, attempts, correct, bookmarked FROM gate_qstate WHERE username=?", [u]) : [],
      config.difficulty ? difficultyMap() : new Map(),
      rightShareMap().catch(() => new Map()), // without them only the "right" filter is empty
    ]);
    const qstate = new Map(stateRows.map((r) => [r.question_id, { outcome: r.outcome, attempts: Number(r.attempts) || 0, correct: Number(r.correct) || 0, saved: !!Number(r.bookmarked) }]));
    return { qstate, diffMap, shares };
  }

  /* The builder's live numbers, without making a test: how many questions the
     filters leave ("from 312 matching"), how many each subject and topic has
     under the other filters, and what the asked size would give. */
  router.post("/api/gate/tests/preview", auth, attemptLimit, wrap(async (req, res) => {
    const { config, error } = parseTestConfig(req.body, { preview: true });
    if (error) return fail(res, 400, error);
    const { bank } = bankViews();
    const { qstate, diffMap, shares } = await testInputs(user(req), config, true);
    const pool = matchingPool(config, qstate, diffMap, shares);
    const one = pool.filter((q) => questionMarks(q) === 1).length;
    const { subject: bySubject, topic: byTopic, ...byFilter } = filterCounts(config, qstate, diffMap, shares);
    const out = { ok: true, matching: pool.length, oneMark: one, twoMark: pool.length - one, bySubject, byTopic, byFilter };
    // What the page may offer: our mocks once there are any, the "members got
    // it right" bands once some questions have enough answers.
    out.mockQuestions = config.exam === "DA" ? 0 : bank.mockQuestions.length;
    out.rated = shares.size;
    if (config.marks || config.count) {
      const picked = pickQuestions(config, qstate, diffMap, shares);
      out.picked = { questions: picked.length, marks: marksOf(picked) };
      // One draw's marks per subject and topic: what the mix will be like (starting draws again).
      out.mix = {};
      for (const q of picked) out.mix[`${q.subject}/${q.topic || ""}`] = (out.mix[`${q.subject}/${q.topic || ""}`] || 0) + questionMarks(q);
    }
    res.json(out);
  }));

  router.post("/api/gate/tests", auth, testLimit, wrap(async (req, res) => {
    const u = user(req);
    const { config, error } = parseTestConfig(req.body);
    if (error) return fail(res, 400, error);
    const { qstate, diffMap, shares } = await testInputs(u, config);
    const chosen = pickQuestions(config, qstate, diffMap, shares);
    if (!chosen.length) return fail(res, 400, "No questions match these filters");
    const ids = chosen.map((q) => q.id);
    if (config.marks) config.count = ids.length;
    const id = `t_${crypto.randomBytes(8).toString("hex")}`;
    const title = config.title || `Custom test · ${ids.length} questions`;
    const createdAt = Date.now();
    await run(
      `INSERT INTO gate_tests(id, username, title, config, question_ids, qset, created_at) VALUES(?,?,?,?,?,?,?)`,
      [id, u, title, JSON.stringify(config), JSON.stringify(ids), qsetOf(ids), createdAt],
    );
    res.json({ ok: true, test: { id, title, config, questionIds: ids, createdAt } });
  }));

  router.get("/api/gate/tests/:id", auth, wrap(async (req, res) => {
    const id = req.params.id;
    if (!TEST_ID_RE.test(id)) return fail(res, 404, "Test not found");
    const row = await get("SELECT * FROM gate_tests WHERE id=? AND username=?", [id, user(req)]);
    if (!row) return fail(res, 404, "Test not found");
    const t = testShape(row);
    // Keep the percentile current as other people submit the same set.
    if (t.result && row.score !== null) t.result.percentile = await percentileFor(row.qset, row.id, Number(row.score));
    res.json({ ok: true, test: t });
  }));

  router.post("/api/gate/tests/:id/submit", auth, testLimit, wrap(async (req, res) => {
    const u = user(req);
    const id = req.params.id;
    if (!TEST_ID_RE.test(id)) return fail(res, 404, "Test not found");
    const { responses = {}, timeMs = {} } = req.body || {};
    if (!isPlainObject(responses) || !isPlainObject(timeMs)) return fail(res, 400, "responses and timeMs must be objects");
    const row = await get("SELECT * FROM gate_tests WHERE id=? AND username=?", [id, u]);
    if (!row) return fail(res, 404, "Test not found");
    if (row.submitted_at) return fail(res, 409, "This test was already submitted");
    const config = parseJson(row.config, {});
    const ids = parseJson(row.question_ids, []);
    const negative = config.negativeMarking !== false;
    const { bank } = bankViews();

    const items = [];
    const graded = [];
    const subj = new Map();
    let score = 0;
    let maxScore = 0;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    let totalTime = 0;
    for (const qid of ids) {
      const q = bank.byId.get(qid);
      if (!q) continue;
      const resp = Object.prototype.hasOwnProperty.call(responses, qid) ? responses[qid] : null;
      if (!validResponse(resp)) return fail(res, 400, `Invalid response for ${qid}`);
      const t = Math.max(0, Math.min(Math.round(Number(timeMs[qid]) || 0), 4 * 3600 * 1000));
      const g = gradeQuestion(q, resp);
      let marks = g.marks;
      if (!negative && marks < 0) marks = 0;
      maxScore += g.max;
      score += marks;
      totalTime += t;
      const outcome = !g.attempted ? "skipped" : g.correct ? "correct" : "wrong";
      if (outcome === "correct") correct++;
      else if (outcome === "wrong") wrong++;
      else skipped++;
      items.push({ questionId: qid, outcome, marks: round2(marks), timeMs: t });
      if (g.attempted) {
        graded.push({ q, response: resp, grade: g, timeMs: t, mode: "test", testId: id });
        const s = q.subject || "unknown";
        if (!subj.has(s)) subj.set(s, emptyAgg());
        addAgg(subj.get(s), { n: 1, c: g.correct ? 1 : 0, t, g: marks > 0 ? marks : 0, l: marks < 0 ? -marks : 0 });
      }
    }
    score = round2(score);
    const result = {
      score,
      maxScore: round2(maxScore),
      correct,
      wrong,
      skipped,
      timeMs: totalTime,
      items,
      bySubject: [...subj.entries()].map(([s, a]) => subjectStat(s, a)).sort((a, b) => b.attempted - a.attempted),
      percentile: await percentileFor(row.qset, id, score),
    };
    const upd = await run(
      "UPDATE gate_tests SET submitted_at=?, result=?, score=? WHERE id=? AND username=? AND submitted_at IS NULL",
      [Date.now(), JSON.stringify(result), score, id, u],
    );
    if (!upd.changes) return fail(res, 409, "This test was already submitted");
    if (graded.length) await recordAttempts(u, graded, { negativeMarking: negative });
    res.json({ ok: true, result });
  }));

  router.get("/api/gate/me/tests", auth, wrap(async (req, res) => {
    const rows = await all("SELECT * FROM gate_tests WHERE username=? ORDER BY created_at DESC LIMIT 200", [user(req)]);
    // The list leaves out mirrored states (up to 64 KB each); GET /tests/:id has it.
    res.json({ ok: true, tests: rows.map((r) => testShape({ ...r, state: null })) });
  }));

  /* Study plan. */
  router.get("/api/gate/me/plan", auth, wrap(async (req, res) => {
    const r = await get("SELECT plan FROM gate_plans WHERE username=?", [user(req)]);
    res.json({ ok: true, plan: r ? parseJson(r.plan, null) : null });
  }));

  router.put("/api/gate/me/plan", auth, wrap(async (req, res) => {
    const saved = await get("SELECT plan FROM gate_plans WHERE username=?", [user(req)]);
    const { plan, error } = parsePlan(req.body, saved ? parseJson(saved.plan, null) : null);
    if (error) return fail(res, 400, error);
    await run(
      `INSERT INTO gate_plans(username, plan, updated_at) VALUES(?,?,?)
       ON CONFLICT(username) DO UPDATE SET plan=excluded.plan, updated_at=excluded.updated_at`,
      [user(req), JSON.stringify(plan), Date.now()],
    );
    res.json({ ok: true, plan });
  }));

  /* Leaderboard (public; 04 §3.13). ?board=marks|consistent, ?period=
     week|month|all (marks only; "consistent" is always the last 90 days),
     ?scope=everyone|friends|college. Members appear with 20 graded answers
     in the period; `you` is always there for a signed-in member, with how
     many answers they still need. Every ranked member for a board and period
     is shared by all visitors and cached (10 min; 5 min after new attempts). */
  router.get("/api/gate/leaderboard", wrap(async (req, res) => {
    const q = req.query;
    for (const [k, list] of [["board", BOARDS], ["period", PERIODS], ["scope", SCOPES]]) {
      if (q[k] !== undefined && !list.includes(q[k])) return fail(res, 400, `${k} must be one of ${list.join(", ")}`);
    }
    const board = q.board || "marks";
    const period = board === "consistent" ? "90d" : q.period || "week";
    const scope = q.scope || "everyone";
    const u = me();
    if (scope !== "everyone" && !u) return fail(res, 401, "Sign in to see this board");
    const now = Date.now();
    const since = period === "week" ? now - 7 * DAY_MS : period === "month" ? now - 30 * DAY_MS : period === "90d" ? now - CONSISTENT_DAYS * DAY_MS : 0;
    const all_ = await gateBoardCache.get(`${board}:${period}`, async () => {
      const rows = await all(
        `WITH agg AS (
           SELECT username, COUNT(*) AS attempted, SUM(outcome='correct') AS correct,
                  SUM(CASE WHEN marks > 0 THEN marks ELSE 0 END) AS score,
                  COUNT(DISTINCT date(created_at / 1000, 'unixepoch', ${IST_SQL})) AS days
           FROM gate_attempts WHERE created_at >= ? AND outcome IN ${OUTCOMES_ANSWERED}
           GROUP BY username
         )
         SELECT a.username, a.attempted, a.correct, a.score, a.days, u.display_name, u.avatar, u.avatar_url
         FROM agg a LEFT JOIN users u ON u.username = a.username`,
        [since],
      );
      return rows.map((r) => ({
        username: r.username,
        attempted: Number(r.attempted) || 0,
        correct: Number(r.correct) || 0,
        score: round2(Number(r.score) || 0),
        activeDays: Number(r.days) || 0,
        displayName: r.display_name || undefined,
        avatar: r.avatar_url || r.avatar || undefined,
      }));
    });

    let members = null;
    let collegeSet = true;
    if (scope === "friends") {
      const fr = await all(
        `SELECT CASE WHEN from_user=? THEN to_user ELSE from_user END AS f FROM friendships
         WHERE (from_user=? OR to_user=?) AND status='accepted'`,
        [u, u, u],
      );
      members = new Set([u, ...fr.map((r) => r.f)]);
    } else if (scope === "college") {
      // Profiles do not carry a college yet: the board is empty and says so.
      members = new Set();
      collegeSet = false;
    }
    // Settings → Privacy "Show me on leaderboards" (06 E5): the same rule as
    // onBoardsSql in src/member-privacy.js, read fresh so a change shows at once.
    const off = new Set((await all("SELECT username FROM settings WHERE key = 'show_on_boards' AND value = '0'")).map((r) => r.username));
    const { rows, you, eligible } = rankBoard(all_, { board, members, you: u || null, off });
    const shape = (r) => {
      const row = {
        username: r.username,
        attempted: r.attempted,
        correct: r.correct,
        accuracy: pct(r.correct, r.attempted),
        score: r.score,
        activeDays: r.activeDays,
        rank: r.rank,
      };
      if (r.displayName) row.displayName = r.displayName;
      if (r.avatar) row.avatar = r.avatar;
      return row;
    };
    const out = {
      ok: true,
      board,
      period,
      scope,
      rule: { minAnswers: LEADERBOARD_MIN_ANSWERS, ...(board === "consistent" ? { days: CONSISTENT_DAYS } : {}) },
      eligible,
      rows: rows.map(shape),
    };
    if (scope === "college") out.collegeSet = collegeSet;
    if (you) {
      out.you = you.offBoards
        ? { ...shape(you), eligible: false, offBoards: true }
        : { ...shape(you), eligible: you.eligible, ...(you.eligible ? {} : { needed: you.needed }) };
      // The older page reads `me` (only when ranked).
      if (you.eligible) out.me = shape(you);
    }
    res.json(out);
  }));

  /* Members' median share right per subject and topic (public, hourly; only
     groups with 30 members; 04 §3.8). */
  router.get("/api/gate/medians", wrap(async (req, res) => {
    const exam = req.query.exam === "CSE" || req.query.exam === "DA" ? req.query.exam : null;
    if (req.query.exam !== undefined && !exam) return fail(res, 400, "exam must be CSE or DA");
    res.json({ ok: true, ...(await membersMedians(exam)) });
  }));

  /* Subject weightage over the years (public, computed once from the bank). */
  router.get("/api/gate/trends", (req, res) => {
    const exam = req.query.exam === "DA" ? "DA" : "CSE";
    res.json({ ok: true, trends: trendsFor(exam) });
  });

  return router;
}

module.exports = { createGateMeRouter, difficultyOf, streakFromDays, pickQuestions, parseTestConfig, parsePlan, matchingPool, filterCounts, dailyQuestionId };
