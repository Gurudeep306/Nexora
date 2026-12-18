// Submissions (docs/redesign/04-practice-gate.md §2.4, src/routes/submissions.js):
// filters and paging on the server, the summary line, another member's code
// hidden until you have solved the problem, private notes, CSV formulas defused.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildFilter, testFacts, csvCell } = require('../src/routes/submissions');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-subs-'));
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
const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => ({})), headers: r.headers };
};
const cookieOf = (r) => (r.headers.get('set-cookie') || '').split(';')[0];
function sql(stmt, ...args) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try { return db.prepare(stmt).all(...args); } finally { db.close(); }
}

const stamp = Date.now().toString(36).slice(-6);
const AMY = `bamy${stamp}`;
const RAJ = `braj${stamp}`;
const jar = {};
const ids = {};
const iso = (min) => new Date(Date.now() - min * 60_000).toISOString();
const pass = (n, failAt) => JSON.stringify(Array.from({ length: n }, (_, i) => ({ passed: failAt ? i + 1 < failAt : true, timeMs: 5, input: `in${i}`, expected: `e${i}`, actual: `a${i}`, hidden: i === n - 1 })));

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', PUBLIC_URL: 'https://example.test' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  for (const u of [AMY, RAJ]) {
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: 'quiet meadow 9753' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    jar[u] = cookieOf(r);
  }
  sql("INSERT INTO problems(platform, problem_id, title, url, rating) VALUES('Codeforces','sub1A','Theatre Square','https://codeforces.com/problemset/problem/1/A',1000)");
  sql("INSERT INTO problems(platform, problem_id, title, url, rating) VALUES('AtCoder','subABC1','Two Sum plus','https://atcoder.jp/x',800)");
  ids.p1 = sql("SELECT id FROM problems WHERE problem_id='sub1A'")[0].id;
  ids.p2 = sql("SELECT id FROM problems WHERE problem_id='subABC1'")[0].id;
  const add = (u, p, lang, verdict, ms, min, tests) => {
    sql('INSERT INTO submissions(username, problem_rowid, code, language, verdict, exec_time_ms, submitted_at, test_results) VALUES(?,?,?,?,?,?,?,?)', u, p, `// ${u} ${verdict}`, lang, verdict, ms, iso(min), tests);
    return sql('SELECT MAX(id) AS id FROM submissions')[0].id;
  };
  ids.a1 = add(AMY, ids.p1, 'cpp', 'WA', 30, 60, pass(10, 7));
  ids.a2 = add(AMY, ids.p1, 'cpp', 'AC', 46, 50, pass(10));
  ids.a3 = add(AMY, ids.p1, 'python', 'AC', 80, 40, pass(10));
  ids.a4 = add(AMY, ids.p2, 'python', 'TLE', 2000, 30, pass(5, 3));
  ids.r1 = add(RAJ, ids.p2, 'cpp', 'AC', 12, 20, pass(5));
  ids.r2 = add(RAJ, ids.p1, 'java', 'AC', 12, 10, pass(5));
  // Amy has solved problem 1, not problem 2.
  sql("INSERT INTO progress(username, problem_rowid, status, attempts) VALUES(?,?,'solved',3)", AMY, ids.p1);
});

