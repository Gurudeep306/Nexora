'use strict';
/*
  The daily incident (phase P33; docs/engineering/VALUE.md V2, CONTRACTS.md
  C6 and C7):
  - the day is the date in India: it changes at 18:30 UTC;
  - the day alone picks the case and its seed, and over the days every case
    comes up;
  - every case: 1,000 days give correct, solvable variants, and the answer
    is what the shop's server does in the Sandbox;
  - on a real server: anyone reads today's case; answering needs an account,
    today's case only, once a day; a right answer adds 10 XP to the site's XP
    and keeps a streak; my data export holds it, and deleting my data takes
    the XP back.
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
const CONTENT = path.join(ROOT, 'content', 'engineering');
const DAILY = path.join(CONTENT, 'daily');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const caseIds = () => fs.readdirSync(DAILY).filter((d) => fs.existsSync(path.join(DAILY, d, 'case.json'))).sort();

/** What a case needs to be drawn: its file, blocks, variants.ts and the lesson's files. */
async function caseKit(id) {
  const V = await imp('client/src/engineering/variants/variants.ts');
  const D = await imp('client/src/engineering/variants/daily.ts');
  const { parseBlocks } = await imp('client/src/engineering/lesson/blocks.ts');
  const { Sandbox } = await imp('client/src/engineering/engines/sandbox/engine.ts');
  const serverSource = fs.readFileSync(path.join(ROOT, 'client/src/engineering/engines/sandbox/server.js'), 'utf8');
  const c = JSON.parse(fs.readFileSync(path.join(DAILY, id, 'case.json'), 'utf8'));
  const blocks = parseBlocks(fs.readFileSync(path.join(DAILY, id, 'en.md'), 'utf8')).blocks;
  const mod = await import(pathToFileURL(path.join(DAILY, id, 'variants.ts')).href);
  const lessonDir = fs
    .readdirSync(path.join(CONTENT, c.module))
    .map((l) => path.join(CONTENT, c.module, l))
    .find((d) => fs.existsSync(path.join(d, 'lesson.json')) && JSON.parse(fs.readFileSync(path.join(d, 'lesson.json'), 'utf8')).id === c.lesson);
  const lesson = JSON.parse(fs.readFileSync(path.join(lessonDir, 'lesson.json'), 'utf8'));
  const files = {};
  for (const f of [...lesson.code, ...(lesson.support ?? [])]) files[f] = fs.readFileSync(path.join(lessonDir, f), 'utf8');
  const engines = { sandbox: (o) => Sandbox.app(o, { serverSource }) };
  const make = (day) =>
    V.makeVariant({ params: c.params, questions: [D.dailyQuestion(c)], module: { values: mod.values, answer: mod.answer }, blocks: D.caseBlocks(c, blocks), engines, files, seed: D.dailySeed(day) });
  return { V, D, c, blocks, make };
}

test('the day is the date in India: it changes at midnight India time, 18:30 UTC', async () => {
  const { indiaDay } = await imp('client/src/engineering/variants/daily.ts');
  assert.equal(indiaDay(Date.parse('2026-12-17T18:29:59Z')), '2026-12-17');
  assert.equal(indiaDay(Date.parse('2026-12-17T18:30:00Z')), '2026-12-18');
  assert.equal(indiaDay(Date.parse('2026-12-31T20:00:00Z')), '2027-01-01');
  assert.equal(indiaDay(Date.parse('2026-06-15T00:00:00Z')), '2026-06-15', 'no daylight saving: the same offset in June');
});

test('the day alone picks the case; over the days every case comes up', async () => {
  const { dailyCaseOf } = await imp('client/src/engineering/variants/daily.ts');
  const ids = caseIds();
  assert.ok(ids.length >= 4, 'at least four cases to start');
  const seen = new Set();
  for (let i = 0; i < 120; i++) {
    const day = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
    const id = dailyCaseOf(day, ids);
    assert.equal(dailyCaseOf(day, [...ids].reverse()), id, 'the order of the list does not matter');
    seen.add(id);
  }
  assert.deepEqual([...seen].sort(), ids);
  assert.equal(dailyCaseOf('2027-01-01', []), null);
});

test('every case: 1,000 days give correct, solvable variants; the answer is what the shop does', async () => {
  // what lesson 02-01's servers do, which each case's variants.ts finds by running them
  const expected = { 'missing-key': 'b', 'refresh-after-prg': 'a', 'retry-with-key': 'a', 'retry-without-key': 'b' };
  for (const id of caseIds()) {
    const { V, c, blocks, make } = await caseKit(id);
    const values = new Set();
    for (let i = 0; i < 1000; i++) {
      const day = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
      const v = await make(day);
      assert.ok(c.options.includes(v.answers.answer), `${id} ${day}`);
      if (expected[id]) assert.equal(v.answers.answer, expected[id], `${id} ${day}: the shop's own answer`);
      const texts = c.options.map((o) => V.fill(blocks[o], v.values));
      assert.equal(new Set(texts).size, texts.length, `${id} ${day}: the options read differently`);
      for (const k of ['title', 'case', ...c.options, ...c.options.map((o) => `${o}.why`), 'explain']) assert.doesNotMatch(V.fill(blocks[k], v.values), /\{[a-zA-Z][a-zA-Z0-9]*\}/, `${id} ${k}`);
      values.add(JSON.stringify(v.values));
      if (i < 10) assert.deepEqual(await make(day), v, 'the same day gives the same case');
    }
    assert.ok(values.size > 1, `${id}: the days give different numbers`);
  }
});

