'use strict';
/*
  The Engineering hub's data layer (phase P30): the plan built from
  docs/engineering/CURRICULUM.md (scripts/engineering/build-curriculum.mjs),
  each station's state from a learner's progress, and the next step
  (client/src/pages/engineering/hub/curriculum.ts).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const SCRIPT = path.join(ROOT, 'scripts', 'engineering', 'build-curriculum.mjs');
const hub = () => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'pages', 'engineering', 'hub', 'curriculum.ts')).href);
const builder = () => import(pathToFileURL(SCRIPT).href);

/** A published lesson, as lesson.json gives it (only the fields the hub reads). */
const L = (id, module, extra = {}) => ({ id, slug: `l${id.replace('-', '')}`, module, version: 1, draft: false, ...extra });
const started = (version = 1) => ({ version, state: 'started', predictions: [], ai: [], check: null, drills: [], doneAt: null });
const finished = (version = 1) => ({ ...started(version), state: 'done', doneAt: 1 });

test('the generated plan is current and agrees with the content', () => {
  execFileSync(process.execPath, [SCRIPT, '--check'], { cwd: ROOT, stdio: 'pipe' });
});

test('the plan keeps the study order: Module 15, 0 to 11, 16, then 12 to 14', async () => {
  const { PLAN } = await hub();
  assert.deepEqual(
    PLAN.modules.map((m) => m.n),
    [15, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 16, 12, 13, 14],
  );
  const m2 = PLAN.modules.find((m) => m.n === 2);
  assert.equal(m2.id, '02-http');
  assert.equal(m2.title, 'HTTP in depth');
  // Bold is Markdown, not part of the question.
  assert.equal(m2.lessons[0].question, 'Why does refreshing a payment page warn you?');
  assert.deepEqual(m2.lessons[0].labels, ['live']);
  assert.match(m2.lessons[0].interview, /idempotency keys/);
  assert.equal(PLAN.modules[0].skippable, true);
  assert.equal(PLAN.modules[0].note, 'studied first');
  // 00-00 has no interview topic ("—"); Module 12 lists questions only.
  assert.equal(PLAN.modules[1].lessons[0].interview, null);
  for (const l of PLAN.modules.find((m) => m.n === 12).lessons) assert.equal(l.interview, null);
  // Module 11's capstones: the design is the question, what is tested the interview.
  assert.equal(PLAN.modules.find((m) => m.n === 11).lessons[1].question, 'A URL shortener');
  for (const m of PLAN.modules) for (const l of m.lessons) assert.equal(Number(l.id.slice(0, 2)), m.n, l.id);
});

test('the parser refuses a lesson listed under the wrong module', async () => {
  const { parseCurriculum } = await builder();
  const md = '## Module 2 — HTTP\n\n**Purpose:** x.\n\n| Id | Question |\n|---|---|\n| 03-01 | Wrong place? |\n';
  assert.throws(() => parseCurriculum(md), /03-01 is listed under Module 2/);
});

test('a lesson.json outside its planned module is reported', async (t) => {
  const fs = require('node:fs');
  const os = require('node:os');
  const { parseCurriculum, contentProblems } = await builder();
  const plan = parseCurriculum('## Module 2 — HTTP\n\n**Purpose:** x.\n\n| Id | Question |\n|---|---|\n| 02-01 | One? |\n');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-cur-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, '02-http', '02-two'), { recursive: true });
  fs.writeFileSync(path.join(dir, '02-http', '02-two', 'lesson.json'), JSON.stringify({ id: '02-02', module: '02-http' }));
  fs.mkdirSync(path.join(dir, '02-web'));
  const problems = contentProblems(plan, dir);
  assert.equal(problems.length, 2, problems.join('\n'));
  assert.match(problems.join('\n'), /02-02 has no row/);
  assert.match(problems.join('\n'), /address part is 02-http/);
});

test('with nothing published every station is coming and there is no next step', async () => {
  const { PLAN, stationsOf, whatNext } = await hub();
  const s = stationsOf(PLAN, [], null);
  assert.equal(s.length, PLAN.modules.length);
  assert.ok(s.every((x) => x.state === 'coming' && x.published === 0 && x.share === 0));
  assert.equal(s[2].href, '/engineering/01-networks');
  assert.deepEqual(whatNext(s), { kind: 'none' });
});

test('drafts are coming for members and open for staff', async () => {
  const { PLAN, stationsOf } = await hub();
  const pub = [L('00-00', '00-whole-path', { draft: true }), L('02-01', '02-http')];
  const member = stationsOf(PLAN, pub, null);
  const staff = stationsOf(PLAN, pub, null, { staff: true });
  const zero = (s) => s.find((x) => x.module.n === 0);
  assert.equal(zero(member).state, 'coming');
  assert.equal(zero(member).lessons[0].href, null);
  assert.equal(zero(staff).state, 'new');
  assert.equal(zero(staff).lessons[0].href, '/engineering/00-00-l0000');
});

test('station states follow the learner: new, going, caught-up, done', async () => {
  const { PLAN, stationsOf } = await hub();
  const pub = [L('02-01', '02-http'), L('02-02', '02-http')];
  const at = (progress) => stationsOf(PLAN, pub, progress).find((x) => x.module.n === 2);
  assert.equal(at(null).state, 'new');
  const going = at({ lessons: { '02-01': started() }, placement: {} });
  assert.equal(going.state, 'going');
  assert.equal(going.lessons[0].state, 'going');
  assert.equal(at({ lessons: { '02-01': finished() }, placement: {} }).state, 'going');
  const caught = at({ lessons: { '02-01': finished(), '02-02': finished() }, placement: {} });
  assert.equal(caught.state, 'caught-up');
  assert.equal(caught.done, 2);
  assert.equal(caught.published, 2);
  assert.equal(caught.share, 2 / caught.planned);
  // Every planned lesson published and done.
  const m2 = PLAN.modules.find((m) => m.n === 2);
  const all = m2.lessons.map((l) => L(l.id, '02-http'));
  const lessons = Object.fromEntries(m2.lessons.map((l) => [l.id, finished()]));
  const done = stationsOf(PLAN, all, { lessons, placement: {} }).find((x) => x.module.n === 2);
  assert.equal(done.state, 'done');
  assert.equal(done.share, 1);
});

