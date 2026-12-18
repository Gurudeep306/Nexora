// Server-kept past-paper attempts (src/routes/gate-papers.js, 04 §3.5.9 and
// §3.6): start, resume, the console's mirror, a second device, late submit
// graded from the mirror, idempotent submit, isolation, rank only from 30
// members; plus the pure parts (src/gate/paper-eval.js, attempt-state.js).
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadGateBank, sortPaperQuestions } = require('../src/routes/gate');
const { evaluatePaper, rankAmongMembers, membersMedianTimes, RANK_MIN_MEMBERS } = require('../src/gate/paper-eval');
const { parseAttemptState, gradedResponses, answerChanges, MAX_STATE_BYTES } = require('../src/gate/attempt-state');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-papers-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';

async function waitFor(url) {
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    if (proc && proc.exitCode !== null) throw new Error(`server exited early (${proc.exitCode}): ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server not ready within 40s: ${serverLog}`);
}
const call = async (method, p, cookie, body, headers = {}) => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}), ...headers },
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
/* Move an attempt's end time into the past, as if the clock ran out. */
function expire(attemptId) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB);
  try {
    const past = Date.now() - 10 * 60 * 1000;
    db.prepare('UPDATE gate_paper_attempts SET ends_at=? WHERE id=?').run(past, attemptId);
  } finally {
    db.close();
  }
}

const bank = loadGateBank();
const letterMcq = (q) => q.type === 'MCQ' && /^[A-D]$/.test(String(q.answer || ''));
// A paper with at least three single-letter MCQs.
const paperId = (() => {
  const n = new Map();
  for (const q of bank.questions) if (q.paper && letterMcq(q)) n.set(q.paper, (n.get(q.paper) || 0) + 1);
  return [...n.entries()].find(([, c]) => c >= 3)[0];
})();
const paperQs = sortPaperQuestions(bank.questions.filter((q) => q.paper === paperId));
const [q1, q2, q3] = paperQs.filter(letterMcq);
const wrong = (a) => (a === 'A' ? 'B' : 'A');

const stamp = Date.now().toString(36);
let alice, bob;

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  alice = await signup(`pa${stamp}`);
  bob = await signup(`pb${stamp}`);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
});

/* ── Pure parts ── */
test('evaluatePaper: marks, negatives, sections and the graded list', () => {
  const qs = [
    { id: 'a', section: 'ga', subject: 'GA', type: 'MCQ', marks: 1, answer: 'A', options: [{}, {}, {}, {}] },
    { id: 'b', section: 'cs', subject: 'OS', type: 'MCQ', marks: 2, answer: 'C', options: [{}, {}, {}, {}] },
    { id: 'c', section: 'cs', subject: 'OS', type: 'MCQ', marks: 1, answer: 'D', options: [{}, {}, {}, {}] },
  ];
  const { summary, graded } = evaluatePaper(qs, { a: 'A', b: 'B' }, { a: 30, b: '45', c: -3 });
  assert.equal(summary.maxMarks, 4);
  assert.equal(summary.correctCount, 1);
  assert.equal(summary.incorrectCount, 1);
  assert.equal(summary.unattemptedCount, 1);
  assert.equal(summary.positiveMarks, 1);
  assert.equal(summary.negativeMarks, 0.67);
  assert.equal(summary.totalScore, 0.33);
  assert.equal(summary.sectionStats.ga.score, 1);
  assert.equal(summary.subjectStats.OS.accuracy, 0);
  assert.equal(summary.evaluationDetails[2].timeSpentSeconds, 0, 'a negative time counts as none');
  assert.deepEqual(graded.map((g) => [g.q.id, g.timeMs]), [['a', 30000], ['b', 45000]]);
  // A total below zero is shown as zero.
  assert.equal(evaluatePaper(qs, { b: 'A' }).summary.totalScore, 0);
});

test('rankAmongMembers: null under 30 members, a position with its count from 30', () => {
  assert.equal(RANK_MIN_MEMBERS, 30);
  assert.equal(rankAmongMembers(50, Array.from({ length: 29 }, (_, i) => i)), null);
  const bests = Array.from({ length: 30 }, (_, i) => i * 2); // 0..58
  assert.deepEqual(rankAmongMembers(58, bests), { position: 1, of: 30 });
  assert.deepEqual(rankAmongMembers(40, bests), { position: 10, of: 30 });
});