test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('the list is yours only, newest first, with the summary line', async () => {
  const r = await call('GET', '/api/submissions', jar[AMY]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.deepEqual(r.body.items.map((x) => x.id), [ids.a4, ids.a3, ids.a2, ids.a1]);
  assert.equal(r.body.total, 4);
  assert.equal(r.body.summary.acceptedShare, 0.5);
  assert.ok(['cpp', 'python'].includes(r.body.summary.topLanguage));
  // At a glance: verdict counts of the runs shown (they add up) and 14 days, oldest first, ending today.
  assert.equal(r.body.summary.verdicts.reduce((n, v) => n + v.count, 0), 4);
  assert.equal(r.body.summary.verdicts.find((v) => v.verdict === 'AC').count, 2);
  assert.equal(r.body.summary.last14.length, 14);
  assert.equal(r.body.summary.last14[13].day, new Date().toISOString().slice(0, 10));
  const wa = r.body.items.find((x) => x.id === ids.a1);
  assert.deepEqual([wa.verdict, wa.failedTest, wa.passed, wa.total, wa.title], ['WA', 7, 6, 10, 'Theatre Square']);
  assert.equal((await call('GET', '/api/submissions')).status, 401);
});

test('filters and paging run on the server', async () => {
  const f = async (qs) => (await call('GET', `/api/submissions?${qs}`, jar[AMY])).body;
  assert.deepEqual((await f('verdict=AC')).items.map((x) => x.id), [ids.a3, ids.a2]);
  assert.deepEqual((await f('verdict=WA,TLE')).items.map((x) => x.id), [ids.a4, ids.a1]);
  assert.equal((await f('lang=python')).total, 2);
  assert.deepEqual((await f('source=atcoder')).items.map((x) => x.id), [ids.a4]);
  assert.equal((await f('q=theatre')).total, 3);
  assert.equal((await f('q=100%25')).total, 0);
  const page = await f('limit=2&offset=2');
  assert.deepEqual(page.items.map((x) => x.id), [ids.a2, ids.a1]);
  assert.equal(page.total, 4);
  const today = new Date().toISOString().slice(0, 10);
  assert.equal((await f(`from=${today}&to=${today}`)).total >= 0, true);
  assert.equal((await f('from=2001-01-01&to=2001-12-31')).total, 0);
  assert.equal((await f("verdict=AC'--")).total, 4, 'a bad verdict is ignored, not injected');
});

test('one run: yours in full, with attempts, previous, fastest and hidden tests kept hidden', async () => {
  const r = await call('GET', `/api/submissions/${ids.a2}`, jar[AMY]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const s = r.body.submission;
  assert.equal(s.mine, true);
  assert.match(s.code, /AC/);
  assert.deepEqual(s.attempts.map((a) => a.id), [ids.a1, ids.a2, ids.a3]);
  assert.equal(s.previousId, ids.a1);
  assert.equal(s.fastestOf, 2);
  const hidden = s.tests.at(-1);
  assert.deepEqual([hidden.hidden, hidden.input, hidden.expected], [true, '', '']);
  assert.equal(s.tests[0].input, 'in0');
});

test("another member's code only once you have solved that problem", async () => {
  const solved = await call('GET', `/api/submissions/${ids.r2}`, jar[AMY]);
  assert.equal(solved.body.submission.codeHidden, false);
  assert.match(solved.body.submission.code, new RegExp(RAJ));
  assert.deepEqual(solved.body.submission.attempts, [], 'nobody sees another member\'s attempt list');
  const unsolved = await call('GET', `/api/submissions/${ids.r1}`, jar[AMY]);
  assert.equal(unsolved.status, 200);
  assert.equal(unsolved.body.submission.codeHidden, true);
  assert.equal(unsolved.body.submission.code, null);
  assert.deepEqual(unsolved.body.submission.tests, []);
  assert.equal((await call('GET', '/api/submissions/999999', jar[AMY])).status, 404);
});

test('notes are private and only on your own runs', async () => {
  const put = await call('PUT', `/api/submissions/${ids.a1}/note`, jar[AMY], { note: 'Off by one on the last row' });
  assert.equal(put.status, 200, JSON.stringify(put.body));
  assert.equal((await call('GET', `/api/submissions/${ids.a1}`, jar[AMY])).body.submission.note, 'Off by one on the last row');
  assert.equal((await call('PUT', `/api/submissions/${ids.a1}/note`, jar[RAJ], { note: 'mine now' })).status, 404);
  assert.equal((await call('PUT', `/api/submissions/${ids.a1}/note`, jar[AMY], { note: 'x'.repeat(4001) })).status, 400);
  await call('PUT', `/api/submissions/${ids.a1}/note`, jar[AMY], { note: '  ' });
  assert.equal((await call('GET', `/api/submissions/${ids.a1}`, jar[AMY])).body.submission.note, '');
});

test('CSV export: your runs, filtered, formulas defused', async () => {
  const r = await fetch(`${base}/api/submissions/export.csv?verdict=AC`, { headers: { Cookie: jar[AMY] } });
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /text\/csv/);
  const lines = (await r.text()).trim().split('\n');
  assert.equal(lines.length, 3);
  assert.match(lines[0], /^id,submitted_at,problem/);
  assert.equal(csvCell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
  assert.equal(csvCell('-1+2'), `"'-1+2"`);
  assert.equal(csvCell('plain'), '"plain"');
});

test('pure helpers: the filter keeps only safe values; test facts', () => {
  const f = buildFilter('u', { verdict: 'AC,bad;drop,WA', lang: 'cpp,c++,x y', from: '2026-01-01', to: 'nope' });
  assert.equal(f.args[0], 'u');
  assert.deepEqual(f.args.slice(1, 3), ['AC', 'WA']);
  assert.ok(f.args.includes('cpp') && f.args.includes('c++') && !f.args.includes('x y'));
  assert.ok(f.where.includes('s.submitted_at >= ?') && !f.where.includes('<='));
  assert.deepEqual(testFacts('[{"passed":true},{"passed":false}]'), { passed: 1, total: 2, failedTest: 2 });
  assert.deepEqual(testFacts('oops'), { passed: null, total: null, failedTest: null });
});
