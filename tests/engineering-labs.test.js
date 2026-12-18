'use strict';
/*
  Labs judged on the server and "Go deeper" answers (docs/engineering/
  RISKS.md R46, CONTRACTS.md C7; phase P46).

  The judge (src/engineering/judge.js) is tested directly with an in-memory
  store, then the routes (src/routes/engineering.js) on a real server with
  the fixture lab (tests/fixtures/engineering/content/02-http/lab and the
  hidden tests in tests/fixtures/engineering-labs/02-http.js):
  - the learner's code runs in jsrun: wrong answers, errors and endless loops
    fail their hidden tests, a correct answer scores 1;
  - a queued result arrives, one submission per learner at a time;
  - nothing that leaves the server holds the seed, a variant's inputs or an
    expected answer, and the hidden tests are never served;
  - Go deeper answers are checked (choice, value, a run in the Sandbox) and
    recorded.
*/
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const CONTENT = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'content');
const LABS = path.join(ROOT, 'tests', 'fixtures', 'engineering-labs');
const { createJudge, rngOf } = require('../src/engineering/judge');
const hidden = require(path.join(LABS, '02-http.js'));

const CORRECT = `export function isFresh(h, age) {
  const cc = String(h['cache-control'] || '')
  if (/(^|,)\\s*no-store/.test(cc)) return false
  const m = /max-age=(\\d+)/.exec(cc)
  return m ? Number(m[1]) > age : false
}
`;
const OFF_BY_ONE = "export function isFresh(h, age) { const m = /max-age=(\\d+)/.exec(h['cache-control']); return Number(m[1]) >= age }\n";
const LOOP = 'export function isFresh() { while (true) {} }\n';
const THROWS = "export function isFresh() { throw new TypeError('nope') }\n";

function memoryStore() {
  const rows = [];
  return {
    rows,
    async insert(r) {
      rows.push({ ...r });
      return rows.length;
    },
    async update(id, f) {
      Object.assign(rows[id - 1], f);
    },
    async latest(u, m) {
      const r = [...rows].reverse().find((x) => x.user === u && x.module === m);
      return r ? { state: r.state, score: r.score, report: r.report } : null;
    },
  };
}
const judgeWith = (store = memoryStore()) => ({ store, judge: createJudge({ contentDir: CONTENT, labsDir: LABS, store, log: () => {} }) });
const submitAndWait = async (judge, user, src) => {
  const s = await judge.submit(user, '02-http', { 'cache.js': src });
  assert.equal(s.status, 202, JSON.stringify(s.body));
  await judge.idle();
  return (await judge.result(user, '02-http')).body;
};

/** Every number a variant made from this seed holds (its hidden inputs). */
/**
 * What a reply could leak through: everything except the judge's own counts
 * (score, passed, total), which are numbers like 0 or 5 that a hidden
 * variant can share by chance and would match falsely.
 */
function exposed(body) {
  const strip = (v) => {
    if (Array.isArray(v)) return v.map(strip);
    if (!v || typeof v !== 'object') return v;
    const out = {};
    for (const [k, x] of Object.entries(v)) if (!['score', 'passed', 'total'].includes(k) || typeof x !== 'number') out[k] = strip(x);
    return out;
  };
  return JSON.stringify(strip(typeof body === 'string' ? JSON.parse(body) : body));
}

function variantNumbers(seed, count) {
  const out = new Set();
  for (let k = 0; k < count; k++) for (const v of Object.values(hidden.variant(rngOf((seed + k) >>> 0)))) out.add(v);
  return out;
}