test('membersMedianTimes: a question needs 30 members who spent time on it', () => {
  const maps = Array.from({ length: 30 }, (_, i) => ({ a: (i + 1) * 10, b: i < 29 ? 5 : 0 }));
  maps.push(null, { a: 'x' });
  // a: 10 … 300 → median (150 + 160) / 2; b: only 29 members with time.
  assert.deepEqual(membersMedianTimes(maps), { a: 155 });
  assert.deepEqual(membersMedianTimes([]), {});
});

test('parseAttemptState: validates against the paper and caps the size', () => {
  const ids = ['x', 'y'];
  const ok = parseAttemptState(
    { responses: { x: 'A', y: null }, statuses: { x: 'answered' }, timeSpent: { x: 12.4 }, current: 1, log: [{ q: 'x', from: null, to: 'A', t: 5 }] },
    ids,
  );
  assert.deepEqual(ok.state, {
    responses: { x: 'A' },
    statuses: { x: 'answered' },
    timeSpent: { x: 12 },
    current: 1,
    log: [{ q: 'x', from: null, to: 'A', t: 5 }],
  });
  assert.match(parseAttemptState({ responses: { z: 'A' } }, ids).error, /Unknown question/);
  assert.match(parseAttemptState({ statuses: { x: 'maybe' } }, ids).error, /Invalid status/);
  assert.match(parseAttemptState({ timeSpent: { x: -1 } }, ids).error, /Invalid time/);
  assert.match(parseAttemptState({ current: 2 }, ids).error, /current/);
  assert.match(parseAttemptState({ responses: { x: { a: 1 } } }, ids).error, /Invalid response/);
  assert.match(parseAttemptState({ log: [{ q: 'z', to: 'A', t: 1 }] }, ids).error, /log/);
  assert.match(parseAttemptState('nope', ids).error, /State required/);
  const big = { responses: { x: 'a'.repeat(400) }, log: Array.from({ length: 300 }, () => ({ q: 'x', from: 'a'.repeat(200), to: 'b'.repeat(200), t: 1 })) };
  assert.ok(JSON.stringify(big).length > MAX_STATE_BYTES);
  assert.match(parseAttemptState(big, ids).error, /64 KB/);
});

test('gradedResponses: only answered and answered-and-marked count', () => {
  const r = gradedResponses({
    responses: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' },
    statuses: { a: 'answered', b: 'answered-marked', c: 'marked-for-review', d: 'not-answered' },
  });
  assert.deepEqual(r, { a: 'A', b: 'B', e: 'E' });
  assert.deepEqual(gradedResponses(null), {});
});

test('answerChanges: first saved answer against the last', () => {
  const right = { p: 'A', q: 'B', r: 'C', s: 'D' };
  const isRight = (id, v) => right[id] === v;
  const log = [
    { q: 'p', from: null, to: 'C' }, { q: 'p', from: 'C', to: 'A' }, // wrong → right
    { q: 'q', from: null, to: 'B' }, { q: 'q', from: 'B', to: 'A' }, // right → wrong
    { q: 'r', from: null, to: 'A' }, { q: 'r', from: 'A', to: 'B' }, // wrong → wrong
    { q: 's', from: null, to: 'A' }, { q: 's', from: 'A', to: 'B' }, { q: 's', from: 'B', to: 'A' }, // back where it began
  ];
  assert.deepEqual(answerChanges(log, isRight), { wrongToRight: ['p'], rightToWrong: ['q'], wrongToWrong: ['r'] });
  assert.deepEqual(answerChanges(undefined, isRight), { wrongToRight: [], rightToWrong: [], wrongToWrong: [] });
});

