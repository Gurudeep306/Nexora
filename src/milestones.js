// Milestones (docs/redesign/04-practice-gate.md §4.1): the achievements table
// shown as a plain record — plain names, the next few within reach, "% of
// members" as rarity, and hidden milestones that are only counted until earned.
//
// The ids and the old game names (achievements.title) stay as they are, since
// the old page and saved progress use them; the new name is title_plain.

/** Plain names for the built-in achievements (ids unchanged). */
const PLAIN_TITLES = {
  first_blood: "Solve your first problem",
  streak_3: "Solve on 3 days in a row",
  streak_7: "Solve on 7 days in a row",
  streak_30: "Solve on 30 days in a row",
  solve_10: "Solve 10 problems",
  solve_50: "Solve 50 problems",
  solve_100: "Solve 100 problems",
  solve_500: "Solve 500 problems",
  rating_1000: "Solve a problem rated 1000 or more",
  rating_1400: "Solve a problem rated 1400 or more",
  rating_1800: "Solve a problem rated 1800 or more",
  rating_2100: "Solve a problem rated 2100 or more",
  both_platforms: "Solve on both Codeforces and CodeChef",
  speed_demon: "Solve a problem in under 5 minutes",
  perfect_score: "Accepted on the first try",
  night_owl: "Solve a problem at midnight",
  early_bird: "Solve a problem before 7 am",
  marathon: "Solve 5 problems in one day",
  tag_master: "Solve problems in 10 different topics",
  daily_warrior: "Finish 7 daily challenges",
};

/** Surprises: counted ("4 hidden milestones") but not described until earned. */
const HIDDEN_IDS = new Set(["speed_demon", "perfect_score", "night_owl", "early_bird"]);

/** Achievements from linked judge accounts are grouped as "Elsewhere". */
const ELSEWHERE_CATEGORY = "platforms";

/** The plain name for one definition: the map, else its description made plain. */
function plainTitle({ id, title, description }) {
  if (PLAIN_TITLES[id]) return PLAIN_TITLES[id];
  const d = String(description || "")
    .replace(/\s*\(linked account\)\s*$/i, "")
    .trim();
  return d || String(title || id);
}

/** Fill title_plain and hidden on every definition (run after seeding). */
async function seedMilestoneNames({ all, run }) {
  const defs = await all("SELECT id, title, description, title_plain, hidden FROM achievements");
  for (const d of defs) {
    const plain = plainTitle(d);
    const hidden = HIDDEN_IDS.has(d.id) ? 1 : 0;
    if (d.title_plain !== plain || Number(d.hidden || 0) !== hidden) {
      await run("UPDATE achievements SET title_plain = ?, hidden = ? WHERE id = ?", [plain, hidden, d.id]);
    }
  }
}

const DAY = 24 * 60 * 60 * 1000;
/** How far back a member counts as active, for "% of members". */
const ACTIVE_DAYS = 90;

/**
 * Share per achievement: members active in the last 90 days who have earned
 * it, divided by all members active in the last 90 days (so it stays within
 * 0–1). Two statements, both in the core store. Hidden accounts (the
 * deleted-member one) never count.
 * Returns { active, since, shares: { [id]: { earned, share } } }.
 */
async function computeShares({ all, get }, { now = Date.now() } = {}) {
  const { notHiddenSql } = require("./members/hidden");
  const since = new Date(now - ACTIVE_DAYS * DAY).toISOString().slice(0, 10);
  const activeSql = `SELECT DISTINCT username FROM daily_activity
    WHERE date >= ? AND username IS NOT NULL AND username <> '' AND ${notHiddenSql("username")}
      AND (COALESCE(problems_solved, 0) > 0 OR COALESCE(problems_attempted, 0) > 0)`;
  const activeRow = await get(`SELECT COUNT(*) AS n FROM (${activeSql})`, [since]);
  const active = Number(activeRow?.n) || 0;
  const rows = await all(
    `SELECT ua.achievement_id AS id, COUNT(DISTINCT ua.username) AS earned
     FROM user_achievements ua
     WHERE ua.unlocked_at IS NOT NULL AND ua.username IN (${activeSql})
     GROUP BY ua.achievement_id`,
    [since],
  );
  const shares = {};
  for (const r of rows) {
    const earned = Number(r.earned) || 0;
    shares[r.id] = { earned, share: active ? Math.round((earned / active) * 1000) / 1000 : null };
  }
  return { active, since, shares };
}

// "% of members" is the same for everyone and changes slowly: once a day.
let sharesCache = null;
/** computeShares, cached for the day (one computation per day per server). */
function sharesToday(db) {
  if (!sharesCache) sharesCache = require("./shared-cache").sharedCache({ name: "milestone-shares", ttlMs: 24 * 60 * 60 * 1000, max: 4 });
  return sharesCache.get(new Date().toISOString().slice(0, 10), () => computeShares(db));
}