test('a lesson done at an older version is marked updated', async () => {
  const { PLAN, stationsOf } = await hub();
  const s = stationsOf(PLAN, [L('02-01', '02-http', { version: 3 })], { lessons: { '02-01': finished(2) }, placement: {} });
  const row = s.find((x) => x.module.n === 2).lessons[0];
  assert.equal(row.state, 'done');
  assert.equal(row.updated, true);
});

test('a passed placement check: Module 15 is skipped, other modules open in expert form', async () => {
  const { PLAN, stationsOf, whatNext } = await hub();
  const pub = [L('15-01', '15-from-zero'), L('02-01', '02-http')];
  const fresh = stationsOf(PLAN, pub, null);
  assert.equal(whatNext(fresh).lesson.id, '15-01');
  assert.equal(whatNext(fresh).kind, 'start');
  const placed = stationsOf(PLAN, pub, { lessons: {}, placement: { '15-from-zero': { passed: true, at: 1 }, '02-http': { passed: true, at: 1 } } });
  assert.equal(placed[0].state, 'skipped');
  assert.equal(placed[0].placed, true);
  const m2 = placed.find((x) => x.module.n === 2);
  assert.equal(m2.state, 'new');
  assert.equal(m2.placed, true);
  assert.equal(whatNext(placed).lesson.id, '02-01');
  // A failed placement skips nothing.
  const failed = stationsOf(PLAN, pub, { lessons: {}, placement: { '15-from-zero': { passed: false, at: 1 } } });
  assert.equal(failed[0].state, 'new');
  // A lesson started in a skipped module is still continued, and the station is no longer skipped.
  const back = stationsOf(PLAN, pub, { lessons: { '15-01': started() }, placement: { '15-from-zero': { passed: true, at: 1 } } });
  assert.equal(back[0].state, 'going');
  assert.equal(whatNext(back).kind, 'continue');
  assert.equal(whatNext(back).lesson.id, '15-01');
});

test('what next: continue a started lesson first, then the next in study order', async () => {
  const { PLAN, stationsOf, whatNext, stationOf } = await hub();
  const pub = [L('00-00', '00-whole-path'), L('00-01', '00-whole-path'), L('02-01', '02-http'), L('02-02', '02-http')];
  const next = (lessons) => whatNext(stationsOf(PLAN, pub, { lessons, placement: {} }));
  const start = next({});
  assert.equal(start.kind, 'start');
  assert.equal(start.lesson.id, '00-00');
  assert.equal(start.lesson.href, '/engineering/00-00-l0000');
  assert.equal(start.station.module.id, '00-whole-path');
  // A started lesson wins over everything not started, even earlier in the order.
  const cont = next({ '02-02': started() });
  assert.equal(cont.kind, 'continue');
  assert.equal(cont.lesson.id, '02-02');
  // With nothing started, the first lesson not done in study order: Module 0 before Module 2.
  const gap = next({ '02-01': finished() });
  assert.equal(gap.kind, 'next');
  assert.equal(gap.lesson.id, '00-00');
  const later = next({ '00-00': finished(), '00-01': finished() });
  assert.equal(later.lesson.id, '02-01');
  const all = next({ '00-00': finished(), '00-01': finished(), '02-01': finished(), '02-02': finished() });
  assert.equal(all.kind, 'caught-up');
  assert.equal(all.coming, PLAN.modules.reduce((n, m) => n + m.lessons.length, 0) - 4);
  assert.equal(stationOf(stationsOf(PLAN, pub, null), '02-02').module.n, 2);
  assert.equal(stationOf(stationsOf(PLAN, pub, null), '99-01'), null);
});

test('only Module 15 left after skipping it means caught up', async () => {
  const { PLAN, stationsOf, whatNext } = await hub();
  const pub = [L('15-01', '15-from-zero'), L('02-01', '02-http')];
  const s = stationsOf(PLAN, pub, { lessons: { '02-01': finished() }, placement: { '15-from-zero': { passed: true, at: 1 } } });
  assert.equal(whatNext(s).kind, 'caught-up');
});

test('the course as published today: every lesson.json has its place on the path', async () => {
  const fs = require('node:fs');
  const { PLAN, stationsOf, moduleOf } = await hub();
  const dir = path.join(ROOT, 'content', 'engineering');
  const lessons = [];
  for (const m of fs.readdirSync(dir).filter((f) => /^\d{2}-/.test(f))) {
    for (const l of fs.readdirSync(path.join(dir, m))) {
      const file = path.join(dir, m, l, 'lesson.json');
      if (fs.existsSync(file)) lessons.push(JSON.parse(fs.readFileSync(file, 'utf8')));
    }
  }
  assert.ok(lessons.length > 0);
  const s = stationsOf(PLAN, lessons, null, { staff: true });
  for (const l of lessons) {
    const row = s.flatMap((x) => x.lessons).find((r) => r.id === l.id);
    assert.ok(row && row.state === 'new', l.id);
    assert.equal(row.href, `/engineering/${l.id}-${l.slug}`);
  }
  assert.equal(moduleOf(PLAN, '02-http').n, 2);
  assert.equal(moduleOf(PLAN, 15).id, '15-from-zero');
  assert.equal(moduleOf(PLAN, '99-x'), null);
});