/* ── The API ── */
test('a paper attempt: start, resume, mirror, second device, submit once', async () => {
  assert.equal((await call('POST', `/api/gate/papers/${paperId}/attempts`)).status, 401);
  assert.equal((await call('POST', '/api/gate/papers/no-such-paper/attempts', alice)).status, 404);

  const start = await call('POST', `/api/gate/papers/${paperId}/attempts`, alice);
  assert.equal(start.status, 201);
  const a = start.body.attempt;
  assert.match(a.id, /^pa_[0-9a-f]{16}$/);
  assert.equal(a.endsAt - a.startedAt, 180 * 60 * 1000);

  // Starting again hands back the same attempt with the same end time.
  const again = await call('POST', `/api/gate/papers/${paperId}/attempts`, alice);
  assert.equal(again.status, 200);
  assert.equal(again.body.resumed, true);
  assert.equal(again.body.attempt.id, a.id);
  assert.equal(again.body.attempt.endsAt, a.endsAt);

  // Mirror the console's state.
  const state = {
    responses: { [q1.id]: q1.answer, [q2.id]: wrong(q2.answer), [q3.id]: q3.answer },
    statuses: { [q1.id]: 'answered', [q2.id]: 'answered-marked', [q3.id]: 'marked-for-review' },
    timeSpent: { [q1.id]: 40, [q2.id]: 70 },
    current: 2,
    log: [{ q: q1.id, from: null, to: wrong(q1.answer), t: 10 }, { q: q1.id, from: wrong(q1.answer), to: q1.answer, t: 30 }],
  };
  const put = await call('PUT', `/api/gate/attempts/${a.id}/state`, alice, state);
  assert.equal(put.status, 200);
  assert.equal(put.body.endsAt, a.endsAt);
  assert.equal((await call('PUT', `/api/gate/attempts/${a.id}/state`, alice, { responses: { nope: 'A' } })).status, 400);

  // A second device reads the attempt and gets the same state back.
  const read = await call('GET', `/api/gate/attempts/${a.id}`, alice);
  assert.equal(read.status, 200);
  assert.deepEqual(read.body.attempt.state.responses, state.responses);
  assert.equal(read.body.attempt.state.current, 2);
  assert.ok(read.body.attempt.stateAt);
  assert.equal(read.body.attempt.result, undefined);

  // Somebody else cannot see, mirror or submit it.
  assert.equal((await call('GET', `/api/gate/attempts/${a.id}`, bob)).status, 404);
  assert.equal((await call('PUT', `/api/gate/attempts/${a.id}/state`, bob, state)).status, 404);
  assert.equal((await call('POST', `/api/gate/attempts/${a.id}/submit`, bob, {}, { 'Idempotency-Key': 'bobkey-0001' })).status, 404);
  assert.equal((await call('GET', '/api/gate/attempts/pa_nothex', alice)).status, 404);

  // Listed as open.
  const mine = await call('GET', '/api/gate/me/papers', alice);
  assert.deepEqual(mine.body.open.map((o) => o.attemptId), [a.id]);
  assert.equal(mine.body.open[0].overdue, false);

  // Submit (graded from the mirror: q3 is only marked, so it is not graded).
  assert.equal((await call('POST', `/api/gate/attempts/${a.id}/submit`, alice, {}, { 'Idempotency-Key': 'bad key' })).status, 400);
  const sub = await call('POST', `/api/gate/attempts/${a.id}/submit`, alice, {}, { 'Idempotency-Key': 'alice-key-0001' });
  assert.equal(sub.status, 200, JSON.stringify(sub.body));
  assert.equal(sub.body.repeated, false);
  const res = sub.body.attempt.result;
  assert.equal(res.correctCount, 1);
  assert.equal(res.incorrectCount, 1);
  assert.equal(res.late, false);
  assert.deepEqual(res.changes.wrongToRight, [q1.id]);
  assert.equal(res.members, 1);
  assert.equal(res.rank, null, 'no rank under 30 members');
  assert.deepEqual(res.membersMedianSeconds, {}, 'no members\' times under 30 members');
  const expected = evaluatePaper(paperQs, { [q1.id]: q1.answer, [q2.id]: wrong(q2.answer) }).summary.totalScore;
  assert.equal(res.totalScore, expected);

  // The same key returns the first result; another key is refused.
  const rep = await call('POST', `/api/gate/attempts/${a.id}/submit`, alice, { key: 'alice-key-0001' });
  assert.equal(rep.status, 200);
  assert.equal(rep.body.repeated, true);
  assert.equal(rep.body.attempt.submittedAt, sub.body.attempt.submittedAt);
  assert.equal(rep.body.attempt.result.totalScore, res.totalScore);
  assert.equal((await call('POST', `/api/gate/attempts/${a.id}/submit`, alice, {}, { 'Idempotency-Key': 'alice-key-0002' })).status, 409);
  assert.equal((await call('PUT', `/api/gate/attempts/${a.id}/state`, alice, state)).status, 409);

  // Best and last.
  const after = await call('GET', '/api/gate/me/papers', alice);
  assert.deepEqual(after.body.open, []);
  const p = after.body.papers.find((x) => x.paperId === paperId);
  assert.equal(p.attempts, 1);
  assert.equal(p.best.attemptId, a.id);
  assert.equal(p.last.score, res.totalScore);
});

