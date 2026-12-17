'use strict';
/*
  The lesson API (docs/engineering/CONTRACTS.md C7; phase P08) on a real
  server with the fixture lesson 02-01 and the fixture placement check of
  02-http (tests/fixtures/engineering/content):
  - signed-in members only;
  - predictions and AI checks are recorded once per step (the first answer
    stands); checks and drills keep every try;
  - "complete" answers 409 with what is missing until every prediction, every
    AI check, the check (any score) and one drill answer are in, then marks
    the lesson done once, at the lesson's version;
  - the placement check passes at its pass mark and the best try stands;
  - export gives back all my learning data (never a lab's seed) and delete
    removes all of it, other learners' rows untouched.
  The grading rules are the page's own (client/src/engineering/lesson/rules.ts),
  tested directly first.
*/
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const CONTENT = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'content');
const LABS = path.join(ROOT, 'tests', 'fixtures', 'engineering-labs');
const LESSON = JSON.parse(fs.readFileSync(path.join(CONTENT, '02-http', '01-refresh-warning', 'lesson.json'), 'utf8'));
const PLACEMENT = JSON.parse(fs.readFileSync(path.join(CONTENT, '02-http', 'placement', 'placement.json'), 'utf8'));
const rules = () => import(pathToFileURL(path.join(ROOT, 'client/src/engineering/lesson/rules.ts')).href);

// ---------------------------------------------------------------- the shared rules

test('rules: what is missing, step by step, until the lesson is earned', async () => {
  const { missingParts, EMPTY } = await rules();
  assert.deepEqual(missingParts(LESSON, EMPTY), ['predict-1', 'ai-check', 'check', 'drill']);
  assert.deepEqual(missingParts(LESSON, { ...EMPTY, predictions: ['predict-1'] }), ['ai-check', 'check', 'drill']);
  // a score of 0 still counts as answered: the check is learning, any score
  assert.deepEqual(missingParts(LESSON, { predictions: ['predict-1'], ai: ['ai-check'], check: 0, drills: [] }), ['drill']);
  // a drill id the lesson does not have does not count
  assert.deepEqual(missingParts(LESSON, { predictions: ['predict-1'], ai: ['ai-check'], check: 0, drills: ['d9'] }), ['drill']);
  assert.deepEqual(missingParts(LESSON, { predictions: ['predict-1'], ai: ['ai-check'], check: 0, drills: ['d1'] }), []);
});

test('rules: grading gives one reason per question, the picked option\'s why, and unknown answers count as unanswered', async () => {
  const { grade, gradePlacement, predictionRight, predictionValid, aiCheckValid, answersSome } = await rules();
  const g = grade(LESSON.check, { c1: 'b' });
  assert.deepEqual(g, { correct: 0, total: 1, reasons: { c1: { picked: 'b', answer: 'a', correct: false, why: 'c1.b.why' } } });
  assert.equal(grade(LESSON.check, { c1: 'z' }).reasons.c1.picked, null);
  assert.equal(answersSome(LESSON.check, { c1: 'z' }), false);
  assert.equal(answersSome(LESSON.check, ['a']), false);
  const p = gradePlacement(PLACEMENT, { q1: 'a', q2: 'b', q3: 'a' });
  assert.deepEqual([p.passed, p.correct, p.total], [true, 2, 3]);
  assert.equal(gradePlacement(PLACEMENT, { q1: 'a' }).passed, false);
  const predict = LESSON.steps.find((s) => s.kind === 'predict');
  assert.equal(predictionRight(predict, 'b'), true);
  assert.equal(predictionRight(predict, 'a'), false);
  assert.equal(predictionValid(predict, 'c'), false);
  const value = { id: 'v', kind: 'predict', scene: 's', answer: 3 };
  assert.equal(predictionValid(value, ' 3 '), true);
  assert.equal(predictionRight(value, ' 3 '), true);
  assert.equal(predictionRight(value, ''), false);
  const ai = LESSON.steps.find((s) => s.kind === 'ai-check');
  assert.equal(aiCheckValid(ai, 'b'), true);
  assert.equal(aiCheckValid(ai, 'z'), false);
  assert.equal(aiCheckValid(predict, 'b'), false);
});

// ---------------------------------------------------------------- the routes, on a real server

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-eng-api-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';
const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, body: json, text, headers: r.headers };
};
function sql(stmt, ...args) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try {
    return db.prepare(stmt).all(...args).map((r) => ({ ...r }));
  } finally {
    db.close();
  }
}
const stamp = Date.now().toString(36).slice(-6);
const ANA = `ana${stamp}`;
const BEN = `ben${stamp}`;
let ana, ben;

