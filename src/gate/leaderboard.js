/*
 * The GATE leaderboard's rules (04 §3.13), pure so they can be tested alone:
 *
 * - A member appears only with LEADERBOARD_MIN_ANSWERS graded answers in the
 *   period (Lichess's eligibility idea). The server enforces it; the client
 *   cannot lower it.
 * - Board "marks": positive marks earned in the period, then right answers,
 *   then fewer answers, then name.
 * - Board "consistent": active days in the last 90 days (a day counts with
 *   one graded answer), then answers, then name.
 * - Scopes rank within themselves: "friends" is you and your accepted
 *   friends; "college" is members of your college (once profiles carry one).
 * - Accounts that are not members (the deleted-member placeholder,
 *   src/members/hidden.js) are never ranked, in any board or scope.
 * - Members who chose Settings → Privacy "Show me on leaderboards: off"
 *   (`off`, src/member-privacy.js) are never ranked either; they still see
 *   their own row, with no rank and `offBoards: true`.
 */
const { isHiddenMember } = require("../members/hidden");
const LEADERBOARD_MIN_ANSWERS = 20;
const CONSISTENT_DAYS = 90;
const BOARDS = ["marks", "consistent"];
const SCOPES = ["everyone", "friends", "college"];
const PERIODS = ["week", "month", "all"];

const compare = {
  marks: (a, b) => b.score - a.score || b.correct - a.correct || a.attempted - b.attempted || (a.username < b.username ? -1 : a.username > b.username ? 1 : 0),
  consistent: (a, b) => b.activeDays - a.activeDays || b.attempted - a.attempted || (a.username < b.username ? -1 : a.username > b.username ? 1 : 0),
};

/**
 * @param {Array<{ username, attempted, correct, score, activeDays }>} rows  every member with answers in the period
 * @param {{ board?: string, members?: Set<string>|null, you?: string|null, top?: number, off?: Set<string>|null }} opts
 *   `members` limits the board to a scope (null = everyone); `off` are members who left the boards.
 * @returns {{ rows: object[], you: object|null, eligible: number }}
 */
function rankBoard(rows, { board = "marks", members = null, you = null, top = 50, off = null } = {}) {
  const real = rows.filter((r) => !isHiddenMember(r.username) && !(off && off.has(r.username)));
  const inScope = members ? real.filter((r) => members.has(r.username)) : real;
  const ranked = inScope
    .filter((r) => r.attempted >= LEADERBOARD_MIN_ANSWERS)
    .sort(compare[board] || compare.marks)
    .map((r, i) => ({ ...r, rank: i + 1 }));
  let mine = null;
  if (you) {
    const hit = ranked.find((r) => r.username === you);
    if (hit) mine = { ...hit, eligible: true };
    else if (off && off.has(you)) {
      const own = rows.find((r) => r.username === you);
      mine = { ...(own || { username: you, attempted: 0, correct: 0, score: 0, activeDays: 0 }), rank: null, eligible: false, offBoards: true };
    } else {
      const own = rows.find((r) => r.username === you);
      const attempted = own ? own.attempted : 0;
      mine = {
        ...(own || { username: you, attempted: 0, correct: 0, score: 0, activeDays: 0 }),
        rank: null,
        eligible: false,
        needed: Math.max(0, LEADERBOARD_MIN_ANSWERS - attempted),
      };
    }
  }
  return { rows: ranked.slice(0, top), you: mine, eligible: ranked.length };
}

module.exports = { rankBoard, LEADERBOARD_MIN_ANSWERS, CONSISTENT_DAYS, BOARDS, SCOPES, PERIODS };