test('a late submit is graded from the mirror, not from the request', async () => {
  const start = await call('POST', `/api/gate/papers/${paperId}/attempts`, bob);
  assert.equal(start.status, 201);
  const id = start.body.attempt.id;
  const mirrored = { responses: { [q1.id]: wrong(q1.answer) }, statuses: { [q1.id]: 'answered' } };
  assert.equal((await call('PUT', `/api/gate/attempts/${id}/state`, bob, mirrored)).status, 200);

  expire(id);
  // The mirror is closed once time is up.
  assert.equal((await call('PUT', `/api/gate/attempts/${id}/state`, bob, mirrored)).status, 409);
  const listed = await call('GET', '/api/gate/me/papers', bob);
  assert.equal(listed.body.open.find((o) => o.attemptId === id).overdue, true);
  // Starting the paper again does not resume an attempt whose time is up.
  const fresh = await call('POST', `/api/gate/papers/${paperId}/attempts`, bob);
  assert.equal(fresh.status, 201);
  assert.notEqual(fresh.body.attempt.id, id);

  // The late request claims every answer right; the mirror says one wrong.
  const sub = await call('POST', `/api/gate/attempts/${id}/submit`, bob, {
    responses: { [q1.id]: q1.answer, [q2.id]: q2.answer },
    statuses: { [q1.id]: 'answered', [q2.id]: 'answered' },
  }, { 'Idempotency-Key': 'bob-late-0001' });
  assert.equal(sub.status, 200, JSON.stringify(sub.body));
  const r = sub.body.attempt.result;
  assert.equal(r.late, true);
  assert.equal(r.correctCount, 0);
  assert.equal(r.incorrectCount, 1);
});

test('custom tests keep a mirror that GET /tests/:id returns until submit', async () => {
  const created = await call('POST', '/api/gate/tests', alice, { papers: [paperId], count: 5, durationMin: 10 });
  assert.equal(created.status, 200, JSON.stringify(created.body));
  const id = created.body.test.id;
  const [t1] = created.body.test.questionIds;
  const outside = bank.questions.find((q) => !created.body.test.questionIds.includes(q.id));
  const state = { responses: { [t1]: 'A' }, statuses: { [t1]: 'answered' }, current: 1 };
  assert.equal((await call('PUT', `/api/gate/tests/${id}/state`, alice, state)).status, 200);
  assert.equal((await call('PUT', `/api/gate/tests/${id}/state`, alice, { responses: { [outside.id]: 'A' } })).status, 400);
  assert.equal((await call('PUT', `/api/gate/tests/${id}/state`, bob, state)).status, 404);
  const got = await call('GET', `/api/gate/tests/${id}`, alice);
  assert.deepEqual(got.body.test.state.responses, { [t1]: 'A' });
  assert.ok(got.body.test.stateAt);
  const list = await call('GET', '/api/gate/me/tests', alice);
  assert.equal(list.body.tests.find((t) => t.id === id).state, undefined, 'the list leaves states out');

  const sub = await call('POST', `/api/gate/tests/${id}/submit`, alice, { responses: { [t1]: 'A' } });
  assert.equal(sub.status, 200);
  const done = await call('GET', `/api/gate/tests/${id}`, alice);
  assert.equal(done.body.test.state, undefined);
  assert.equal((await call('PUT', `/api/gate/tests/${id}/state`, alice, state)).status, 409);
});
