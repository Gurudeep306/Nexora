'use strict';
/*
  Video explanation chapters (plan 05 §29): the rules the server enforces when
  a member edits chapters (first at 0:00, each at least 10 s, inside the kept
  part), the client's copy of the same rules (client/src/explain/chapters.ts),
  the "Show with padding" flag and the real limits the recorder reads.
*/
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { checkChapters } = require('../src/routes/explain');

const ROOT = path.join(__dirname, '..');
const loadClient = () => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'explain', 'chapters.ts')).href);

const D = 120_000;
const CASES = [
  { name: 'no chapters', list: [], part: { durationMs: D }, ok: true },
  { name: 'three good chapters', list: [{ at: 0, title: 'A' }, { at: 30_000, title: 'B' }, { at: 60_000, title: 'C' }], part: { durationMs: D }, ok: true },
  { name: 'first snapped to the start', list: [{ at: 600, title: 'A' }, { at: 30_000, title: 'B' }], part: { durationMs: D }, ok: true, firstAt: 0 },
  { name: 'first not at 0:00', list: [{ at: 5000, title: 'A' }], part: { durationMs: D }, ok: false, index: 0, error: /first chapter/ },
  { name: 'too short in the middle', list: [{ at: 0, title: 'A' }, { at: 9_000, title: 'B' }], part: { durationMs: D }, ok: false, index: 0, error: /shorter than 10 seconds/ },
  { name: 'last too short', list: [{ at: 0, title: 'A' }, { at: 115_000, title: 'B' }], part: { durationMs: D }, ok: false, index: 1, error: /Chapter 2 is shorter/ },
  { name: 'first follows the trim start', list: [{ at: 20_000, title: 'A' }, { at: 40_000, title: 'B' }], part: { durationMs: D, trimStartMs: 20_000 }, ok: true, firstAt: 20_000 },
  { name: 'before the trim start', list: [{ at: 0, title: 'A' }, { at: 40_000, title: 'B' }], part: { durationMs: D, trimStartMs: 20_000 }, ok: false, index: 0, error: /first chapter/ },
  { name: 'after the trim end', list: [{ at: 0, title: 'A' }, { at: 95_000, title: 'B' }], part: { durationMs: D, trimEndMs: 90_000 }, ok: false, index: 1, error: /outside the part you kept/ },
  { name: 'untitled ones are dropped, order fixed', list: [{ at: 50_000, title: 'B' }, { at: 0, title: ' A ' }, { at: 20_000, title: '  ' }], part: { durationMs: D }, ok: true, titles: ['A', 'B'] },
  { name: 'too many', list: Array.from({ length: 31 }, (_, i) => ({ at: i * 1000, title: 'x' })), part: { durationMs: D }, ok: false, index: 30, error: /up to 30/ },
];

test('server and client apply the same chapter rules', async () => {
  const client = await loadClient();
  for (const c of CASES) {
    for (const [who, fn] of [['server', checkChapters], ['client', client.checkChapters]]) {
      const r = fn(c.list, c.part);
      assert.equal(r.ok, c.ok, `${who}: ${c.name}`);
      if (!c.ok) {
        assert.equal(r.index, c.index, `${who}: ${c.name} index`);
        assert.match(r.error, c.error, `${who}: ${c.name} error`);
      } else {
        if (c.firstAt !== undefined) assert.equal(r.chapters[0].at, c.firstAt, `${who}: ${c.name}`);
        if (c.titles) assert.deepEqual(r.chapters.map((x) => x.title), c.titles, `${who}: ${c.name}`);
      }
    }
  }
});

test('segments show on the bar only with three or more kept chapters', async () => {
  const { showsSegments, chapterSegments } = await loadClient();
  const three = [{ at: 0, title: 'A' }, { at: 30_000, title: 'B' }, { at: 60_000, title: 'C' }];
  assert.equal(showsSegments(three.slice(0, 2), { durationMs: D }), false);
  assert.equal(showsSegments(three, { durationMs: D }), true);
  assert.equal(showsSegments(three, { durationMs: D, trimEndMs: 50_000 }), false); // C is cut off
  const seg = chapterSegments(three, { durationMs: D });
  assert.deepEqual(seg.map((s) => [s.from, s.to]), [[0, 0.25], [0.25, 0.5], [0.5, 1]]);
  assert.deepEqual(chapterSegments(three.slice(0, 2), { durationMs: D }), []);
});

