// What a member is here for (docs/redesign/03-learn.md §B2): Welcome saves
// `focus` and `gate_year`; the server keeps only the listed values, and the
// client's list matches the server's.
const { freePort } = require("./helpers/free-port");
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { FOCUS_VALUES, focusValue, gateYearValue } = require("../src/member-focus");

const welcome = () => import(pathToFileURL(path.join(__dirname, "..", "client", "src", "pages", "welcome", "welcomeData.ts")).href);

test("the focus values: the five choices, old values mapped, anything else refused", () => {
  assert.deepEqual([...FOCUS_VALUES], ["gate-cse", "gate-da", "dsa", "cs", "teach"]);
  for (const v of FOCUS_VALUES) assert.equal(focusValue(v), v);
  assert.equal(focusValue(" GATE-CSE "), "gate-cse");
  assert.equal(focusValue("gate"), "gate-cse");
  assert.equal(focusValue("cp"), "dsa");
  assert.equal(focusValue("explore"), "cs");
  assert.equal(focusValue(""), "");
  assert.equal(focusValue("anything"), null);
  assert.equal(focusValue("<script>"), null);
});

test("the GATE year: this year to five years ahead", () => {
  const now = new Date(2026, 11, 17);
  assert.equal(gateYearValue("2027", now), "2027");
  assert.equal(gateYearValue("2026", now), "2026");
  assert.equal(gateYearValue("2031", now), "2031");
  assert.equal(gateYearValue("2032", now), null);
  assert.equal(gateYearValue("2025", now), null);
  assert.equal(gateYearValue("27", now), null);
  assert.equal(gateYearValue("", now), "");
});

test("the client offers exactly the server's values, and the rules of the steps", async () => {
  const w = await welcome();
  assert.deepEqual([...w.FOCUS_VALUES], [...FOCUS_VALUES]);
  assert.deepEqual(w.FOCUS_CHOICES.map((c) => c.id), [...FOCUS_VALUES]);
  assert.deepEqual(w.gateYears(new Date(2026, 11, 17)), [2027, 2028, 2029]);
  assert.deepEqual(w.gateYears(new Date(2027, 0, 10)), [2027, 2028, 2029], "before February the coming exam is this year's");
  for (const y of w.gateYears(new Date(2026, 11, 17))) assert.equal(gateYearValue(String(y), new Date(2026, 11, 17)), String(y));
  assert.equal(w.stepFrom("2"), 2);
  assert.equal(w.stepFrom("4"), 4, "four steps: goal, pace, profile, plan");
  assert.equal(w.STEP_NAMES.length, w.STEP_COUNT);
  assert.equal(w.stepFrom("9"), 1);
  assert.equal(w.stepFrom(null), 1);
  assert.equal(w.nameProblem(""), null, "a name is optional");
  assert.equal(w.nameProblem("Aarav Sharma"), null);
  assert.equal(w.nameProblem("x".repeat(41)), "Use 1–40 characters.");
  assert.deepEqual(w.fitPhoto(2048, 1024), { w: 512, h: 256 });
  assert.deepEqual(w.fitPhoto(300, 200), { w: 300, h: 200 }, "never enlarged");
});

test("the daily goal offers only values Settings → Learning offers, and the plan reads the answers back", async () => {
  const w = await welcome();
  const settingsOptions = ["1", "2", "3", "5", "8", "10"]; // client/src/pages/settings/LearningPage.tsx
  for (const c of w.PACE_CHOICES) assert.ok(settingsOptions.includes(c.value), c.value);
  assert.ok(w.isPace(w.DEFAULT_PACE));
  assert.equal(w.isPace("7"), false);
  assert.equal(w.examFor("gate-cse"), "CSE");
  assert.equal(w.examFor("gate-da"), "DA");
  assert.equal(w.examFor("dsa"), null);
  assert.equal(w.goalLine("gate-cse", "2027"), "GATE CSE 2027");
  assert.equal(w.goalLine("dsa", "2027"), "Placements and DSA");
  assert.equal(w.goalLine(null, "2027"), null);
});

test("the first lesson follows what the member came for", async () => {
  const w = await welcome();
  const tree = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "content", "courses", "_tree.json"), "utf8"));
  const cse = w.startFor("gate-cse", tree);
  assert.ok(cse && cse.to.startsWith("/courses/"), JSON.stringify(cse));
  const cseSubjects = tree.tracks.find((t) => t.id === "gate-cse").subjects;
  assert.ok(cseSubjects.some((id) => cse.to.startsWith(`/courses/${id}/`)), "a lesson from the GATE CSE paper");
  const da = w.startFor("gate-da", tree);
  assert.ok(da && tree.tracks.find((t) => t.id === "gate-da").subjects.some((id) => da.to.startsWith(`/courses/${id}/`)), JSON.stringify(da));
  assert.match(w.startFor("dsa", tree).to, /^\/courses\/dsa\//);
  assert.match(w.startFor(null, tree).to, /^\/courses\/dsa\//);
  assert.equal(w.startFor("teach", tree).to, "/live");
  assert.equal(w.startFor("dsa", null), null);
});

test("POST /api/settings keeps a listed focus and year and refuses others", async (t) => {
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "focus-"));
  let log = "";
  const proc = spawn(process.execPath, ["src/server.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, PORT: String(port), DB_PATH: path.join(dir, "t.db"), NODE_ENV: "test", DISABLE_PUPPETEER: "1", DISABLE_SCRAPER: "1", STATEMENT_BACKFILL: "0" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  proc.stdout.on("data", (d) => (log += d));
  proc.stderr.on("data", (d) => (log += d));
  t.after(() => {
    proc.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  for (let i = 0; i < 160; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null) throw new Error(log);
    await new Promise((r) => setTimeout(r, 250));
  }
  const name = `fo${Date.now().toString(36)}`;
  const reg = await fetch(`${base}/api/user/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: name, password: "secret123" }) });
  assert.equal(reg.status, 200);
  const cookie = reg.headers.get("set-cookie").split(";")[0];
  const post = (body) => fetch(`${base}/api/settings`, { method: "POST", headers: { "Content-Type": "application/json", Cookie: cookie }, body: JSON.stringify(body) });
  const read = async () => (await (await fetch(`${base}/api/settings`, { headers: { Cookie: cookie } })).json()).settings;

  const year = String(new Date().getFullYear() + 1);
  assert.equal((await post({ focus: "gate-da", gate_year: year })).status, 200);
  let s = await read();
  assert.equal(s.focus, "gate-da");
  assert.equal(s.gate_year, year);

  assert.equal((await post({ focus: "gate" })).status, 200, "an old value is mapped");
  assert.equal((await read()).focus, "gate-cse");

  const bad = await post({ focus: "hacker" });
  assert.equal(bad.status, 400);
  assert.equal((await read()).focus, "gate-cse", "a refused value changes nothing");
  assert.equal((await post({ gate_year: "1999" })).status, 400);
  assert.equal((await read()).gate_year, year);
});
