// Home under Nexora Ink (docs/redesign/03-learn.md §B1): the page's rules.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const DIR = path.join(__dirname, "..", "client", "src", "pages", "home");
const load = () => import(pathToFileURL(path.join(DIR, "homeData.ts")).href);

test("the greeting uses the display name's first word, never the handle", async () => {
  const { headline } = await load();
  const evening = new Date(2026, 11, 16, 19, 0);
  assert.equal(headline(evening, "Aarav Sharma", "aarav99"), "Good evening, Aarav");
  assert.equal(headline(evening, "vowner", "vowner"), "Welcome back");
  assert.equal(headline(evening, "", "vowner"), "Welcome back");
  assert.equal(headline(new Date(2026, 11, 16, 8, 0), "Meera", "m"), "Good morning, Meera");
});

test("the date line counts days to GATE, quietly, and says when offline", async () => {
  const { dateLine, daysToExam } = await load();
  const now = new Date(2026, 11, 16, 10, 0);
  assert.equal(daysToExam("2027-02-01", now), 47);
  assert.equal(daysToExam("2026-12-16", now), 0);
  assert.equal(daysToExam("2026-12-01", now), null, "a past exam is not counted");
  assert.equal(daysToExam(null, now), null);
  assert.deepEqual(dateLine(now, 47), { text: "Wed 16 Dec · GATE in 47 days", soon: false });
  assert.deepEqual(dateLine(now, 3), { text: "Wed 16 Dec · GATE in 3 days", soon: true });
  assert.equal(dateLine(now, 1).text, "Wed 16 Dec · GATE in 1 day");
  assert.equal(dateLine(now, null, true).text, "Wed 16 Dec · Offline · changes will sync");
});

test("Today keeps the member's order and moves rows done today to the bottom", async () => {
  const { todayRows, reviewMinutes } = await load();
  const rows = todayRows({
    next: { title: "Deadlock avoidance", to: "/courses/os/deadlock", minutes: 18 },
    reviewDue: 14,
    daily: { solvedToday: true },
    challenge: { title: "Two sum", to: "/solve/1", completed: false },
  });
  assert.deepEqual(rows.map((r) => r.id), ["plan", "review", "challenge", "question"]);
  assert.equal(rows[1].title, "Review queue · 14 cards due");
  assert.equal(rows[1].facts, `about ${reviewMinutes(14)} min`);
  assert.equal(rows[3].done, true);
  assert.equal(todayRows({ next: null, reviewDue: 0, daily: null, challenge: null })[0].title, "Review queue · nothing due");
  assert.deepEqual(todayRows({ next: null, reviewDue: null, daily: null, challenge: null }), [], "nothing invented while data is unknown");
});

test("the activity grid covers whole weeks to today, in four steps of ink", async () => {
  const { gridDays, activeLine, lastWeekSum, dayKey } = await load();
  const now = new Date(2026, 11, 16, 10, 0); // a Wednesday
  const counts = new Map([[dayKey(now), 8], ["2026-12-15", 1], ["2026-12-01", 4]]);
  const days = gridDays(counts, 12, now);
  assert.equal(days.at(-1).date, "2026-12-16");
  assert.equal(new Date(`${days[0].date}T12:00:00`).getDay(), 1, "starts on a Monday");
  assert.equal(days.length, 11 * 7 + 3);
  const level = (d) => days.find((x) => x.date === d).level;
  assert.equal(level("2026-12-16"), 4);
  assert.equal(level("2026-12-15"), 1, "a single solve still shows");
  assert.equal(level("2026-12-01"), 2);
  assert.equal(level("2026-12-14"), 0);
  assert.equal(activeLine(counts, now), "Active 2 of the last 7 days");
  assert.equal(lastWeekSum(counts, now), 9);
  assert.ok(gridDays(new Map(), 8, now).every((d) => d.level === 0));
});

test("Home's styles are Ink only, tokens only, and the page has no chips, quests or flames", () => {
  const css = fs.readFileSync(path.join(DIR, "home.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const selectors = [...css.matchAll(/(?:^|[{}])\s*([^{}]+?)\s*\{/g)].map((m) => m[1].trim()).filter((s) => !s.startsWith("@"));
  assert.ok(selectors.length > 15);
  for (const sel of selectors) for (const part of sel.split(/,(?![^()]*\))/)) assert.match(part.trim(), /^:root\[data-ui='ink'\]/, part);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|gradient|blur\(|letter-spacing|uppercase/i);
  const page = fs.readFileSync(path.join(DIR, "InkHome.tsx"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(page, /\bhb-|Sprinkles|FeatureFx|Flame|\bstreak|\bXP\b|\bquests?\b/i);
});
