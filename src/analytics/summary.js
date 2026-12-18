// Analytics in a sentence, four numbers and a few tables
// (docs/redesign/04-practice-gate.md §4.2). Pure: the route reads the rows,
// this shapes them, so every number here is tested without a database.
//
// Removed on purpose (D26): total XP, streak, consistency %, daily pace and
// "next level". Rating is not here: the site computes no member rating today
// (04 §4.0, open question 1), so nothing is invented.

const DAY = 24 * 60 * 60 * 1000;
const IST_MS = 5.5 * 60 * 60 * 1000;
const PERIODS = { "4w": 28, year: 365, all: null };
const BANDS = [
  [800, 1199],
  [1200, 1599],
  [1600, 1999],
  [2000, 2399],
  [2400, Infinity],
];

const isoDay = (t) => new Date(t).toISOString().slice(0, 10);
const dayOf = (s) => (s ? String(s).slice(0, 10) : "");

function parseTags(t) {
  if (Array.isArray(t)) return t.map(String).filter(Boolean);
  try {
    const v = JSON.parse(t || "[]");
    return Array.isArray(v) ? v.map(String).filter(Boolean) : [];
  } catch {
    return [];
  }
}

/** The band a rating falls in ("800–1199"), "Below 800", or "Unrated". */
function bandOf(rating) {
  const r = Number(rating) || 0;
  if (r <= 0) return "Unrated";
  if (r < 800) return "Below 800";
  for (const [lo, hi] of BANDS) if (r <= hi) return hi === Infinity ? `${lo}+` : `${lo}–${hi}`;
  return "Unrated";
}

/** Monday (UTC) of the week holding `day` (YYYY-MM-DD). */
function weekOf(day) {
  const d = new Date(`${day}T00:00:00Z`);
  const back = (d.getUTCDay() + 6) % 7;
  return isoDay(d.getTime() - back * DAY);
}

const normPeriod = (p) => (Object.hasOwn(PERIODS, p) ? p : "4w");

/**
 * Summarise one member's practice.
 *   solves:      [{ solvedAt, tags, rating, attempts }]  every solved problem (all time)
 *   submissions: [{ at, verdict, tags }]                  judged submissions (all time or ≥ the period)
 *   activeDays:  ["YYYY-MM-DD", …]                        days with any judged work
 *   anyJudged:   true when the member has ever had a judged submission
 *                (defaults to submissions.length > 0)
 *   period:      "4w" | "year" | "all"
 *   today:       a time in the member's last day (tests pass one)
 */
