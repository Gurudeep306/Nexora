/*
 * A member's review settings (04 §3.7): how many reviews a day at most, the
 * share of reviews they want to recall, and whether they grade with four
 * words instead of two. Stored in gate_review_settings; read by the review
 * queue (the daily cap) and by recordAttempts (the retention target).
 */
const { get, run } = require("../db");

const REVIEW_DEFAULTS = Object.freeze({ maxPerDay: 50, retention: 0.9, advancedGrading: false });
const MAX_PER_DAY = [10, 200];
const RETENTION = [0.8, 0.97];

const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Validate a change; fields left out keep `current`. */
function parseReviewSettings(body, current = REVIEW_DEFAULTS) {
  if (!isPlainObject(body)) return { error: "Settings required" };
  const out = { ...REVIEW_DEFAULTS, ...current };
  if (body.maxPerDay !== undefined) {
    const n = body.maxPerDay;
    if (!Number.isInteger(n) || n < MAX_PER_DAY[0] || n > MAX_PER_DAY[1]) return { error: "maxPerDay must be a whole number 10–200" };
    out.maxPerDay = n;
  }
  if (body.retention !== undefined) {
    const r = body.retention;
    if (typeof r !== "number" || !Number.isFinite(r) || r < RETENTION[0] || r > RETENTION[1]) return { error: "retention must be 0.80–0.97" };
    out.retention = Math.round(r * 100) / 100;
  }
  if (body.advancedGrading !== undefined) {
    if (typeof body.advancedGrading !== "boolean") return { error: "advancedGrading must be a boolean" };
    out.advancedGrading = body.advancedGrading;
  }
  return { settings: out };
}

async function readReviewSettings(username) {
  const r = await get("SELECT settings FROM gate_review_settings WHERE username=?", [username]);
  if (!r) return { ...REVIEW_DEFAULTS };
  let saved = {};
  try {
    saved = JSON.parse(r.settings) || {};
  } catch {
    saved = {};
  }
  // Re-validate what was stored, so a bad row falls back to the defaults.
  const { settings } = parseReviewSettings(saved, REVIEW_DEFAULTS);
  return settings || { ...REVIEW_DEFAULTS };
}

async function writeReviewSettings(username, settings) {
  await run(
    `INSERT INTO gate_review_settings(username, settings, updated_at) VALUES(?,?,?)
     ON CONFLICT(username) DO UPDATE SET settings=excluded.settings, updated_at=excluded.updated_at`,
    [username, JSON.stringify(settings), Date.now()],
  );
}

module.exports = { REVIEW_DEFAULTS, parseReviewSettings, readReviewSettings, writeReviewSettings };
