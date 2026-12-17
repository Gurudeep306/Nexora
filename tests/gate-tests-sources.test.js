// The test builder's sources (04 §3.4): "From: Mistakes / Weak topics / Not
// tried" keep only those questions (unlike `focus`, which only puts them
// first), and POST /api/gate/tests/preview counts what the filters leave.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadGateBank } = require('../src/routes/gate');
const { parseTestConfig } = require('../src/routes/gate-me');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-sources-'));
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

const bank = loadGateBank();
const answerable = (q) => q.type !== 'DESC' && q.answer !== null && q.answer !== undefined;
const mcqs = bank.questions.filter((q) => q.type === 'MCQ' && /^[A-D]$/.test(String(q.answer || '')) && q.subject && q.topic);
// Two topics in one subject with enough MCQs.
const subject = mcqs[0].subject;
const inSubject = mcqs.filter((q) => q.subject === subject);
const topicA = inSubject[0].topic;
const topicB = inSubject.find((q) => q.topic !== topicA).topic;
const qa = inSubject.filter((q) => q.topic === topicA).slice(0, 3);
const qb = inSubject.filter((q) => q.topic === topicB).slice(0, 3);
const wrong = (a) => (a === 'A' ? 'B' : 'A');
let alice;

test.before(async () => {
  const { freePort: fp } = { freePort };
  const port = await fp();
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
  const name = `ts${Date.now().toString(36)}`;
  const r = await fetch(`${base}/api/user/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: name, email: `${name}@t.io`, password: 'secret123' }),
  });
  alice = r.headers.get('set-cookie').split(';')[0];
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
});

test('parseTestConfig: source values; preview needs no count', () => {
  assert.equal(parseTestConfig({ source: 'mistakes', count: 10, durationMin: 20 }).config.source, 'mistakes');
  assert.equal(parseTestConfig({ source: 'all', count: 10, durationMin: 20 }).config.source, undefined);
  assert.match(parseTestConfig({ source: 'friends', count: 10, durationMin: 20 }).error, /source/);
  assert.match(parseTestConfig({ subjects: ['x'] }).error, /count/);
  assert.deepEqual(parseTestConfig({ subjects: ['x'] }, { preview: true }).config, { subjects: ['x'] });
});

test('sources keep only mistakes, weak topics or unseen questions', async () => {
  // Topic A: all wrong. Topic B: all right.
  for (const q of qa) await call('POST', '/api/gate/attempts', alice, { questionId: q.id, response: wrong(q.answer), timeMs: 1000, mode: 'practice' });
  for (const q of qb) await call('POST', '/api/gate/attempts', alice, { questionId: q.id, response: q.answer, timeMs: 1000, mode: 'practice' });

  const pool = bank.questions.filter((q) => q.subject === subject && answerable(q));
  const all = await call('POST', '/api/gate/tests/preview', alice, { subjects: [subject] });
  assert.equal(all.status, 200);
  assert.equal(all.body.matching, pool.length);
  assert.equal(all.body.oneMark + all.body.twoMark, pool.length);

  const m = await call('POST', '/api/gate/tests/preview', alice, { subjects: [subject], source: 'mistakes' });
  assert.equal(m.body.matching, qa.length);
  const unseen = await call('POST', '/api/gate/tests/preview', alice, { subjects: [subject], source: 'unseen' });
  assert.equal(unseen.body.matching, pool.length - qa.length - qb.length);
  const weak = await call('POST', '/api/gate/tests/preview', alice, { subjects: [subject], source: 'weak' });
  const weakCount = pool.filter((q) => q.topic === topicA || q.topic === topicB).length;
  // With only two topics answered, both are among the three lowest; the weak
  // source is every question of those topics.
  assert.equal(weak.body.matching, weakCount);

  // A test from mistakes holds only the mistakes (even when asked for more).
  const t = await call('POST', '/api/gate/tests', alice, { subjects: [subject], source: 'mistakes', count: 10, durationMin: 20 });
  assert.equal(t.status, 200);
  assert.deepEqual(t.body.test.questionIds.slice().sort(), qa.map((q) => q.id).sort());
  assert.equal(t.body.test.config.source, 'mistakes');
  // Focus (the older builder) still fills up with other questions.
  const f = await call('POST', '/api/gate/tests', alice, { subjects: [subject], focus: 'mistakes', count: 10, durationMin: 20 });
  assert.equal(f.body.test.questionIds.length, Math.min(10, pool.length));
  for (const q of qa) assert.ok(f.body.test.questionIds.includes(q.id));

  assert.equal((await call('POST', '/api/gate/tests/preview', null, { subjects: [subject] })).status, 401);
  assert.equal((await call('POST', '/api/gate/tests/preview', alice, { source: 'nope' })).status, 400);
});