test('the judge runs the learner code in jsrun: correct scores 1, wrong answers, errors and endless loops fail', async () => {
  const { judge } = judgeWith();
  const starter = await submitAndWait(judge, 'a', fs.readFileSync(path.join(CONTENT, '02-http', 'lab', 'starter', 'cache.js'), 'utf8'));
  assert.equal(starter.state, 'done');
  assert.equal(starter.score, 0);
  assert.deepEqual(starter.report.failures.map((f) => f.test), ['fresh-within-max-age']);

  const good = await submitAndWait(judge, 'b', CORRECT);
  assert.deepEqual(good, { state: 'done', score: 1, report: { passed: 5, total: 5, failures: [] } });

  // >= instead of >: exactly at max-age a response is already stale (RFC 9111 §4.2)
  const off = await submitAndWait(judge, 'c', OFF_BY_ONE);
  assert.equal(off.score, 0);
  assert.deepEqual(off.report.failures.map((f) => f.test).sort(), ['no-store', 'stale-at-max-age']);
  assert.deepEqual(off.report.failures[0].values, { got: 'true' }, 'only what the learner code returned');

  const loop = await submitAndWait(judge, 'd', LOOP);
  assert.ok(loop.report.failures.every((f) => f.message === 'eng.ui.lab.fail.limit'), JSON.stringify(loop));

  const err = await submitAndWait(judge, 'e', THROWS);
  assert.ok(err.report.failures.every((f) => f.message === 'eng.ui.lab.fail.error' && f.values.error === 'TypeError'), JSON.stringify(err));
});

test('one submission per learner at a time; a queued result arrives; bad submissions are refused', async () => {
  const { judge, store } = judgeWith();
  assert.equal((await judge.result('q', '02-http')).body.state, 'none');
  const first = await judge.submit('q', '02-http', { 'cache.js': CORRECT });
  assert.equal(first.status, 202);
  assert.equal((await judge.submit('q', '02-http', { 'cache.js': CORRECT })).status, 409, 'busy while queued or running');
  // another learner waits behind it in the one queue
  assert.equal((await judge.submit('r', '02-http', { 'cache.js': OFF_BY_ONE })).status, 202);
  assert.ok(['queued', 'running'].includes((await judge.result('r', '02-http')).body.state));
  await judge.idle();
  assert.equal((await judge.result('q', '02-http')).body.score, 1);
  assert.equal((await judge.result('r', '02-http')).body.score, 0);
  assert.equal((await judge.submit('q', '02-http', { 'cache.js': CORRECT })).status, 202, 'free again once judged');
  await judge.idle();

  assert.equal((await judge.submit('q', '99-none', { 'cache.js': '' })).status, 400, 'unknown module');
  assert.equal((await judge.submit('q', '../02-http', { 'cache.js': '' })).status, 400, 'no paths');
  assert.equal((await judge.submit('q', '02-http', { 'other.js': '' })).status, 400, 'only the starter files');
  assert.equal((await judge.submit('q', '02-http', { 'cache.js': 1 })).status, 400, 'text only');
  assert.equal((await judge.submit('q', '02-http', { 'cache.js': 'x'.repeat(20001) })).status, 400, 'over the byte limit');
  // a fresh secret seed per submission
  assert.equal(new Set(store.rows.map((r) => r.seed)).size, store.rows.length);
});

test('nothing the judge reports holds the seed or a hidden variant', async () => {
  const { judge, store } = judgeWith();
  for (const [u, src] of [['s1', OFF_BY_ONE], ['s2', "export function isFresh(h, age) { return age }\n"]]) {
    const body = await submitAndWait(judge, u, src);
    const row = store.rows.find((r) => r.user === u);
    assert.ok(!JSON.stringify(body).includes(String(row.seed)), 'no seed');
    const text = exposed(body);
    for (const n of variantNumbers(row.seed, 5)) assert.ok(!new RegExp(`\\b${n}\\b`).test(text), `variant value ${n} leaked: ${text}`);
  }
});