function summarize({ solves = [], submissions = [], activeDays = [], anyJudged } = {}, { period = "4w", today = Date.now() } = {}) {
  period = normPeriod(period);
  const end = isoDay(today);
  const len = PERIODS[period];
  const firstActive = [...activeDays.map(dayOf), ...solves.map((s) => dayOf(s.solvedAt))].filter(Boolean).sort()[0] || end;
  const start = len ? isoDay(new Date(`${end}T00:00:00Z`).getTime() - (len - 1) * DAY) : firstActive;
  const prevStart = len ? isoDay(new Date(`${start}T00:00:00Z`).getTime() - len * DAY) : null;
  const inPeriod = (d) => d >= start && d <= end;

  const solvedAll = solves.filter((s) => dayOf(s.solvedAt));
  const solved = solvedAll.filter((s) => inPeriod(dayOf(s.solvedAt)));
  const subs = submissions.filter((s) => inPeriod(dayOf(s.at)));
  const accepted = subs.filter((s) => s.verdict === "AC").length;
  const days = [...new Set(activeDays.map(dayOf).filter(inPeriod))];
  const periodDays = Math.round((new Date(`${end}T00:00:00Z`) - new Date(`${start}T00:00:00Z`)) / DAY) + 1;

  const empty = solvedAll.length === 0 && !(anyJudged ?? submissions.length > 0);
  const previous = prevStart ? solvedAll.filter((s) => dayOf(s.solvedAt) >= prevStart && dayOf(s.solvedAt) < start).length : null;

  // By topic: solves, attempts per solve, accuracy and attempts lost (not AC).
  const topics = new Map();
  const topic = (t) => {
    if (!topics.has(t)) topics.set(t, { topic: t, solved: 0, attempts: 0, submissions: 0, accepted: 0, lost: 0 });
    return topics.get(t);
  };
  for (const s of solved) {
    for (const t of parseTags(s.tags)) {
      const row = topic(t);
      row.solved++;
      row.attempts += Math.max(1, Number(s.attempts) || 1);
    }
  }
  for (const s of subs) {
    for (const t of parseTags(s.tags)) {
      const row = topic(t);
      row.submissions++;
      if (s.verdict === "AC") row.accepted++;
      else row.lost++;
    }
  }
  const byTopic = [...topics.values()]
    .map((r) => ({
      topic: r.topic,
      solved: r.solved,
      attemptsPerSolve: r.solved ? Math.round((r.attempts / r.solved) * 10) / 10 : null,
      accuracy: r.submissions ? Math.round((r.accepted / r.submissions) * 100) : null,
      lost: r.lost,
    }))
    .sort((a, b) => b.solved - a.solved || b.lost - a.lost || a.topic.localeCompare(b.topic));

  // By difficulty band (rated problems only, in band order; "Unrated" last).
  const bands = new Map();
  for (const s of solved) {
    const b = bandOf(s.rating);
    const row = bands.get(b) || { band: b, solved: 0, attempts: 0 };
    row.solved++;
    row.attempts += Math.max(1, Number(s.attempts) || 1);
    bands.set(b, row);
  }
  const order = ["Below 800", ...BANDS.map(([lo, hi]) => (hi === Infinity ? `${lo}+` : `${lo}–${hi}`)), "Unrated"];
  const byBand = order
    .filter((b) => bands.has(b))
    .map((b) => {
      const r = bands.get(b);
      return { band: b, solved: r.solved, attemptsPerSolve: Math.round((r.attempts / r.solved) * 10) / 10 };
    });

  // Weekly solves, the last 12 weeks (always 12 bars, oldest first), whatever the period.
  const lastMonday = weekOf(end);
  const weeks = [];
  for (let i = 11; i >= 0; i--) weeks.push({ week: isoDay(new Date(`${lastMonday}T00:00:00Z`).getTime() - i * 7 * DAY), solved: 0 });
  const weekIdx = new Map(weeks.map((w, i) => [w.week, i]));
  for (const s of solvedAll) {
    const i = weekIdx.get(weekOf(dayOf(s.solvedAt)));
    if (i !== undefined) weeks[i].solved++;
  }

  // Where attempts go: judged runs by verdict, in a fixed order (others grouped).
  const VERDICTS = ["AC", "WA", "TLE", "RE", "CE", "MLE"];
  const verdicts = new Map();
  for (const s of subs) {
    const v = VERDICTS.includes(String(s.verdict)) ? String(s.verdict) : "other";
    verdicts.set(v, (verdicts.get(v) || 0) + 1);
  }
  const byVerdict = [...VERDICTS, "other"].filter((v) => verdicts.has(v)).map((v) => ({ verdict: v, count: verdicts.get(v) }));

  // Languages: judged runs and accepted runs per language, most used first.
  const langs = new Map();
  for (const s of subs) {
    const l = String(s.language || "").trim().toLowerCase();
    if (!l) continue;
    const row = langs.get(l) || { language: l, runs: 0, accepted: 0 };
    row.runs++;
    if (s.verdict === "AC") row.accepted++;
    langs.set(l, row);
  }
  const byLanguage = [...langs.values()].sort((a, b) => b.runs - a.runs || a.language.localeCompare(b.language)).slice(0, 8);

  // When you solve: accepted runs by hour of the day in India time (UTC+5:30).
  const byHour = Array.from({ length: 24 }, (_, hour) => ({ hour, accepted: 0 }));
  for (const s of subs) {
    if (s.verdict !== "AC") continue;
    const t = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(String(s.at)) ? s.at : `${String(s.at).replace(" ", "T")}Z`);
    if (!Number.isFinite(t)) continue;
    byHour[new Date(t + IST_MS).getUTCHours()].accepted++;
  }

  const numbers = {
    solved: solved.length,
    solvedChange: previous === null ? null : solved.length - previous,
    accuracy: subs.length ? Math.round((accepted / subs.length) * 100) : null,
    judged: subs.length,
    activeDays: days.length,
    periodDays,
  };
  return {
    period,
    from: start,
    to: end,
    empty,
    sentence: sentenceFor({ period, empty, numbers, byTopic }),
    numbers,
    byTopic,
    byBand,
    weekly: weeks,
    byVerdict,
    byLanguage,
    byHour,
  };
}

const PERIOD_WORDS = { "4w": "These 4 weeks", year: "This year", all: "So far" };

/**
 * One or two plain sentences. Only facts the numbers hold: "mostly <topic>"
 * when one topic has at least a third of the solves, and where attempts are
 * lost when one topic has at least 3 wrong submissions.
 */
function sentenceFor({ period, empty, numbers, byTopic }) {
  if (empty) return "Analytics start after your first judged solve.";
  const head = PERIOD_WORDS[period] || PERIOD_WORDS["4w"];
  const n = numbers.solved;
  const parts = [];
  if (n === 0) parts.push(`${head}: no solves yet.`);
  else {
    const top = byTopic.filter((t) => t.solved > 0)[0];
    const mostly = top && top.solved * 3 >= n && n >= 3 ? `, mostly ${top.topic}` : "";
    parts.push(`${head}: ${n} ${n === 1 ? "solve" : "solves"}${mostly}.`);
  }
  const worst = byTopic.slice().sort((a, b) => b.lost - a.lost || a.topic.localeCompare(b.topic))[0];
  if (worst && worst.lost >= 3) parts.push(`${capital(worst.topic)} problems are where you lose the most attempts.`);
  return parts.join(" ");
}

const capital = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** "Active 5 of the last 7 days" — days with judged work in the last `n` days. */
function activeInLast(activeDays, n = 7, today = Date.now()) {
  const end = isoDay(today);
  const start = isoDay(new Date(`${end}T00:00:00Z`).getTime() - (n - 1) * DAY);
  const set = new Set(activeDays.map(dayOf).filter((d) => d >= start && d <= end));
  return { active: set.size, of: n };
}

module.exports = { PERIODS, bandOf, weekOf, parseTags, summarize, sentenceFor, activeInLast };
