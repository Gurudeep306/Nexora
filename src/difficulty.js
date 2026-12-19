// Difficulty bands, one rule for the whole site (docs/redesign/04-practice-gate.md §2.1, D27):
// easy below 1200, medium 1200–1899, hard 1900 and up; no rating is "unrated".
// The list's difficulty meter (client/src/pages/problems/problemsLogic.ts difficultyBars)
// draws the same bands, so the counts on Problems and the profile match the bars.
function bandOf(rating) {
  const r = Number(rating);
  if (!(r > 0)) return "unrated";
  return r < 1200 ? "easy" : r < 1900 ? "medium" : "hard";
}

module.exports = { bandOf };