// ---------------------------------------------------------------- the routes, on a real server

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-eng-labs-'));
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
  return { status: r.status, body: json, text };
};
function sql(stmt, ...args) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try {
    return db.prepare(stmt).all(...args);
  } finally {
    db.close();
  }
}
const stamp = Date.now().toString(36).slice(-6);
let member;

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
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: `lab${stamp}`, email: `lab${stamp}@t.io`, password: 'secret123' }) });
  assert.equal(r.status, 200);
  member = (r.headers.get('set-cookie') || '').split(';')[0];
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('routes: signed-in only; submit, then the queued result arrives with no seed or variant in it', async () => {
  assert.equal((await call('POST', '/api/engineering/labs/02-http/submit', null, { files: { 'cache.js': CORRECT } })).status, 401);
  assert.equal((await call('GET', '/api/engineering/labs/02-http/result')).status, 401);
  assert.equal((await call('GET', '/api/engineering/labs/02-http/result', member)).body.state, 'none');

  // Both at once: the judge marks the learner busy before it waits on anything,
  // so one is queued and the other refused. (Sent one after the other, a fast
  // judge could finish the first before the second arrived.)
  const both = await Promise.all([1, 2].map(() => call('POST', '/api/engineering/labs/02-http/submit', member, { files: { 'cache.js': OFF_BY_ONE } })));
  assert.deepEqual(both.map((r) => r.status).sort(), [202, 409], both.map((r) => r.text).join(' | '));
  const sub = both.find((r) => r.status === 202);
  assert.deepEqual(sub.body, { state: 'queued' });

  let res;
  for (let i = 0; i < 100; i++) {
    res = await call('GET', '/api/engineering/labs/02-http/result', member);
    if (res.body.state === 'done' || res.body.state === 'error') break;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.equal(res.body.state, 'done', res.text + serverLog);
  assert.equal(res.body.score, 0);
  const [row] = sql('SELECT seed, version, state, score FROM eng_labs WHERE user_id = ?', `lab${stamp}`);
  assert.equal(row.state, 'done');
  assert.equal(row.version, 1);
  for (const text of [sub.text, res.text]) {
    assert.ok(!text.includes('seed') && !text.includes(String(row.seed)), 'no seed leaves the server');
    for (const n of variantNumbers(row.seed, 5)) assert.ok(!new RegExp(`\\b${n}\\b`).test(exposed(text)), `variant value ${n} leaked`);
  }

  assert.equal((await call('POST', '/api/engineering/labs/99-none/submit', member, { files: {} })).status, 400);
  assert.equal((await call('GET', '/api/engineering/labs/99-none/result', member)).status, 400);
});

test('routes: the hidden tests and the judge are never served', async () => {
  for (const p of ['/src/engineering/judge.js', '/tests/fixtures/engineering-labs/02-http.js', '/src/engineering/labs/02-http.js']) {
    const r = await fetch(`${base}${p}`);
    const text = await r.text();
    assert.ok(!text.includes('variant(rng)') && !text.includes('createJudge'), `${p} served code`);
  }
});

test('routes: Go deeper answers are checked (choice, value, a Sandbox run) and recorded, never as proof', async () => {
  const lesson = JSON.parse(fs.readFileSync(path.join(CONTENT, '02-http', '01-refresh-warning', 'lesson.json'), 'utf8'));
  const p3 = lesson.deeper.problems.find((p) => p.id === 'p3');
  const cases = [
    ['p1', 'a', true],
    ['p1', 'b', false],
    ['p2', '3', true],
    ['p2', 4, false],
    ['p3', p3.examples.pass[0], true],
    ['p3', p3.examples.fail[0], false],
    ['p4', 'Because the key alone cannot tell a retry from a mistake.', null],
  ];
  for (const [problem, answer, want] of cases) {
    const r = await call('POST', '/api/engineering/lessons/02-01/deeper', member, { problem, answer });
    assert.equal(r.status, 200, r.text);
    assert.deepEqual(r.body, { correct: want }, `${problem} ${JSON.stringify(answer).slice(0, 40)}`);
  }
  const rows = sql('SELECT problem, correct FROM eng_deeper WHERE user_id = ? ORDER BY id', `lab${stamp}`);
  assert.deepEqual(rows.map((r) => [r.problem, r.correct]), cases.map(([p, , w]) => [p, w === null ? null : w ? 1 : 0]));

  assert.equal((await call('POST', '/api/engineering/lessons/02-01/deeper', null, { problem: 'p1', answer: 'a' })).status, 401);
  assert.equal((await call('POST', '/api/engineering/lessons/02-01/deeper', member, { problem: 'p9', answer: 'a' })).status, 400);
  assert.equal((await call('POST', '/api/engineering/lessons/99-99/deeper', member, { problem: 'p1', answer: 'a' })).status, 400);
  assert.equal((await call('POST', '/api/engineering/lessons/02-01/deeper', member, { problem: 'p3', answer: 'x'.repeat(25000) })).status, 400);
});
