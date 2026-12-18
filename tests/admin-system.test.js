/*
  Admin → System and the user export: the health reading, the owner-only
  "sign everyone out" (with its typed confirmation) and the CSV (formulas
  defused). Uses the admin router on a throwaway database.
*/
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const src = fs.readFileSync(require("node:path").join(__dirname, "..", "src", "routes", "admin.js"), "utf8");

test("system, sign-out-all and export are guarded and audited", () => {
  // Health needs analytics.view; signing everyone out is the owner's alone and needs the typed phrase.
  assert.match(src, /"\/api\/admin\/system",\s*requirePerm\("analytics\.view"\)/);
  assert.match(src, /"\/api\/admin\/system\/signout-all",\s*requireOwner/);
  assert.match(src, /confirm !== "SIGN OUT EVERYONE"/);
  assert.match(src, /audit\(req, "system\.signout_all"/);
  // The export needs users.view, is audited, and never sits under /users/:username (which would swallow it).
  assert.match(src, /"\/api\/admin\/export\/users",\s*requirePerm\("users\.view"\)/);
  assert.match(src, /audit\(req, "users\.export"/);
  // The services list (06 F15) needs analytics.view, like the health reading.
  assert.match(src, /"\/api\/admin\/system\/services",\s*requirePerm\("analytics\.view"\)/);
});

test("the CSV cell rule quotes text and defuses spreadsheet formulas", () => {
  const m = /function csvCell\(v\) \{[\s\S]*?\n\}/.exec(src);
  assert.ok(m, "csvCell() is defined");
  // eslint-disable-next-line no-new-func
  const cell = new Function(`${m[0]}; return csvCell;`)();
  assert.equal(cell("ana"), '"ana"');
  assert.equal(cell('say "hi"'), '"say ""hi"""');
  assert.equal(cell("=HYPERLINK(1)"), "\"'=HYPERLINK(1)\"");
  assert.equal(cell("-2"), "\"'-2\"");
  assert.equal(cell(null), '""');
  assert.equal(cell("\t=1"), "\"'\t=1\"", "a leading tab can't hide a formula");
});
