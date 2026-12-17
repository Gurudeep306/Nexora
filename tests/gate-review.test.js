// GATE review (04 §3.0.1, §3.7): the count-only queue, grades 1–4 on review
// answers, review settings (daily maximum, retention target, advanced
// grading), suspend and reset, and retention over the last 30 days.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { nextReview, confidenceOfGrade, isoDay, addDays } = require('../src/gate/attempts');
const { parseReviewSettings, REVIEW_DEFAULTS } = require('../src/gate/review-settings');
const { loadGateBank } = require('../src/routes/gate');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-review-'));
let proc, base;
let serverLog = '';
const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};
async function signup(name) {
  const r = await fetch(`${base}/api/user/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: name, email: `${name}@t.io`, password: 'secret123' }),
  });
  assert.equal(r.status, 200);
  return r.headers.get('set-cookie').split(';')[0];
}

const bank = loadGateBank();
const mcqs = bank.questions.filter((q) => q.type === 'MCQ' && /^[A-D]$/.test(String(q.answer || ''))).slice(0, 14);
const wrong = (a) => (a === 'A' ? 'B' : 'A');
const stamp = Date.now().toString(36);
let alice, bob;

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: path.join(tmp, 'test.db'), DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch {}
    if (proc.exitCode !== null) throw new Error(serverLog);
    await new Promise((r) => setTimeout(r, 250));
  }
  alice = await signup(`ra${stamp}`);
  bob = await signup(`rb${stamp}`);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
});

/* ── Pure ── */
test('nextReview: grade 1 is a lapse even when right; 2–4 are confidence 1–3', () => {
  const today = '2026-12-17';
  const prev = { ease: 2.5, interval_days: 3, srs_streak: 2 };
  assert.deepEqual(nextReview(prev, 'correct', undefined, today, { grade: 1 }), { ease: 2.3, interval_days: 1, due: '2026-12-18', srs_streak: 0 });
  assert.equal(nextReview(prev, 'correct', undefined, today, { grade: 2 }).ease, 2.35);
  assert.equal(nextReview(prev, 'correct', undefined, today, { grade: 3 }).ease, 2.5);
  assert.equal(nextReview(prev, 'correct', undefined, today, { grade: 4 }).ease, 2.6);
  // A wrong answer is a lapse whatever the grade.
  assert.equal(nextReview(prev, 'wrong', undefined, today, { grade: 4 }).interval_days, 1);
  assert.deepEqual([1, 2, 3, 4].map(confidenceOfGrade), [undefined, 1, 2, 3]);
  // No grade: the old behaviour.
  assert.deepEqual(nextReview(prev, 'correct', 3, today), nextReview(prev, 'correct', undefined, today, { grade: 4 }));
});

test('nextReview: the retention target stretches or shrinks grown intervals', () => {
  const today = '2026-12-17';
  const prev = { ease: 2.5, interval_days: 10, srs_streak: 3 };
  assert.equal(nextReview(prev, 'correct', 2, today, { retention: 0.9 }).interval_days, 25);
  assert.equal(nextReview(prev, 'correct', 2, today).interval_days, 25);
  // ln(0.8)/ln(0.9) ≈ 2.12 → longer; ln(0.95)/ln(0.9) ≈ 0.49 → shorter.
  assert.equal(nextReview(prev, 'correct', 2, today, { retention: 0.8 }).interval_days, 53);
  assert.equal(nextReview(prev, 'correct', 2, today, { retention: 0.95 }).interval_days, 12);
  // The first two steps (1 and 3 days) stay as they are.
  assert.equal(nextReview({ ease: 2.5, interval_days: 0, srs_streak: 0 }, 'correct', 2, today, { retention: 0.8 }).interval_days, 1);
});

test('parseReviewSettings: ranges and kept fields', () => {
  assert.deepEqual(REVIEW_DEFAULTS, { maxPerDay: 50, retention: 0.9, advancedGrading: false });
  assert.deepEqual(parseReviewSettings({ maxPerDay: 20 }).settings, { maxPerDay: 20, retention: 0.9, advancedGrading: false });
  assert.deepEqual(parseReviewSettings({ retention: 0.95 }, { maxPerDay: 20, retention: 0.9, advancedGrading: true }).settings, {
    maxPerDay: 20, retention: 0.95, advancedGrading: true,
  });
  assert.match(parseReviewSettings({ maxPerDay: 9 }).error, /maxPerDay/);
  assert.match(parseReviewSettings({ maxPerDay: 201 }).error, /maxPerDay/);
  assert.match(parseReviewSettings({ maxPerDay: 20.5 }).error, /maxPerDay/);
  assert.match(parseReviewSettings({ retention: 0.98 }).error, /retention/);
  assert.match(parseReviewSettings({ retention: '0.9' }).error, /retention/);
  assert.match(parseReviewSettings({ advancedGrading: 1 }).error, /advancedGrading/);
  assert.match(parseReviewSettings(null).error, /required/);
});

/* ── The API ── */
test('review: count only, reset, suspend, settings, grades, retention', async () => {
  const today = isoDay();
  // Nothing due yet.
  const empty = await call('GET', '/api/gate/me/review?countOnly=1', alice);
  assert.deepEqual(empty.body, { ok: true, dueCount: 0, available: 0 });
  assert.equal((await call('GET', '/api/gate/me/review?countOnly=1')).status, 401);

  // Reset brings questions back today (bulk), suspend takes one out.
  const ids = mcqs.slice(0, 12).map((q) => q.id);
  const reset = await call('POST', '/api/gate/me/review/reset', alice, { ids });
  assert.equal(reset.status, 200);
  assert.equal(reset.body.review.due, today);
  assert.equal((await call('POST', '/api/gate/me/review/reset', alice, { ids: ['no-such-q'] })).status, 404);
  assert.equal((await call('POST', '/api/gate/me/review/reset', alice, { ids: [] })).status, 404);
  assert.equal((await call('GET', '/api/gate/me/review?countOnly=1', alice)).body.dueCount, 12);

  assert.equal((await call('POST', `/api/gate/me/review/${ids[0]}/suspend`, alice)).status, 200);
  let q = await call('GET', '/api/gate/me/review?limit=100', alice);
  assert.equal(q.body.dueCount, 11);
  assert.ok(!q.body.due.includes(ids[0]));
  assert.equal(q.body.suspendedCount, 1);
  assert.deepEqual(q.body.settings, REVIEW_DEFAULTS);
  const prog = await call('GET', `/api/gate/me/progress?ids=${ids[0]}`, alice);
  assert.equal(prog.body.progress[ids[0]].suspended, true);
  // Bring it back.
  assert.equal((await call('POST', `/api/gate/me/review/${ids[0]}/suspend`, alice, { suspended: false })).status, 200);
  assert.equal((await call('GET', '/api/gate/me/review?countOnly=1', alice)).body.dueCount, 12);
  assert.equal((await call('POST', `/api/gate/me/review/${ids[0]}/suspend`, alice, { suspended: 'no' })).status, 400);
  assert.equal((await call('POST', '/api/gate/me/review/nope/suspend', alice)).status, 404);
  // Bob's queue is his own.
  assert.equal((await call('GET', '/api/gate/me/review?countOnly=1', bob)).body.dueCount, 0);

  // Settings.
  assert.deepEqual((await call('GET', '/api/gate/me/review/settings', alice)).body.settings, REVIEW_DEFAULTS);
  assert.equal((await call('PUT', '/api/gate/me/review/settings', alice, { maxPerDay: 5 })).status, 400);
  const put = await call('PUT', '/api/gate/me/review/settings', alice, { maxPerDay: 10, advancedGrading: true });
  assert.deepEqual(put.body.settings, { maxPerDay: 10, retention: 0.9, advancedGrading: true });
  assert.deepEqual((await call('GET', '/api/gate/me/review/settings', alice)).body.settings, put.body.settings);
  assert.deepEqual((await call('GET', '/api/gate/me/review/settings', bob)).body.settings, REVIEW_DEFAULTS);

  // Grades on review answers.
  assert.equal((await call('POST', '/api/gate/attempts', alice, { questionId: ids[0], response: mcqs[0].answer, mode: 'review', grade: 5 })).status, 400);
  const forgot = await call('POST', '/api/gate/attempts', alice, { questionId: ids[0], response: mcqs[0].answer, mode: 'review', grade: 1 });
  assert.equal(forgot.status, 200);
  assert.equal(forgot.body.outcome, 'correct');
  assert.equal(forgot.body.review.due, addDays(today, 1), 'forgot comes back tomorrow even when right');
  const easy = await call('POST', '/api/gate/attempts', alice, { questionId: ids[1], response: mcqs[1].answer, mode: 'review', grade: 4 });
  assert.equal(easy.body.review.ease, 2.6);
  for (let i = 2; i < 10; i++) {
    const r = i < 8 ? mcqs[i].answer : wrong(mcqs[i].answer);
    assert.equal((await call('POST', '/api/gate/attempts', alice, { questionId: ids[i], response: r, mode: 'review', grade: 3 })).status, 200);
  }

  // 10 reviewed today with a maximum of 10: nothing more today.
  q = await call('GET', '/api/gate/me/review', alice);
  assert.equal(q.body.dueCount, 2);
  assert.equal(q.body.available, 0);
  assert.deepEqual(q.body.due, []);
  assert.deepEqual(q.body.today, { reviewed: 10, forgotten: 3 });
  // 8 right answers, but one was graded "forgot": 7 of 10 recalled.
  assert.deepEqual(q.body.retention, { days: 30, answered: 10, right: 7, share: 0.7 });
  const c = await call('GET', '/api/gate/me/review?countOnly=1', alice);
  assert.deepEqual(c.body, { ok: true, dueCount: 2, available: 0 });

  // A higher maximum opens the rest.
  await call('PUT', '/api/gate/me/review/settings', alice, { maxPerDay: 20 });
  q = await call('GET', '/api/gate/me/review', alice);
  assert.equal(q.body.available, 2);
  assert.equal(q.body.due.length, 2);
});
