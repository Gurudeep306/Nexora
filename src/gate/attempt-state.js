/*
 * The exam console's state as the server keeps it (04 §3.5.9): what the
 * console mirrors every few seconds while a paper or test runs, so a reload
 * or a second device resumes it, and a late submit is graded from it.
 *
 * Pure: validation and the GATE rule for which responses are graded.
 */

/** Largest mirrored state accepted, as JSON text. */
const MAX_STATE_BYTES = 64 * 1024;
/** Most entries kept in the change log. */
const MAX_LOG = 1000;
/** Most seconds counted on one question (a paper is 3 hours). */
const MAX_SECONDS = 4 * 3600;

const STATUSES = new Set(["not-visited", "not-answered", "answered", "marked-for-review", "answered-marked"]);
/** As in the real exam, only these two states are evaluated. */
const GRADED_STATUSES = new Set(["answered", "answered-marked"]);

const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/* Response shapes accepted for one question: letter(s), number or short text. */
function validResponse(r) {
  if (r === null || r === undefined) return true;
  if (typeof r === "number") return Number.isFinite(r);
  if (typeof r === "string") return r.length <= 500;
  if (Array.isArray(r)) return r.length <= 10 && r.every((x) => typeof x === "string" && x.length <= 20);
  return false;
}

/**
 * Validate a mirrored state against the attempt's question ids.
 * Unknown question ids are an error (a state for another paper).
 * @returns {{ state: object } | { error: string }}
 */
function parseAttemptState(body, questionIds) {
  if (!isPlainObject(body)) return { error: "State required" };
  let size = 0;
  try {
    size = Buffer.byteLength(JSON.stringify(body), "utf8");
  } catch {
    return { error: "State must be JSON" };
  }
  if (size > MAX_STATE_BYTES) return { error: "State is larger than 64 KB" };
  const ids = new Set(questionIds);
  const state = { responses: {}, statuses: {}, timeSpent: {}, current: 0, log: [] };

  const { responses = {}, statuses = {}, timeSpent = {}, current = 0, log = [] } = body;
  if (!isPlainObject(responses) || !isPlainObject(statuses) || !isPlainObject(timeSpent)) {
    return { error: "responses, statuses and timeSpent must be objects" };
  }
  for (const [id, r] of Object.entries(responses)) {
    if (!ids.has(id)) return { error: `Unknown question ${id.slice(0, 80)}` };
    if (!validResponse(r)) return { error: `Invalid response for ${id}` };
    if (r !== null && r !== undefined) state.responses[id] = r;
  }
  for (const [id, s] of Object.entries(statuses)) {
    if (!ids.has(id)) return { error: `Unknown question ${id.slice(0, 80)}` };
    if (!STATUSES.has(s)) return { error: `Invalid status for ${id}` };
    state.statuses[id] = s;
  }
  for (const [id, t] of Object.entries(timeSpent)) {
    if (!ids.has(id)) return { error: `Unknown question ${id.slice(0, 80)}` };
    const n = Number(t);
    if (!Number.isFinite(n) || n < 0) return { error: `Invalid time for ${id}` };
    state.timeSpent[id] = Math.min(MAX_SECONDS, Math.round(n));
  }
  if (!Number.isInteger(current) || current < 0 || current >= Math.max(1, ids.size)) return { error: "Invalid current question" };
  state.current = current;
  if (!Array.isArray(log)) return { error: "log must be a list" };
  for (const e of log.slice(-MAX_LOG)) {
    if (!isPlainObject(e) || !ids.has(e.q) || !validResponse(e.from) || !validResponse(e.to)) return { error: "Invalid log entry" };
    const t = Number(e.t);
    if (!Number.isFinite(t) || t < 0) return { error: "Invalid log entry" };
    state.log.push({ q: e.q, from: e.from ?? null, to: e.to ?? null, t: Math.round(t) });
  }
  return { state };
}

/**
 * The responses the exam grades: a question whose status the console
 * recorded is graded only when it is "answered" or "answered and marked
 * for review" (a marked question with no saved answer, or an unsaved
 * draft, is not). Questions with no recorded status keep their response.
 */
function gradedResponses(state) {
  const out = {};
  if (!state || !isPlainObject(state.responses)) return out;
  const statuses = isPlainObject(state.statuses) ? state.statuses : {};
  for (const [id, r] of Object.entries(state.responses)) {
    const s = statuses[id];
    if (s && !GRADED_STATUSES.has(s)) continue;
    out[id] = r;
  }
  return out;
}

/**
 * Answer changes from the change log, for the result's Changes view:
 * per question, the first saved answer against the last.
 * @param {(q: string, r: unknown) => boolean} isRight  grades one response
 * @returns {{ wrongToRight: string[], rightToWrong: string[], wrongToWrong: string[] }}
 */
function answerChanges(log, isRight) {
  const firstLast = new Map();
  for (const e of Array.isArray(log) ? log : []) {
    if (e.from === null || e.from === undefined || e.from === "") {
      if (!firstLast.has(e.q)) firstLast.set(e.q, { first: e.to, last: e.to, changed: false });
      else firstLast.get(e.q).last = e.to;
      continue;
    }
    const cur = firstLast.get(e.q) || { first: e.from, last: e.from, changed: false };
    cur.last = e.to;
    cur.changed = true;
    firstLast.set(e.q, cur);
  }
  const out = { wrongToRight: [], rightToWrong: [], wrongToWrong: [] };
  for (const [q, v] of firstLast) {
    if (!v.changed || v.last === null || v.last === undefined || v.last === "") continue;
    if (JSON.stringify(v.first) === JSON.stringify(v.last)) continue;
    const a = isRight(q, v.first);
    const b = isRight(q, v.last);
    if (!a && b) out.wrongToRight.push(q);
    else if (a && !b) out.rightToWrong.push(q);
    else if (!a && !b) out.wrongToWrong.push(q);
  }
  return out;
}

module.exports = { parseAttemptState, gradedResponses, answerChanges, validResponse, MAX_STATE_BYTES, STATUSES };
