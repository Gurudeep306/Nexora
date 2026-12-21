// The redesigned Profile's rules (docs/redesign/04-practice-gate.md §4.3–4.4),
// pure so each one is tested on its own:
//   - pins: up to 6 of your own things (problems you solved, your sets, your
//     Workshop problems, your public videos), written by you only;
//   - "Private profile" (GitHub's model): others see the avatar, name and bio
//     only; you and staff still see everything; a block reads as private;
//   - the Record panel's numbers and the share card's data.

const { dayOf } = require("../day");

const MAX_PINS = 6;
const PIN_TYPES = Object.freeze(["problem", "set", "workshop", "video"]);
const PIN_ID = /^[A-Za-z0-9_-]{1,64}$/;

class PinError extends Error {}

/**
 * Check a pins list from a client: [{ type, id }], in order, no repeats, at
 * most 6. Returns the clean list or throws PinError with a plain message.
 */
function normalizePins(input) {
  if (!Array.isArray(input)) throw new PinError("Pins must be a list");
  if (input.length > MAX_PINS) throw new PinError(`Pin up to ${MAX_PINS} items`);
  const out = [];
  const seen = new Set();
  for (const p of input) {
    const type = String(p?.type || "");
    const id = String(p?.id ?? "");
    if (!PIN_TYPES.includes(type)) throw new PinError("You can pin problems, sets, Workshop problems and videos");
    if (!PIN_ID.test(id)) throw new PinError("That item can't be pinned");
    const key = `${type}:${id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ type, id });
  }
  return out;
}

function parsePins(text) {
  try {
    const v = JSON.parse(text || "[]");
    return Array.isArray(v) ? v.filter((p) => p && PIN_TYPES.includes(p.type) && PIN_ID.test(String(p.id))).slice(0, MAX_PINS) : [];
  } catch {
    return [];
  }
}

/**
 * Who sees what on someone's profile.
 *   full:  everything (you, staff, or a public profile nobody blocked)
 *   basic: avatar, name, handle, role and bio only (private, or a block either way)
 */
function access({ viewer, owner, isStaff = false, isPrivate = false, blocked = false }) {
  if (viewer && viewer === owner) return { level: "full", own: true };
  if (isStaff) return { level: "full", own: false };
  if (blocked) return { level: "basic", own: false, reason: "private" };
  if (isPrivate) return { level: "basic", own: false, reason: "private" };
  return { level: "full", own: false };
}

const DAY = 24 * 60 * 60 * 1000;
const isoDay = (t) => new Date(t).toISOString().slice(0, 10); // for days already written YYYY-MM-DD

/**
 * The activity calendar: every day of the last 53 weeks that had judged work,
 * plus the count of active days this calendar year.
 * rows: [{ date, problems_solved, problems_attempted }]
 */
function calendar(rows, today = Date.now()) {
  const end = dayOf(today);
  const start = isoDay(new Date(`${end}T00:00:00Z`).getTime() - 53 * 7 * DAY + DAY);
  const year = end.slice(0, 4);
  const days = [];
  let activeThisYear = 0;
  for (const r of rows || []) {
    const d = String(r.date || "").slice(0, 10);
    const solved = Number(r.problems_solved) || 0;
    const attempted = Number(r.problems_attempted) || 0;
    if (!d || (solved <= 0 && attempted <= 0)) continue;
    if (d.startsWith(year) && d <= end) activeThisYear++;
    if (d >= start && d <= end) days.push({ date: d, solved, attempted });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  return { from: start, to: end, days, activeThisYear, year: Number(year) };
}

/** The level as text: "Level 6 of 11 · Kernel" (the ladder stays data, D26). */
function levelText(level, levels) {
  if (!level) return null;
  return { level: level.level, of: levels, name: level.name, text: `Level ${level.level} of ${levels} · ${level.name}` };
}

/**
 * The Record panel. Points only on your own view and only when showPoints is
 * on; everything else is the same for anyone who may see it.
 */
function record({ solved, xp, level, levels, topics = [], own = false, showPoints = true }) {
  const out = {
    solved: Number(solved) || 0,
    level: levelText(level, levels),
    topics: topics.slice(0, 3).map((t) => ({ topic: t.topic, solved: Number(t.solved) || 0 })),
    // No rating: the site computes none today (04 §4.0, open question 1).
    rating: null,
  };
  if (own && showPoints) out.points = Number(xp) || 0;
  return out;
}

/** Activity intensity 0–4 for one week's solves (the card's ink ramp). */
function inkLevel(count, max) {
  if (!count || !max) return 0;
  return Math.max(1, Math.min(4, Math.ceil((count / max) * 4)));
}

/**
 * The share card (1200×630): name, handle, one fact line, the level (no
 * rating today), solved, and a 26-week strip. A private profile shows the name
 * and handle only. `alt` is the image's text for screen readers.
 */
function cardData({ username, displayName, isPrivate, solved, level, levels, days = [], today = Date.now() }) {
  const name = displayName || username;
  const base = { username, name, private: !!isPrivate, width: 1200, height: 630 };
  if (isPrivate) return { ...base, alt: `NexoraGuru profile card for @${username}` };
  const end = new Date(`${dayOf(today)}T00:00:00Z`);
  const back = (end.getUTCDay() + 6) % 7; // weeks start on Monday
  const lastMonday = end.getTime() - back * DAY;
  const weeks = [];
  for (let i = 25; i >= 0; i--) weeks.push({ week: isoDay(lastMonday - i * 7 * DAY), solved: 0 });
  const idx = new Map(weeks.map((w, i) => [w.week, i]));
  for (const d of days) {
    const t = new Date(`${String(d.date).slice(0, 10)}T00:00:00Z`);
    const monday = isoDay(t.getTime() - ((t.getUTCDay() + 6) % 7) * DAY);
    const i = idx.get(monday);
    if (i !== undefined) weeks[i].solved += Number(d.solved) || 0;
  }
  const max = Math.max(0, ...weeks.map((w) => w.solved));
  for (const w of weeks) w.ink = inkLevel(w.solved, max);
  const lv = levelText(level, levels);
  const n = Number(solved) || 0;
  const activeWeeks = weeks.filter((w) => w.solved > 0).length;
  return {
    ...base,
    solved: n,
    level: lv,
    rating: null,
    fact: activeWeeks ? `Active ${activeWeeks} of the last 26 weeks` : "New on NexoraGuru",
    weeks,
    alt: `NexoraGuru profile card for @${username}: ${lv ? `${lv.text.replace(" · ", ", ")}, ` : ""}${n} solved`,
  };
}

module.exports = { MAX_PINS, PIN_TYPES, PinError, normalizePins, parsePins, access, calendar, levelText, record, inkLevel, cardData };
