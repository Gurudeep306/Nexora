/*
 * Grading a whole GATE paper — shared by the legacy one-shot evaluator
 * (POST /api/gate/evaluate) and server-kept paper attempts
 * (POST /api/gate/attempts/:attemptId/submit, src/routes/gate-papers.js).
 *
 * Pure: no database, no request. Each question is graded by
 * src/gate/grade.js, the one grading implementation on the site.
 *
 * `timeSpent` is seconds per question id, as the exam console counts it.
 */
const { gradeQuestion } = require("./grade");

const fix2 = (n) => Number(n.toFixed(2));

/**
 * @param {object[]} questions  the paper's questions, in paper order
 * @param {object} responses    question id → response
 * @param {object} timeSpent    question id → seconds
 * @returns {{ summary: object, graded: object[] }} `summary` is the
 *   evaluation (no rank or score estimate); `graded` lists the attempted
 *   questions for recordAttempts.
 */
function evaluatePaper(questions, responses = {}, timeSpent = {}) {
  const resp = responses && typeof responses === "object" ? responses : {};
  const times = timeSpent && typeof timeSpent === "object" ? timeSpent : {};
  let totalScore = 0;
  let maxMarks = 0;
  let positiveMarks = 0;
  let negativeMarks = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  const blank = () => ({ score: 0, max: 0, correct: 0, incorrect: 0, unattempted: 0 });
  const sectionStats = { ga: blank(), subject: blank() };
  const subjectStats = {};
  const graded = [];

  const evaluationDetails = questions.map((q) => {
    const qMarks = q.marks != null ? q.marks : 1;
    maxMarks += qMarks;
    const secKey = q.section === "ga" ? "ga" : "subject";
    sectionStats[secKey].max += qMarks;
    if (!subjectStats[q.subject]) subjectStats[q.subject] = blank();
    subjectStats[q.subject].max += qMarks;

    const userAns = Object.prototype.hasOwnProperty.call(resp, q.id) ? resp[q.id] : undefined;
    const rawTime = Number(times[q.id]);
    const time = Number.isFinite(rawTime) && rawTime > 0 ? rawTime : 0;
    const g = gradeQuestion(q, userAns);
    if (g.attempted) graded.push({ q, response: userAns, grade: g, timeMs: Math.round(time * 1000) });

    if (!g.attempted) {
      unattemptedCount++;
      sectionStats[secKey].unattempted++;
      subjectStats[q.subject].unattempted++;
    } else if (g.correct) {
      correctCount++;
      positiveMarks += qMarks;
      sectionStats[secKey].correct++;
      subjectStats[q.subject].correct++;
    } else {
      incorrectCount++;
      if (g.marks < 0) negativeMarks += Math.abs(g.marks);
      sectionStats[secKey].incorrect++;
      subjectStats[q.subject].incorrect++;
    }
    totalScore += g.marks;
    sectionStats[secKey].score += g.marks;
    subjectStats[q.subject].score += g.marks;

    return {
      id: q.id,
      number: q.number,
      section: q.section,
      subject: q.subject,
      topic: q.topic,
      type: q.type,
      marks: qMarks,
      userAnswer: userAns,
      officialAnswer: q.answer,
      isAttempted: g.attempted,
      isCorrect: g.correct,
      marksAwarded: fix2(g.marks),
      timeSpentSeconds: time,
    };
  });

  sectionStats.ga.score = fix2(sectionStats.ga.score);
  sectionStats.subject.score = fix2(sectionStats.subject.score);
  for (const k of Object.keys(subjectStats)) {
    const s = subjectStats[k];
    s.score = fix2(s.score);
    const att = s.correct + s.incorrect;
    s.accuracy = att > 0 ? Math.round((s.correct / att) * 100) : 0;
  }
  const totalAttempted = correctCount + incorrectCount;
  return {
    summary: {
      totalScore: Math.max(0, fix2(totalScore)),
      maxMarks,
      positiveMarks: fix2(positiveMarks),
      negativeMarks: fix2(negativeMarks),
      accuracy: totalAttempted > 0 ? Math.round((correctCount / totalAttempted) * 100) : 0,
      attemptedCount: totalAttempted,
      unattemptedCount,
      correctCount,
      incorrectCount,
      sectionStats,
      subjectStats,
      evaluationDetails,
    },
    graded,
  };
}

/** Members who must have sat a paper before a rank among them is shown. */
const RANK_MIN_MEMBERS = 30;

/**
 * Rank of `score` among members' best scores on one paper, or null while
 * fewer than RANK_MIN_MEMBERS members have sat it (04 §3.6: never a rank
 * without its count, never under 30).
 * @param {number[]} bestScores  each member's best score (this member included)
 */
function rankAmongMembers(score, bestScores) {
  const of = bestScores.length;
  if (of < RANK_MIN_MEMBERS) return null;
  const above = bestScores.filter((s) => s > score).length;
  return { position: above + 1, of };
}

/**
 * Members' median seconds per question on one paper (04 §3.6, the Time
 * view's members' line): one time map per member (their latest submitted
 * attempt), and a question is listed only when RANK_MIN_MEMBERS members
 * spent time on it.
 * @param {Array<Record<string, number>>} timeMaps  question id → seconds
 * @returns {Record<string, number>}
 */
function membersMedianTimes(timeMaps) {
  const per = new Map();
  for (const m of timeMaps) {
    if (!m || typeof m !== "object") continue;
    for (const [id, t] of Object.entries(m)) {
      const n = Number(t);
      if (!Number.isFinite(n) || n <= 0) continue;
      if (!per.has(id)) per.set(id, []);
      per.get(id).push(n);
    }
  }
  const out = {};
  for (const [id, list] of per) {
    if (list.length < RANK_MIN_MEMBERS) continue;
    list.sort((a, b) => a - b);
    const m = list.length >> 1;
    out[id] = Math.round(list.length % 2 ? list[m] : (list[m - 1] + list[m]) / 2);
  }
  return out;
}

module.exports = { evaluatePaper, rankAmongMembers, membersMedianTimes, RANK_MIN_MEMBERS };
