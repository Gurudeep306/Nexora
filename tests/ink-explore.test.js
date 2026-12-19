// Explore under Nexora Ink (docs/redesign/03-learn.md §B3): search, Most used and styles.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const DIR = path.join(__dirname, "..", "client", "src", "pages", "explore");
const load = () => import(pathToFileURL(path.join(DIR, "exploreData.ts")).href);
const FEATURES = fs.readFileSync(path.join(DIR, "features.ts"), "utf8");

const GROUPS = [
  { id: "code", title: "Practice and code", items: [
    { id: "dryrun", name: "Dry run", what: "Watch your own code run step by step.", where: "Solve page → Dry run (Alt+D)", syn: "debugger visualise" },
    { id: "problems", name: "Problems", what: "Every judge.", where: "Problems" },
  ] },
  { id: "ai", title: "AI and voice", items: [
    { id: "voice", name: "Voice commands", what: "The site does it.", where: "The mic in the top bar", syn: "mic microphone bolo" },
  ] },
];

test("search matches names, lines, places, synonyms and groups; every word must match", async () => {
  const { filterGroups, terms } = await load();
  assert.deepEqual(filterGroups(GROUPS, "dry")[0].items.map((f) => f.id), ["dryrun"], "?q=dry shows Dry run");
  assert.equal(filterGroups(GROUPS, "bolo")[0].items[0].id, "voice", "a Hinglish synonym finds the mic");
  assert.equal(filterGroups(GROUPS, "debugger")[0].items[0].id, "dryrun");
  assert.equal(filterGroups(GROUPS, "practice").length, 1, "the group's title matches");
  assert.deepEqual(filterGroups(GROUPS, "dry voice"), [], "every word must match");
  assert.equal(filterGroups(GROUPS, "   "), GROUPS);
  assert.deepEqual(terms("  Dry   RUN "), ["dry", "run"]);
});

test("matched words are marked; New lasts 30 days; places read with ›", async () => {
  const { highlight, isNew, whereLine, countLine } = await load();
  assert.deepEqual(highlight("Dry run", ["dry"]), [{ text: "Dry", hit: true }, { text: " run", hit: false }]);
  assert.deepEqual(highlight("a.b", ["."]), [{ text: "a.b", hit: false }], "one-letter words are not marked");
  assert.deepEqual(highlight("(x+y)", ["x+y"]).map((p) => p.hit), [false, true, false], "regex characters are literal");
  const now = new Date(2026, 11, 17);
  assert.equal(isNew("2026-12-01", now), true);
  assert.equal(isNew("2026-11-10", now), false);
  assert.equal(isNew("2027-01-01", now), false, "not new before it is added");
  assert.equal(isNew(undefined, now), false);
  assert.equal(whereLine("Courses → Data Structures & Algorithms"), "Courses › Data Structures & Algorithms");
  assert.equal(countLine(1), "1 feature");
  assert.equal(countLine(12), "12 features");
});

test("Most used is the owner's six, and each is a real entry", async () => {
  const { mostUsed } = await load();
  const ids = JSON.parse(FEATURES.match(/MOST_USED: string\[\] = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  assert.deepEqual(ids, ["courses", "gate-practice", "problems", "live-room", "messages", "gate-review"]);
  for (const id of ids) assert.match(FEATURES, new RegExp(`\\{ id: '${id}',`), id);
  assert.deepEqual(mostUsed(GROUPS, ["voice", "missing", "dryrun"]).map((f) => f.id), ["voice", "dryrun"]);
});

test("the features list says only true things", () => {
  assert.doesNotMatch(FEATURES, /Twelve themes|Himalaya|Sakura|Kerala/, "the site has one look in light and dark");
  assert.match(FEATURES, /to: '\/gate\/pyqs'/, "past questions go to the one way in");
  assert.doesNotMatch(FEATURES, /\b3,987\b|\b54 papers\b/, "counts come from lib/siteCounts");
});

test("Explore's styles are Ink only, tokens only, nothing banned; none of the old look's cards", () => {
  const css = fs.readFileSync(path.join(DIR, "explore-ink.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const selectors = [...css.matchAll(/(?:^|[{}])\s*([^{}]+?)\s*\{/g)].map((m) => m[1].trim()).filter((s) => !s.startsWith("@"));
  assert.ok(selectors.length > 10);
  for (const sel of selectors) for (const part of sel.split(/,(?![^()]*\))/)) assert.match(part.trim(), /^:root\[data-ui='ink'\]/, part);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|gradient|blur\(|letter-spacing|uppercase|font-family:\s*var\(--font-mono/i);
  const page = fs.readFileSync(path.join(DIR, "InkExplore.tsx"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(page, /xp-card|icon-badge|IconFrame|<Card\b/);
});

test("each group has an area colour, and a category chip shows one group", async () => {
  const { GROUP_AREA, inGroup } = await load();
  const ids = [...FEATURES.matchAll(/^    id: '([a-z-]+)',$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 6);
  for (const id of ids) assert.ok(GROUP_AREA[id], `group ${id} has an area colour`);
  const groups = ids.map((id) => ({ id }));
  assert.deepEqual(inGroup(groups, "gate").map((g) => g.id), ["gate"]);
  assert.equal(inGroup(groups, null).length, ids.length);
  assert.equal(inGroup(groups, "nope").length, ids.length, "an unknown chip shows everything");
});