// ---------------------------------------------------------------- on a real server

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-eng-daily-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';
const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, body: json };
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
async function register(username) {
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, email: `${username}@t.io`, password: 'secret123' }) });
  assert.equal(r.status, 200);
  return (r.headers.get('set-cookie') || '').split(';')[0];
}

/** Started when the server tests begin: an idle kept-alive connection from an early start would be closed by the time they run. */
let starting = null;
const startServer = () => (starting ??= (async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', ENG_CONTENT_DIR: CONTENT },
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
})());
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test("server: anyone reads today's case; answering is once a day, today only, and a right answer is 10 XP and a streak", async () => {
  await startServer();
  const { indiaDay } = await imp('client/src/engineering/variants/daily.ts');
  const open = await call('GET', '/api/engineering/daily');
  assert.equal(open.status, 200, serverLog.slice(-2000));
  const d = open.body;
  assert.equal(d.day, indiaDay(Date.now()));
  assert.ok(caseIds().includes(d.case));
  assert.equal(d.lesson, '02-01');
  assert.equal(d.answered, undefined, 'a visitor has no answer');
  assert.equal(d.streak, undefined);
  const { make, c } = await caseKit(d.case);
  const v = await make(d.day);
  assert.deepEqual(d.values, v.values, 'the server draws what everyone else would');

  assert.equal((await call('POST', '/api/engineering/daily', null, { day: d.day, option: 'a' })).status, 401, 'answering needs an account');
  const me = await register(`day${stamp}`);
  assert.equal((await call('POST', '/api/engineering/daily', me, { day: '2020-01-01', option: 'a' })).status, 400, "today's case only");
  assert.equal((await call('POST', '/api/engineering/daily', me, { day: d.day, option: 'z' })).status, 400, 'one of its options');
  const right = await call('POST', '/api/engineering/daily', me, { day: d.day, option: v.answers.answer });
  assert.equal(right.status, 200);
  assert.equal(right.body.correct, true);
  assert.equal(right.body.answer, v.answers.answer);
  assert.deepEqual(right.body.streak, { current: 1, best: 1, todayDone: true });
  assert.equal(sql('SELECT xp FROM user_stats WHERE username = ?', `day${stamp}`)[0]?.xp, 10, 'a right answer adds 10 XP to the site');
  assert.equal((await call('POST', '/api/engineering/daily', me, { day: d.day, option: v.answers.answer })).status, 409, 'once a day');
  const again = (await call('GET', '/api/engineering/daily', me)).body;
  assert.deepEqual(again.answered, { option: v.answers.answer, correct: true, answer: v.answers.answer });
  assert.equal(again.streak.current, 1);

  // a wrong answer is kept, adds no XP, and still counts for the streak
  const other = await register(`daw${stamp}`);
  const wrong = c.options.find((o) => o !== v.answers.answer);
  const w = await call('POST', '/api/engineering/daily', other, { day: d.day, option: wrong });
  assert.equal(w.body.correct, false);
  assert.equal(w.body.answer, v.answers.answer, 'the right answer is shown after');
  assert.equal(sql('SELECT xp FROM user_stats WHERE username = ?', `daw${stamp}`)[0]?.xp ?? 0, 0);

  // a streak over days (rows from earlier days)
  sql("INSERT INTO eng_daily (user_id, day, case_id, version, option, correct, at) VALUES (?, ?, 'missing-key', 1, 'b', 0, 0)", `day${stamp}`, new Date(Date.parse(`${d.day}T00:00:00Z`) - 86400000).toISOString().slice(0, 10));
  assert.equal((await call('GET', '/api/engineering/daily', me)).body.streak.current, 2);

  // my data: the export holds it; deleting my data takes the XP back
  const exp = (await call('GET', '/api/engineering/me/export', me)).body;
  assert.ok(JSON.stringify(exp).includes(d.case));
  assert.equal((await call('DELETE', '/api/engineering/me', me)).status, 200);
  assert.equal(sql('SELECT COUNT(*) AS n FROM eng_daily WHERE user_id = ?', `day${stamp}`)[0].n, 0);
  assert.equal(sql('SELECT xp FROM user_stats WHERE username = ?', `day${stamp}`)[0]?.xp, 0);
});