/** A member's achievements joined with their progress (title_plain and hidden included). */
function milestoneRows({ all }, username) {
  return all(
    `SELECT a.id, a.title, a.title_plain, a.description, a.category, a.target, a.hidden,
       COALESCE(ua.progress, 0) AS progress, ua.unlocked_at
     FROM achievements a LEFT JOIN user_achievements ua ON ua.achievement_id = a.id AND ua.username = ?
     ORDER BY a.category, a.target, a.id`,
    [username],
  );
}

/** One row as the Milestones page shows it (no XP, no icon art). */
function toItem(r, shares) {
  const target = Math.max(1, Number(r.target) || 1);
  const progress = Math.min(target, Math.max(0, Number(r.progress) || 0));
  const earnedAt = r.unlocked_at || null;
  const s = shares?.shares?.[r.id];
  return {
    id: r.id,
    name: r.title_plain || plainTitle(r),
    category: r.category || "general",
    group: r.category === ELSEWHERE_CATEGORY ? "elsewhere" : r.category || "general",
    target,
    progress: earnedAt ? target : progress,
    remaining: earnedAt ? 0 : target - progress,
    earnedAt,
    // null while no member has been active (nothing to compare with).
    share: s ? s.share : shares && shares.active ? 0 : null,
  };
}

/**
 * The Milestones view from achievementsSql()-style rows (with title_plain and
 * hidden) and computeShares()'s answer.
 *   own: the member's own page — next (5 closest), earned, all, hidden count.
 *   not own: earned only (someone else's public page).
 * A hidden milestone that isn't earned is never described: only counted.
 */
function buildMilestones(rows, shares, { own = true, nextCount = 5 } = {}) {
  const list = Array.isArray(rows) ? rows : [];
  const visible = [];
  let hiddenLeft = 0;
  for (const r of list) {
    const earned = !!r.unlocked_at;
    if (Number(r.hidden) && !earned) {
      hiddenLeft++;
      continue;
    }
    visible.push(toItem(r, shares));
  }
  const byDateDesc = (a, b) => String(b.earnedAt).localeCompare(String(a.earnedAt)) || a.name.localeCompare(b.name);
  const earned = visible.filter((i) => i.earnedAt).sort(byDateDesc);
  const active = shares?.active ?? null;
  if (!own) {
    return { own: false, counts: { earned: earned.length }, latest: earned[0] || null, earned, membersActive: active };
  }
  const open = visible.filter((i) => !i.earnedAt);
  // Closest first: most of the way there, then fewest left, then the most common.
  // At the same distance, milestones earned here come before ones that need a
  // rating on another judge, so a new member's "Next" is not five outside ratings.
  const away = (i) => (i.group === "elsewhere" ? 1 : 0);
  const order = new Map(open.map((i, n) => [i, n]));
  const ranked = open
    .slice()
    .sort(
      (a, b) =>
        b.progress / b.target - a.progress / a.target ||
        away(a) - away(b) ||
        a.remaining - b.remaining ||
        (b.share ?? 0) - (a.share ?? 0) ||
        // Then the catalogue's own order, which runs from first steps to the hardest.
        order.get(a) - order.get(b),
    );
  // At most two from one group while others are open, so "Next" is a mix
  // (a first solve, a streak, a lesson) rather than four rating steps in a row.
  const picked = new Set();
  const perGroup = {};
  for (const i of ranked) {
    if (picked.size >= nextCount) break;
    if ((perGroup[i.group] || 0) >= 2) continue;
    picked.add(i);
    perGroup[i.group] = (perGroup[i.group] || 0) + 1;
  }
  for (const i of ranked) {
    if (picked.size >= nextCount) break;
    picked.add(i);
  }
  const next = ranked.filter((i) => picked.has(i));
  const groups = {};
  for (const i of visible) {
    const g = (groups[i.group] ||= { group: i.group, total: 0, earned: 0 });
    g.total++;
    if (i.earnedAt) g.earned++;
  }
  return {
    own: true,
    counts: { earned: earned.length, total: list.length, hidden: hiddenLeft },
    latest: earned[0] || null,
    // "Next" is the default tab until something is earned.
    defaultTab: earned.length ? "earned" : "next",
    next,
    earned,
    all: visible,
    groups: Object.values(groups),
    membersActive: active,
  };
}

module.exports = { PLAIN_TITLES, HIDDEN_IDS, ACTIVE_DAYS, plainTitle, seedMilestoneNames, computeShares, sharesToday, milestoneRows, buildMilestones };
