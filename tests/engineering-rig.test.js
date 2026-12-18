'use strict';
/*
  The quality rig (phase P10; LESSON-SPEC.md §8; VISUALS.md §6; RISKS.md R14, R22):
  - what a learner's device may report when a step fails, and what it may not;
  - the anonymous error route (counts only), the staff-only studio routes,
    the weekly health job's token and report;
  - key events: kept, compared and described, and the stored copy of the
    fixture lesson still matches the engines; the lesson broken on purpose
    does not (the browser half of "every check fails on it" is the lesson
    runner's --expect-broken, run in CI).
  The routes run in this process on a fresh database.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const DB_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-rig-'));
process.env.DB_PATH = path.join(DB_DIR, 'rig.db');
process.on('exit', () => fs.rmSync(DB_DIR, { recursive: true, force: true }));

const ROOT = path.join(__dirname, '..');
const FIXTURE = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'content');
const BROKEN = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'broken');
const client = (f) => import(pathToFileURL(path.join(ROOT, 'client', 'src', f)).href);
const script = (f) => import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', f)).href);
const rig = require('../src/engineering/rig');

const GOOD = { lesson: '02-01', step: 'predict-1', engine: 'browser', version: '1.0.0', name: 'TypeError', frames: ['playStory', 'Ns.step'] };

// ---------------------------------------------------------------- what a device may report

test('device error: exactly the allowed shape, nothing the learner wrote', () => {
  assert.deepEqual(rig.validDeviceError(GOOD), GOOD);
  // anything else is refused: an extra field, a message, code, too many frames, odd names
  for (const bad of [
    { ...GOOD, message: 'x is not a function' },
    { ...GOOD, code: 'let x = 1' },
    { ...GOOD, user: 'asha' },
    { ...GOOD, frames: Array(rig.MAX_FRAMES + 1).fill('f') },
    { ...GOOD, frames: ['https://evil.example/x.js:1:2'] },
    { ...GOOD, frames: ['my secret answer is 42'] },
    { ...GOOD, name: 'Error: the learner typed this' },
    { ...GOOD, lesson: '../../etc' },
    { ...GOOD, version: 'latest' },
    [],
    null,
    'TypeError',
  ])
    assert.equal(rig.validDeviceError(bad), null, JSON.stringify(bad));
});

test('device error: the page keeps function names only, and sends each fault once', async () => {
  const { framesOf, deviceError, reportDeviceError } = await client('engineering/rig/report.ts');
  const chrome = 'TypeError: Cannot read properties of undefined (reading "x")\n    at playStory (https://nexoraguru.in/assets/a.js:1:2)\n    at async Ns.step (https://nexoraguru.in/assets/b.js:3:4)\n    at https://nexoraguru.in/assets/c.js:5:6';
  assert.deepEqual(framesOf(chrome), ['playStory', 'Ns.step']);
  assert.deepEqual(framesOf('play@https://x/a.js:1:2\n@https://x/b.js:3:4\nstep@https://x/c.js:5:6'), ['play', 'step']);
  assert.deepEqual(framesOf(Array.from({ length: 9 }, (_, i) => `    at f${i} (x.js:1:1)`).join('\n')), ['f0', 'f1', 'f2', 'f3', 'f4']);
  const err = new TypeError('the learner typed: my answer is 42');
  const r = deviceError(err, { lesson: '02-01', step: 'predict-1', engine: 'browser', version: '1.0.0' });
  assert.equal(r.name, 'TypeError');
  assert.doesNotMatch(JSON.stringify(r), /answer is 42/, 'never the message');
  assert.ok(rig.validDeviceError(r), 'what the page builds, the server accepts');
  const sent = [];
  const send = async (url, body) => sent.push([url, body]);
  reportDeviceError(r, send);
  reportDeviceError(r, send);
  assert.equal(sent.length, 1, 'once per fault per page');
  assert.equal(sent[0][0], '/api/engineering/errors');
});

test('health report: the shape the staff page reads, and a verdict that agrees with its checks', () => {
  const run = 'https://github.com/Gurudeep306/Nexora/actions/runs/123';
  const good = { at: '2026-12-10T03:00:00Z', ok: false, run, checks: [{ name: 'Key events', ok: true }, { name: 'Lesson runner', ok: false, detail: 'axe' }] };
  assert.deepEqual(rig.validHealthReport(good), { ...good, at: '2026-12-10T03:00:00.000Z' });
  assert.equal(rig.validHealthReport({ ...good, ok: true }), null, 'ok must match the checks');
  assert.equal(rig.validHealthReport({ ...good, run: 'https://evil.example/x' }), null);
  assert.equal(rig.validHealthReport({ ...good, checks: [] }), null);
  assert.equal(rig.validHealthReport({ ...good, checks: [{ name: 'x', ok: true, detail: 'y'.repeat(2001) }] }), null);
});

test('health token: compared in constant time, and nothing passes when none is set', () => {
  assert.equal(rig.healthTokenOk('Bearer abc', 'abc'), true);
  assert.equal(rig.healthTokenOk('Bearer abd', 'abc'), false);
  assert.equal(rig.healthTokenOk('abc', 'abc'), false);
  assert.equal(rig.healthTokenOk('Bearer ', ''), false);
  assert.equal(rig.healthTokenOk('Bearer x', undefined), false);
});

test('private mode lets the health job post (its token is the key), and only that', () => {
  const { isPublicPath, PUBLIC_API } = require('../src/authz/access');
  assert.ok(PUBLIC_API.has('/api/engineering/studio/health'));
  if (typeof isPublicPath === 'function') {
    assert.equal(!!isPublicPath('/api/engineering/studio/health'), true);
    assert.equal(!!isPublicPath('/api/engineering/studio/check/fixture/02-01'), false);
  }
});

// ---------------------------------------------------------------- the routes

test('routes: anonymous error counts, staff-only studio, the health job by token', async (t) => {
  const oldToken = process.env.ENG_HEALTH_TOKEN;
  process.env.ENG_HEALTH_TOKEN = 'test-health-token';
  t.after(() => {
    if (oldToken === undefined) delete process.env.ENG_HEALTH_TOKEN;
    else process.env.ENG_HEALTH_TOKEN = oldToken;
  });
  const db = require('../src/db');
  await db.initDb();
  const express = require('express');
  const { createEngineeringRouter, MY_TABLES } = require('../src/routes/engineering');
  const app = express();
  app.use((req, _res, next) => {
    req.session = req.get('x-test-user') ? { user: { username: req.get('x-test-user') } } : {};
    next();
  });
  app.use(createEngineeringRouter({ contentDir: FIXTURE, judge: { store: null }, isStaff: (req) => req.get('x-test-user') === 'staff' }));
  const { freePort } = require('./helpers/free-port');
  const port = await freePort();
  const server = app.listen(port);
  t.after(() => server.close());
  const url = (p) => `http://127.0.0.1:${port}${p}`;
  const post = (p, body, headers = {}) => fetch(url(p), { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const get = (p, user) => fetch(url(p), { headers: user ? { 'x-test-user': user } : {} });

  // errors: anonymous, counted per day, refused unless exactly the shape
  assert.equal((await post('/api/engineering/errors', GOOD)).status, 204);
  assert.equal((await post('/api/engineering/errors', GOOD)).status, 204);
  assert.equal((await post('/api/engineering/errors', { ...GOOD, message: 'secret' })).status, 400);
  assert.equal((await post('/api/engineering/errors', { ...GOOD, lesson: '99-99' })).status, 400, 'only lessons that exist');
  const rows = await db.all('SELECT * FROM eng_errors');
  assert.equal(rows.length, 1);
  assert.equal(Number(rows[0].n), 2, 'a count, not a row per learner');
  assert.equal(rows[0].frames, 'playStory < Ns.step');
  assert.deepEqual(Object.keys(rows[0]).sort(), ['day', 'engine', 'frames', 'lesson', 'n', 'name', 'step', 'version'], 'nothing about who');
  assert.ok(!MY_TABLES.includes('eng_errors') && !MY_TABLES.includes('eng_health'), 'not per-learner data (never in a member\'s export)');

  // studio: staff only (everyone else gets the ordinary 404)
  assert.equal((await get('/api/engineering/studio/health')).status, 404);
  assert.equal((await get('/api/engineering/studio/health', 'member')).status, 404);
  assert.equal((await get('/api/engineering/studio/check/fixture/02-01', 'member')).status, 404);
  const check = await get('/api/engineering/studio/check/fixture/02-01', 'staff');
  assert.equal(check.status, 200);
  assert.deepEqual((await check.json()).findings, [], 'the fixture lesson passes the checker');
  const broken = await (await get('/api/engineering/studio/check/broken/02-01', 'staff')).json();
  assert.deepEqual(broken.findings.map((f) => f.message), ['check c1: the answer "c" is not one of its options'], 'the broken lesson shows its own fault, checked against the fixture\'s shared files');
  assert.equal((await get('/api/engineering/studio/check/nowhere/02-01', 'staff')).status, 404);
  assert.equal((await get('/api/engineering/studio/check/fixture/99-99', 'staff')).status, 404);

  // the health job: its token, a valid report, read back by staff with the error counts
  const report = { at: new Date().toISOString(), ok: true, run: 'https://github.com/Gurudeep306/Nexora/actions/runs/1', checks: [{ name: 'Key events', ok: true }] };
  assert.equal((await post('/api/engineering/studio/health', { report })).status, 404, 'no token');
  assert.equal((await post('/api/engineering/studio/health', { report }, { authorization: 'Bearer wrong' })).status, 404);
  assert.equal((await post('/api/engineering/studio/health', { report: { ...report, ok: false } }, { authorization: 'Bearer test-health-token' })).status, 400);
  assert.equal((await post('/api/engineering/studio/health', { report }, { authorization: 'Bearer test-health-token' })).status, 200);
  const health = await (await get('/api/engineering/studio/health', 'staff')).json();
  assert.deepEqual(health.report, report);
  assert.equal(health.errors.length, 1);
  assert.equal(health.errors[0].n, 2);
  assert.deepEqual(health.errors[0].frames, ['playStory', 'Ns.step']);
});

// ---------------------------------------------------------------- key events

test('key events: what is kept, release matching, and the first difference in words', async () => {
  const K = await client('engineering/rig/keyEvents.ts');
  assert.deepEqual(K.keyEvent({ seq: 1, action: 1, t: 12.5, kind: 'http.request', data: { m: 'GET' }, cause: { event: 0 } }), { seq: 1, action: 1, kind: 'http.request', cause: { event: 0 }, data: { m: 'GET' } }, 'no times');
  assert.equal(K.sameRelease('1.0', '1.0.7'), true, 'a patch keeps every event');
  assert.equal(K.sameRelease('1.0', '1.1.0'), false);
  assert.deepEqual(K.staleEngines({ browser: '1.0', sandbox: '1.0' }, { browser: '1.0.2', sandbox: '2.0.0' }), [{ engine: 'sandbox', verified: '1.0', now: '2.0.0' }]);
  const a = [{ seq: 0, action: 1, kind: 'x', data: {} }];
  const b = [{ seq: 0, action: 1, kind: 'y', data: {} }];
  assert.equal(K.firstDifference(a, a), null);
  assert.equal(K.firstDifference(a, b).kind, 'changed');
  assert.equal(K.firstDifference([], a).kind, 'added');
  assert.equal(K.firstDifference(a, []).kind, 'removed');
  assert.match(K.describeDifference(K.firstDifference(a, b)), /event #0 changed/);
  assert.deepEqual(
    K.compareScenes({ one: a, gone: a }, { one: a, fresh: a }).map((v) => [v.scene, v.state]),
    [['fresh', 'new'], ['gone', 'gone'], ['one', 'same']],
  );
});

test('key events: the fixture lesson plays exactly as verified; the broken one does not', async () => {
  const { compareLesson, engineVersions, lessonDirs } = await script('e2e/key-events.mjs');
  const versions = await engineVersions();
  const [good] = lessonDirs(FIXTURE);
  assert.deepEqual(await compareLesson(good, versions), []);
  const [bad] = lessonDirs(BROKEN);
  const problems = await compareLesson(bad, versions);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /scene "order": event #1 changed/);
  // an engine that moved a release makes every lesson verified with it stale
  const moved = await compareLesson(good, { ...versions, browser: '9.0.0' });
  assert.ok(moved.some((p) => /browser/.test(p)), moved.join('\n'));
});

test('the broken lesson keeps one fault per check of the lesson runner', () => {
  const dir = path.join(BROKEN, '02-http', '01-refresh-warning');
  const lesson = JSON.parse(fs.readFileSync(path.join(dir, 'lesson.json'), 'utf8'));
  const c1 = lesson.check.find((q) => q.id === 'c1');
  assert.ok(!c1.options.includes(c1.answer), 'the check cannot be finished as written');
  assert.match(fs.readFileSync(path.join(dir, 'en.md'), 'utf8'), /\[\]\(#nowhere\)/, 'a link with no name');
  assert.match(fs.readFileSync(path.join(dir, 'scenes.ts'), 'utf8'), /typeof window !== 'undefined'\) throw/, 'a scene that fails in a browser');
  // and the runner knows every kind
  const runner = fs.readFileSync(path.join(ROOT, 'scripts', 'engineering', 'e2e', 'lesson-run.mjs'), 'utf8');
  for (const kind of ['key events', 'marked done', 'axe', 'errors', 'picture']) assert.match(runner, new RegExp(`kind: '${kind}'`), kind);
});