test('the server enforces chapters on edit, keeps old ones, stores padding and tells its limits', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-explain-ch-'));
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  let log = '';
  const proc = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: path.join(tmp, 'test.db'), EXPLAIN_DIR: path.join(tmp, 'videos'), EXPLAIN_MAX_MB: '5', TURSO_DATABASE_URL: '', TURSO_AUTH_TOKEN: '', DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  t.after(async () => {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
  });
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null || i > 160) throw new Error(`server not ready: ${log}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  const call = async (method, p, cookie, body) => {
    const raw = Buffer.isBuffer(body);
    const r = await fetch(`${base}${p}`, {
      method,
      headers: { 'Content-Type': raw ? 'application/octet-stream' : 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
    });
    return { status: r.status, body: await r.json() };
  };
  const stamp = Date.now().toString(36);
  const reg = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: `xch${stamp}`, password: 'secret123' }) });
  const me = reg.headers.get('set-cookie').split(';')[0];

  const lim = await call('GET', '/api/explain/limits', me);
  assert.equal(lim.status, 200);
  assert.equal(lim.body.maxBytes, 5 * 1024 * 1024);
  assert.equal(lim.body.maxMs, 20 * 60 * 1000);
  assert.equal(lim.body.used, 0);
  assert.equal(lim.body.chapterMinMs, 10_000);
  assert.equal((await call('GET', '/api/explain/limits')).status, 401);

  const over = await call('POST', '/api/explain/videos', me, { kind: 'gate', target: 'cse-2023-cs-22', title: 'Big', mime: 'video/webm', size: 6 * 1024 * 1024, durationMs: 60_000 });
  assert.equal(over.status, 400);
  assert.match(over.body.error, /over 5 MB/);
  assert.equal(over.body.maxBytes, 5 * 1024 * 1024);

  // An upload's chapters are cleaned (as before), not judged: this one breaks the rules.
  const size = 2000;
  const st = await call('POST', '/api/explain/videos', me, { kind: 'gate', target: 'cse-2023-cs-22', title: 'Why', mime: 'video/webm', size, durationMs: D, source: 'screen', padding: true, chapters: [{ at: 30_000, title: 'Late start' }] });
  assert.equal(st.status, 200);
  const id = st.body.id;
  const file = Buffer.alloc(size, 7);
  file.set([0x1a, 0x45, 0xdf, 0xa3], 0);
  assert.equal((await call('PUT', `/api/explain/videos/${id}/data?at=0`, me, file)).status, 200);
  const fin = await call('POST', `/api/explain/videos/${id}/finish`, me, {});
  assert.equal(fin.status, 200);
  assert.equal(fin.body.video.padding, true);

  // Saving the same old chapters with a new title still works.
  let r = await call('PATCH', `/api/explain/videos/${id}`, me, { title: 'Why it works', chapters: [{ at: 30_000, title: 'Late start' }] });
  assert.equal(r.status, 200);
  assert.equal(r.body.video.title, 'Why it works');
  r = await call('PATCH', `/api/explain/videos/${id}`, me, { chapters: [{ at: 30_000, title: 'Late start' }] });
  assert.equal(r.status, 200);

  // Changed chapters must follow the rules.
  r = await call('PATCH', `/api/explain/videos/${id}`, me, { chapters: [{ at: 0, title: 'A' }, { at: 4000, title: 'B' }] });
  assert.equal(r.status, 400);
  assert.equal(r.body.field, 'chapters');
  assert.equal(r.body.index, 0);
  r = await call('PATCH', `/api/explain/videos/${id}`, me, { chapters: 'nope' });
  assert.equal(r.status, 400);
  r = await call('PATCH', `/api/explain/videos/${id}`, me, { chapters: [{ at: 400, title: 'Setup' }, { at: 40_000, title: 'Trick' }, { at: 80_000, title: 'Check' }] });
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.video.chapters.map((c) => c.at), [0, 40_000, 80_000]);

  // Trim and chapters together: chapters are judged against the new kept part.
  r = await call('PATCH', `/api/explain/videos/${id}`, me, { trimStartMs: 10_000, chapters: [{ at: 0, title: 'Setup' }, { at: 40_000, title: 'Trick' }] });
  assert.equal(r.status, 400);
  assert.match(r.body.error, /first chapter/);
  r = await call('PATCH', `/api/explain/videos/${id}`, me, { trimStartMs: 10_000, trimEndMs: 100_000, chapters: [{ at: 10_000, title: 'Setup' }, { at: 40_000, title: 'Trick' }] });
  assert.equal(r.status, 200);
  assert.equal(r.body.video.trimStartMs, 10_000);

  // Padding is a plain on/off.
  assert.equal((await call('PATCH', `/api/explain/videos/${id}`, me, { padding: 'yes' })).status, 400);
  r = await call('PATCH', `/api/explain/videos/${id}`, me, { padding: false });
  assert.equal(r.body.video.padding, false);
  assert.equal((await call('GET', `/api/explain/videos/${id}`, me)).body.video.padding, false);

  assert.equal((await call('GET', '/api/explain/limits', me)).body.used, size);
});
