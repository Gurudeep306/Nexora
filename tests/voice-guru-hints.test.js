'use strict';
/*
  The "Stuck?" strip's server side (docs/redesign/05-social-live-ai.md §31):
  POST /api/voice/guru { mode: 'hint', target } with no text climbs one rung,
  carries the rung's name and lesson cites; the Leak Guard replaces a reply
  that gives the answer away (source 'guard'); nothing hints during a test;
  GET /api/voice/guru/ladder gives back today's rungs only.

  The model is a stand-in served here (an OpenAI-style endpoint on this
  machine), so no outside service is ever called.
*/
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const GATE_WITH_LESSONS = 'cse-1991-a-1-i'; // Digital Logic teaches it (src/gate/notes/_coverage.json)
const GATE_NAT = 'cse-2023-cs-22'; // key 110

test('the hint strip climbs, guards, rests in tests and remembers the day', async (t) => {
  // The stand-in model: says whatever `reply` holds.
  let reply = 'Look at what each transistor connects when its gate is high.';
  let calls = 0;
  const model = http.createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => {
      calls++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content: reply } }], usage: { prompt_tokens: 10, completion_tokens: 10, total_tokens: 20 } }));
    });
  });
  const modelPort = await freePort();
  await new Promise((r) => model.listen(modelPort, '127.0.0.1', r));

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-hints-'));
  const dbPath = path.join(tmp, 'test.db');
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  let log = '';
  const proc = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: dbPath, TURSO_DATABASE_URL: '', TURSO_AUTH_TOKEN: '', GROQ_API_KEY: 'test-key', GROQ_BASE_URL: `http://127.0.0.1:${modelPort}/v1`, GROQ_MODEL: 'stand-in', GROQ_FAST_MODEL: 'stand-in', DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  t.after(async () => {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
    model.close();
  });
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null || i > 160) throw new Error(`server not ready: ${log}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  const call = async (method, p, cookie, body) => {
    const r = await fetch(`${base}${p}`, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  const stamp = Date.now().toString(36);
  const signup = async (name) => {
    const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: name, password: 'secret123' }) });
    assert.equal(r.status, 200);
    return r.headers.get('set-cookie').split(';')[0];
  };
  const ana = await signup(`hana${stamp}`);
  const ben = await signup(`hben${stamp}`);
  const hint = (cookie, target, extra = {}) => call('POST', '/api/voice/guru', cookie, { mode: 'hint', target, ...extra });

  await t.test('targets must be real', async () => {
    assert.equal((await hint(ana, { kind: 'gate', id: 'cse-1800-x-1' })).status, 404);
    assert.equal((await hint(ana, { kind: 'nope', id: '1' })).status, 404);
    assert.equal((await call('GET', '/api/voice/guru/ladder?kind=gate&id=nope', ana)).status, 404);
    assert.equal((await call('GET', `/api/voice/guru/ladder?kind=gate&id=${GATE_WITH_LESSONS}`)).status, 401);
  });

  await t.test('with no text, each press climbs one rung, named, with cites to our lessons', async () => {
    const target = { kind: 'gate', id: GATE_WITH_LESSONS };
    const one = await hint(ana, target);
    assert.equal(one.status, 200);
    assert.equal(one.body.step, 1);
    assert.equal(one.body.title, 'Nudge');
    assert.equal(one.body.source, 'env');
    assert.equal(one.body.rungs, 1);
    assert.match(one.body.say, /transistor/);
    assert.ok(one.body.cites.length >= 1);
    for (const c of one.body.cites) assert.match(c.href, /^\/courses\/[a-z]+\/[a-z0-9-]+#n-[a-z0-9-]+$/);
    const two = await hint(ana, target);
    assert.equal(two.body.step, 2);
    assert.equal(two.body.title, 'Question');
    const three = await hint(ana, target, { text: '' });
    assert.equal(three.body.step, 3);
    assert.equal(three.body.rungs, 3);
    // The ladder comes back after a reload, lowest rung first.
    const ladder = await call('GET', `/api/voice/guru/ladder?kind=gate&id=${GATE_WITH_LESSONS}`, ana);
    assert.equal(ladder.status, 200);
    assert.deepEqual(ladder.body.rungs.map((r) => [r.step, r.title]), [[1, 'Nudge'], [2, 'Question'], [3, 'Idea']]);
    assert.equal(ladder.body.max, 6);
    assert.ok(ladder.body.rungs[0].cites.length >= 1);
    // Someone else's ladder is their own.
    assert.deepEqual((await call('GET', `/api/voice/guru/ladder?kind=gate&id=${GATE_WITH_LESSONS}`, ben)).body.rungs, []);
  });

  await t.test('while unsolved the ladder stops below the solution', async () => {
    const target = { kind: 'gate', id: GATE_WITH_LESSONS };
    for (let i = 0; i < 3; i++) await hint(ana, target);
    const r = await hint(ana, target, { text: 'just show me the solution' });
    assert.equal(r.body.step, 5);
    assert.equal(r.body.title, 'Pseudocode');
    const ladder = await call('GET', `/api/voice/guru/ladder?kind=gate&id=${GATE_WITH_LESSONS}`, ana);
    assert.deepEqual(ladder.body.rungs.map((x) => x.step), [1, 2, 3, 4, 5]);
  });

  await t.test('the Leak Guard replaces a reply that gives the answer away', async () => {
    reply = 'Easy. The answer is 110.';
    const before = calls;
    const r = await hint(ben, { kind: 'gate', id: GATE_NAT });
    assert.equal(r.status, 200);
    assert.equal(r.body.source, 'guard');
    assert.equal(r.body.step, 1);
    assert.doesNotMatch(r.body.say, /110/);
    assert.equal(calls - before, 2, 'one stricter retry, then the safe hint');
    assert.equal(r.body.rungs, 1, 'the safe hint is still a rung');
    reply = 'Look at what each transistor connects when its gate is high.';
  });

  await t.test('nothing hints during a test', async () => {
    const before = calls;
    const r = await hint(ben, { kind: 'gate', id: GATE_WITH_LESSONS }, { page: { examActive: true } });
    assert.equal(r.status, 200);
    assert.equal(r.body.source, 'rule');
    assert.equal(r.body.step, 0);
    assert.equal(r.body.title, null);
    assert.deepEqual(r.body.cites, []);
    const inConsole = await hint(ben, { kind: 'gate', id: GATE_WITH_LESSONS }, { page: { path: '/gate/cbt/cse-2023' } });
    assert.equal(inConsole.body.source, 'rule');
    assert.equal(calls, before, 'no model call');
    assert.deepEqual((await call('GET', `/api/voice/guru/ladder?kind=gate&id=${GATE_WITH_LESSONS}`, ben)).body.rungs, [], 'no rung kept');
  });

  await t.test("the ladder holds today's rungs only", async () => {
    // A rung from yesterday (India's day), written straight into the database.
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(dbPath);
    const yesterday = new Date(Date.now() + 330 * 60 * 1000 - 24 * 3600 * 1000).toISOString().slice(0, 10);
    db.prepare("INSERT INTO voice_hint_rungs(username, item, day, step, title, say, source, cites, at) VALUES(?,?,?,?,?,?,?,?,?)").run(`hben${stamp}`, `gate:${GATE_WITH_LESSONS}`, yesterday, 1, 'Nudge', 'old', 'env', '[]', Date.now() - 86400000);
    db.close();
    assert.deepEqual((await call('GET', `/api/voice/guru/ladder?kind=gate&id=${GATE_WITH_LESSONS}`, ben)).body.rungs, []);
    const r = await hint(ben, { kind: 'gate', id: GATE_WITH_LESSONS });
    assert.equal(r.body.step, 1, "yesterday's hints don't count today");
  });
});
