/*
 * Community numbers for the GATE pages (04 §3.1, §3.2, §3.8): how many
 * members got a question right, how long they took, and members' medians per
 * subject and topic. Every number is real and comes with how many members it
 * stands for; below a floor the number is null, never a guess.
 *
 * A member counts once per question: their first answer (later retries of a
 * question they have seen are not "getting it right").
 */
const { all } = require("../db");
const { sharedCache } = require("../shared-cache");

const HOUR_MS = 60 * 60 * 1000;
/** Answers (members) a question needs before its share right is shown. */
const RIGHTSHARE_MIN = 20;
/** Members a subject or topic needs before its median is shown. */
const MEDIAN_MIN_MEMBERS = 30;
/** Answers a member needs in a subject / topic to count (AGENTS.md: 5 and 3). */
const SUBJECT_MIN_ANSWERS = 5;
const TOPIC_MIN_ANSWERS = 3;
const ANSWERED = "('correct','wrong','partial')";

const round3 = (n) => Math.round(n * 1000) / 1000;

function median(values) {
  if (!values.length) return null;
  const s = values.slice().sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/* Each member's first answer to each question (the window keeps one row). */
const FIRST_ANSWERS = (where) => `
  SELECT question_id, username, outcome, time_ms FROM (
    SELECT question_id, username, outcome, time_ms,
           ROW_NUMBER() OVER (PARTITION BY question_id, username ORDER BY created_at, id) AS rn
    FROM gate_attempts WHERE outcome IN ${ANSWERED}${where ? ` AND ${where}` : ""}
  ) WHERE rn = 1`;

// Hourly: these move slowly and aggregate the whole attempts table.
const shareCache = sharedCache({ name: "gate-rightshare", ttlMs: HOUR_MS });
const medianCache = sharedCache({ name: "gate-medians", ttlMs: HOUR_MS, max: 10 });
// One question's numbers: short-lived, refreshed soon after new answers.
const questionCache = sharedCache({
  name: "gate-question-community",
  ttlMs: 10 * 60 * 1000,
  minAgeMs: 60 * 1000,
  tables: ["gate_attempts"],
  max: 50,
});

/**
 * question id → share of members right on their first answer (0–1), for
 * questions with at least RIGHTSHARE_MIN members. Cached for an hour.
 * @returns {Promise<Map<string, number>>}
 */
function rightShareMap() {
  return shareCache.get("all", async () => {
    const rows = await all(
      `SELECT question_id, COUNT(*) AS n, SUM(outcome='correct') AS c FROM (${FIRST_ANSWERS("")})
       GROUP BY question_id HAVING COUNT(*) >= ?`,
      [RIGHTSHARE_MIN],
    );
    return new Map(rows.map((r) => [r.question_id, round3((Number(r.c) || 0) / Number(r.n))]));
  });
}

/**
 * One question's numbers: members who answered it, the share right and the
 * median seconds on their first answer (both null under RIGHTSHARE_MIN).
 * @returns {Promise<{ members: number, rightShare: number|null, medianSeconds: number|null }>}
 */
function questionCommunity(questionId) {
  return questionCache.get(questionId, async () => {
    const rows = await all(FIRST_ANSWERS("question_id = ?"), [questionId]);
    const members = rows.length;
    if (members < RIGHTSHARE_MIN) return { members, rightShare: null, medianSeconds: null };
    const right = rows.filter((r) => r.outcome === "correct").length;
    const times = rows.map((r) => Number(r.time_ms) || 0).filter((t) => t > 0);
    const med = median(times);
    return { members, rightShare: round3(right / members), medianSeconds: med === null ? null : Math.round(med / 1000) };
  });
}

/** The exams an `exam` filter covers (IT papers sit inside CSE). */
function examsOf(exam) {
  if (exam === "CSE") return ["CSE", "IT"];
  if (exam === "DA") return ["DA"];
  return null;
}

/**
 * Members' median share right per subject and per topic, from every answer
 * (as the member's own summary counts it). A member counts in a subject with
 * SUBJECT_MIN_ANSWERS answers and in a topic with TOPIC_MIN_ANSWERS; a group
 * is listed only with MEDIAN_MIN_MEMBERS members. Cached for an hour.
 * @param {"CSE"|"DA"|null} exam
 */
function membersMedians(exam) {
  const key = exam || "all";
  return medianCache.get(key, async () => {
    const exams = examsOf(exam);
    const where = exams ? ` AND exam IN (${exams.map(() => "?").join(",")})` : "";
    const rows = await all(
      `SELECT username, subject, topic, COUNT(*) AS n, SUM(outcome='correct') AS c FROM gate_attempts
       WHERE outcome IN ${ANSWERED} AND subject IS NOT NULL${where}
       GROUP BY username, subject, topic`,
      exams || [],
    );
    const bySubjectUser = new Map(); // subject → username → { n, c }
    const byTopic = new Map(); // "subject/topic" → shares[]
    for (const r of rows) {
      const n = Number(r.n) || 0;
      const c = Number(r.c) || 0;
      if (!bySubjectUser.has(r.subject)) bySubjectUser.set(r.subject, new Map());
      const users = bySubjectUser.get(r.subject);
      const u = users.get(r.username) || { n: 0, c: 0 };
      u.n += n;
      u.c += c;
      users.set(r.username, u);
      if (r.topic && n >= TOPIC_MIN_ANSWERS) {
        const k = `${r.subject}/${r.topic}`;
        if (!byTopic.has(k)) byTopic.set(k, []);
        byTopic.get(k).push(c / n);
      }
    }
    const subjects = {};
    for (const [subject, users] of bySubjectUser) {
      const shares = [...users.values()].filter((u) => u.n >= SUBJECT_MIN_ANSWERS).map((u) => u.c / u.n);
      if (shares.length >= MEDIAN_MIN_MEMBERS) subjects[subject] = { members: shares.length, rightShare: round3(median(shares)) };
    }
    const topics = {};
    for (const [k, shares] of byTopic) {
      if (shares.length >= MEDIAN_MIN_MEMBERS) topics[k] = { members: shares.length, rightShare: round3(median(shares)) };
    }
    return { exam: exam || null, minMembers: MEDIAN_MIN_MEMBERS, computedAt: Date.now(), subjects, topics };
  });
}

/** Drop the caches (tests). */
function clearCommunityCaches() {
  shareCache.clear();
  medianCache.clear();
  questionCache.clear();
}

module.exports = {
  rightShareMap,
  questionCommunity,
  membersMedians,
  median,
  clearCommunityCaches,
  RIGHTSHARE_MIN,
  MEDIAN_MIN_MEMBERS,
  SUBJECT_MIN_ANSWERS,
  TOPIC_MIN_ANSWERS,
};