async function register(username) {
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, email: `${username}@t.io`, password: 'secret123' }) });
  assert.equal(r.status, 200);
  return (r.headers.get('set-cookie') || '').split(';')[0];
}

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', ENG_CONTENT_DIR: CONTENT, ENG_LABS_DIR: LABS },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (serverLog += d));
  proc.stderr.on('data', (d) => (serverLog += d));
  for (let i = 0; i < 160; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null) throw new Error(`server exited early: ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  ana = await register(ANA);
  ben = await register(BEN);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

const L = '/api/engineering/lessons/02-01';

test('signed-in members only', async () => {
  for (const [method, p, body] of [
    ['GET', '/api/engineering/progress'],
    ['POST', `${L}/predictions`, { step: 'predict-1', option: 'b' }],
    ['POST', `${L}/check`, { answers: { c1: 'a' } }],
    ['POST', `${L}/ai-check`, { step: 'ai-check', answer: 'b' }],
    ['POST', `${L}/drill`, { drill: 'd1', answer: 'x' }],
    ['POST', `${L}/complete`],
    ['POST', '/api/engineering/placement/02-http', { answers: { q1: 'a' } }],
    ['GET', '/api/engineering/me/export'],
    ['DELETE', '/api/engineering/me'],
  ]) assert.equal((await call(method, p, null, body)).status, 401, `${method} ${p}`);
});

test('a lesson is done only when earned: 409 with what is missing after each part, then done once', async () => {
  assert.deepEqual((await call('GET', '/api/engineering/progress', ana)).body, { lessons: {}, placement: {} });
  const complete = () => call('POST', `${L}/complete`, ana);
  let r = await complete();
  assert.equal(r.status, 409);
  assert.deepEqual(r.body, { missing: ['predict-1', 'ai-check', 'check', 'drill'] });

  // a wrong prediction counts as made, and the first answer stands
  assert.deepEqual((await call('POST', `${L}/predictions`, ana, { step: 'predict-1', option: 'a' })).body, { ok: true });
  assert.deepEqual((await call('POST', `${L}/predictions`, ana, { step: 'predict-1', option: 'b' })).body, { ok: true });
  assert.deepEqual(sql('SELECT option, correct FROM eng_predictions WHERE user_id = ?', ANA), [{ option: 'a', correct: 0 }]);
  assert.deepEqual((await complete()).body, { missing: ['ai-check', 'check', 'drill'] });

  assert.deepEqual((await call('POST', `${L}/ai-check`, ana, { step: 'ai-check', answer: 'b' })).body, { ok: true, correct: true });
  assert.deepEqual((await call('POST', `${L}/ai-check`, ana, { step: 'ai-check', answer: 'a' })).body, { ok: true, correct: false });
  assert.deepEqual(sql('SELECT answer, correct FROM eng_ai_checks WHERE user_id = ?', ANA), [{ answer: 'b', correct: 1 }]);
  assert.deepEqual((await complete()).body, { missing: ['check', 'drill'] });

  // the check: any score counts; the reasons come back
  r = await call('POST', `${L}/check`, ana, { answers: { c1: 'b' } });
  assert.equal(r.status, 200, r.text);
  assert.deepEqual(r.body, { correct: 0, reasons: { c1: { picked: 'b', answer: 'a', correct: false, why: 'c1.b.why' } } });
  assert.deepEqual((await complete()).body, { missing: ['drill'] });
  assert.equal((await call('POST', `${L}/check`, ana, { answers: { c1: 'a' } })).body.correct, 1);

  // the drill: the learner's own words; empty or too long is refused
  assert.equal((await call('POST', `${L}/drill`, ana, { drill: 'd1', answer: '   ' })).status, 400);
  assert.equal((await call('POST', `${L}/drill`, ana, { drill: 'd1', answer: 'x'.repeat(4001) })).status, 400);
  assert.equal((await call('POST', `${L}/drill`, ana, { drill: 'd9', answer: 'hi' })).status, 400);
  assert.deepEqual((await call('POST', `${L}/drill`, ana, { drill: 'd1', answer: 'A POST may change data, so a second one could order twice.' })).body, { ok: true });

  r = await complete();
  assert.equal(r.status, 200, r.text);
  const [row] = sql('SELECT state, version, done_at FROM eng_progress WHERE user_id = ?', ANA);
  assert.equal(row.state, 'done');
  assert.equal(row.version, LESSON.version);
  // marked once: completing again keeps the first date
  await new Promise((res) => setTimeout(res, 5));
  assert.equal((await complete()).status, 200);
  assert.equal(sql('SELECT done_at FROM eng_progress WHERE user_id = ?', ANA)[0].done_at, row.done_at);

  const p = (await call('GET', '/api/engineering/progress', ana)).body;
  assert.deepEqual(p.lessons['02-01'], { version: 1, state: 'done', predictions: ['predict-1'], ai: ['ai-check'], check: 1, drills: ['d1'], doneAt: row.done_at });
  // another learner sees none of it
  assert.deepEqual((await call('GET', '/api/engineering/progress', ben)).body, { lessons: {}, placement: {} });
});

test('bad answers are refused: unknown lessons, steps, options and empty checks', async () => {
  assert.equal((await call('POST', '/api/engineering/lessons/99-99/predictions', ben, { step: 'predict-1', option: 'b' })).status, 404);
  assert.equal((await call('POST', '/api/engineering/lessons/99-99/complete', ben)).status, 404);
  assert.equal((await call('POST', `${L}/predictions`, ben, { step: 'predict-1', option: 'z' })).status, 400);
  assert.equal((await call('POST', `${L}/predictions`, ben, { step: 'explain-1', option: 'a' })).status, 400);
  assert.equal((await call('POST', `${L}/ai-check`, ben, { step: 'predict-1', answer: 'b' })).status, 400);
  assert.equal((await call('POST', `${L}/ai-check`, ben, { step: 'ai-check', answer: 'z' })).status, 400);
  assert.equal((await call('POST', `${L}/check`, ben, { answers: {} })).status, 400);
  assert.equal((await call('POST', `${L}/check`, ben, { answers: { c1: 'z' } })).status, 400);
  assert.equal((await call('POST', `${L}/check`, ben, { answers: 'a' })).status, 400);
  // nothing was recorded for ben
  assert.equal(sql('SELECT COUNT(*) AS n FROM eng_progress WHERE user_id = ?', BEN)[0].n, 0);
});

test('placement: passes at its pass mark, every try recorded, the best stands', async () => {
  assert.equal((await call('POST', '/api/engineering/placement/09-none', ana, { answers: { q1: 'a' } })).status, 404);
  assert.equal((await call('POST', '/api/engineering/placement/02-http', ana, { answers: {} })).status, 400);
  let r = await call('POST', '/api/engineering/placement/02-http', ana, { answers: { q1: 'b', q2: 'b', q3: 'a' } });
  assert.equal(r.status, 200, r.text);
  assert.deepEqual([r.body.passed, r.body.correct, r.body.total], [false, 1, 3]);
  assert.equal(r.body.reasons.q1.why, 'q1.b.why');
  assert.equal((await call('GET', '/api/engineering/progress', ana)).body.placement['02-http'].passed, false);
  r = await call('POST', '/api/engineering/placement/02-http', ana, { answers: { q1: 'a', q2: 'b', q3: 'c' } });
  assert.deepEqual([r.body.passed, r.body.correct], [true, 3]);
  const passedAt = (await call('GET', '/api/engineering/progress', ana)).body.placement['02-http'];
  assert.equal(passedAt.passed, true);
  // a worse try afterwards does not take the pass away
  await call('POST', '/api/engineering/placement/02-http', ana, { answers: { q1: 'b' } });
  assert.deepEqual((await call('GET', '/api/engineering/progress', ana)).body.placement['02-http'], passedAt);
  assert.equal(sql('SELECT COUNT(*) AS n FROM eng_placement WHERE user_id = ?', ANA)[0].n, 3);
});

test('export gives back all my learning data, never a lab seed; delete removes it all and only mine', async () => {
  await call('POST', '/api/engineering/lessons/02-01/deeper', ana, { problem: 'p1', answer: 'a' });
  await call('POST', `${L}/predictions`, ben, { step: 'predict-1', option: 'b' });
  // a lab row, as the judge writes it (the seed must never leave the server)
  sql("INSERT INTO eng_labs (user_id, module, version, seed, state, score, report, at) VALUES (?, '02-http', 1, 987654321, 'done', 1, '{\"passed\":1,\"total\":1,\"failures\":[]}', 1)", ANA);

  const r = await call('GET', '/api/engineering/me/export', ana);
  assert.equal(r.status, 200, r.text);
  assert.match(r.headers.get('content-disposition') || '', /attachment/);
  const t = r.body.tables;
  assert.equal(r.body.kind, 'nexora-engineering-export');
  assert.deepEqual(Object.keys(t).sort(), ['eng_ai_checks', 'eng_ask', 'eng_checks', 'eng_daily', 'eng_deeper', 'eng_drills', 'eng_labs', 'eng_placement', 'eng_predictions', 'eng_progress', 'eng_repo']);
  assert.equal(t.eng_progress[0].state, 'done');
  assert.equal(t.eng_drills[0].answer, 'A POST may change data, so a second one could order twice.');
  assert.deepEqual(t.eng_checks.map((c) => c.answers), [{ c1: 'b' }, { c1: 'a' }]);
  assert.equal(t.eng_deeper[0].answer, 'a');
  assert.deepEqual(t.eng_labs[0].report, { passed: 1, total: 1, failures: [] });
  assert.ok(!('seed' in t.eng_labs[0]));
  assert.ok(!r.text.includes('987654321'), 'the seed never leaves the server');
  assert.ok(!r.text.includes(ANA), 'rows are mine: no user column');
  assert.ok(!r.text.includes(BEN));

  assert.deepEqual((await call('DELETE', '/api/engineering/me', ana)).body, { ok: true });
  for (const table of ['eng_progress', 'eng_predictions', 'eng_checks', 'eng_ai_checks', 'eng_drills', 'eng_placement', 'eng_labs', 'eng_deeper'])
    assert.equal(sql(`SELECT COUNT(*) AS n FROM ${table} WHERE user_id = ?`, ANA)[0].n, 0, table);
  assert.deepEqual((await call('GET', '/api/engineering/progress', ana)).body, { lessons: {}, placement: {} });
  assert.equal((await call('GET', '/api/engineering/progress', ben)).body.lessons['02-01'].predictions[0], 'predict-1');
});
