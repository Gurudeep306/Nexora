'use strict';
/*
  The Project map's "your own project" route (phase P11, RISKS.md R24,
  CONTRACTS.md C7 GET /api/engineering/repo). GitHub is a fake here (the
  test machines reach no other repository), so every limit is checked
  exactly: only github.com/<owner>/<repo> addresses, only GitHub's archive
  host fetched, no redirect followed, 20 MB, 20 s, 10 a day, and the archive
  streamed through untouched, never written anywhere.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DB_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-repo-'));
process.env.DB_PATH = path.join(DB_DIR, 'repo.db');
process.on('exit', () => fs.rmSync(DB_DIR, { recursive: true, force: true }));

const repo = require('../src/engineering/repo');

test('only https://github.com/<owner>/<repo> is accepted, checked against GitHub\'s naming rules', () => {
  const ok = {
    'https://github.com/Gurudeep306/Nexora': ['Gurudeep306', 'Nexora'],
    'https://github.com/expressjs/express/': ['expressjs', 'express'],
    'https://github.com/a-b/c.d_e-f.git': ['a-b', 'c.d_e-f'],
    '  https://github.com/x/y  ': ['x', 'y'],
  };
  for (const [url, [owner, name]] of Object.entries(ok)) assert.deepEqual(repo.parseRepoUrl(url), { owner, repo: name }, url);
  for (const url of [
    'http://github.com/a/b',
    'https://gist.github.com/a/b',
    'https://github.com.evil.example/a/b',
    'https://evil.example/github.com/a/b',
    'https://github.com/a',
    'https://github.com/a/b/tree/main',
    'https://github.com/a/b?x=1',
    'https://github.com/a/b#readme',
    'https://user:pass@github.com/a/b',
    'https://github.com:8443/a/b',
    'https://github.com/-a/b',
    'https://github.com/a--b/c',
    'https://github.com/a/..',
    'https://github.com/a/%2e%2e',
    'https://github.com/a/b%2Fc',
    'https://github.com/a/b c',
    'file:///etc/passwd',
    'https://127.0.0.1/a/b',
    'https://github.com/' + 'a'.repeat(40) + '/b',
    '',
    null,
    42,
  ])
    assert.equal(repo.parseRepoUrl(url), null, String(url));
  assert.equal(repo.archiveUrl({ owner: 'a', repo: 'b.c' }), 'https://codeload.github.com/a/b.c/tar.gz/HEAD');
});

/** A fake GitHub archive host: records what was asked and answers as told. */
function fakeGitHub() {
  const asked = [];
  let answer = () => new Response(gz(1000), { status: 200 });
  const impl = async (url, init) => {
    asked.push({ url, redirect: init.redirect });
    return answer(url, init);
  };
  return { impl, asked, answer: (fn) => (answer = fn) };
}
const gz = (n) => {
  const b = new Uint8Array(n);
  b[0] = 0x1f;
  b[1] = 0x8b;
  for (let i = 2; i < n; i++) b[i] = i % 251;
  return b;
};
/** a body that arrives in pieces, optionally slowly */
const pieces = (count, size, delay = 0) =>
  new ReadableStream({
    async pull(c) {
      if (count-- <= 0) return c.close();
      if (delay) await new Promise((r) => setTimeout(r, delay));
      c.enqueue(gz(size));
    },
  });

test('the route: signed in, archive host only, no redirects, limits, a daily share given back when nothing arrived', async (t) => {
  const db = require('../src/db');
  await db.initDb();
  const express = require('express');
  const { createEngineeringRouter } = require('../src/routes/engineering');
  const gh = fakeGitHub();
  const app = express();
  app.use((req, _res, next) => {
    const who = req.get('x-test-user');
    req.session = who ? { user: { username: who } } : {};
    next();
  });
  app.use(createEngineeringRouter({ judge: { store: null }, repoFetch: gh.impl, repoPerMinute: 100 }));
  const { freePort } = require('./helpers/free-port');
  const port = await freePort();
  const server = app.listen(port);
  t.after(() => server.close());
  const get = (url, user = 'mapper') => fetch(`http://127.0.0.1:${port}/api/engineering/repo?url=${encodeURIComponent(url)}`, { headers: user ? { 'x-test-user': user } : {} });
  const used = async (user = 'mapper') => Number((await db.get('SELECT n FROM eng_repo WHERE user_id = ?', [user]))?.n ?? 0);

  assert.equal((await get('https://github.com/a/b', null)).status, 401, 'signed-in members only');
  const bad = await get('https://evil.example/a/b');
  assert.equal(bad.status, 400);
  assert.deepEqual(await bad.json(), { error: 'eng.ui.map.repo.address' });
  assert.equal(gh.asked.length, 0, 'a refused address is never fetched');

  // the whole archive, streamed through byte for byte
  const ok = await get('https://github.com/shop/demo');
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('content-type'), 'application/gzip');
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  assert.deepEqual(new Uint8Array(await ok.arrayBuffer()), gz(1000));
  assert.deepEqual(gh.asked.at(-1), { url: 'https://codeload.github.com/shop/demo/tar.gz/HEAD', redirect: 'manual' });
  assert.equal(await used(), 1);

  // no such repository, or a redirect (renamed or moved): 404, never followed, and the share is given back
  gh.answer(() => new Response('Not Found', { status: 404 }));
  const missing = await get('https://github.com/shop/gone');
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'eng.ui.map.repo.missing' });
  gh.answer(() => new Response(null, { status: 302, headers: { Location: 'http://169.254.169.254/latest/meta-data' } }));
  assert.equal((await get('https://github.com/shop/moved')).status, 404);
  assert.equal(gh.asked.length, 3, 'the redirect was not followed');
  assert.equal(await used(), 1);

  // GitHub says it is too big: 413 before a byte is sent
  gh.answer(() => new Response(pieces(1, 10), { status: 200, headers: { 'Content-Length': String(21 * 1024 * 1024) } }));
  const big = await get('https://github.com/shop/huge');
  assert.equal(big.status, 413);
  assert.deepEqual(await big.json(), { error: 'eng.ui.map.repo.too-big' });

  // GitHub can't be reached: 502
  gh.answer(() => Promise.reject(new TypeError('fetch failed')));
  assert.equal((await get('https://github.com/shop/down')).status, 502);
  assert.equal(await used(), 1, 'nothing reached the learner, so nothing was used');

  // past the size while streaming (no size given up front): the stream is cut, and the share stays used
  gh.answer(() => new Response(pieces(25, 1024 * 1024), { status: 200 }));
  const cut = await get('https://github.com/shop/endless');
  assert.equal(cut.status, 200, 'the status went out before the size was known');
  await assert.rejects(cut.arrayBuffer(), 'the browser sees a cut stream');
  assert.equal(await used(), 2);

  // the daily share: 10, then 429 with the limit, and other learners are not affected
  gh.answer(() => new Response(gz(100), { status: 200 }));
  for (let i = (await used()); i < repo.DAILY; i++) assert.equal((await get('https://github.com/shop/demo')).status, 200);
  const over = await get('https://github.com/shop/demo');
  assert.equal(over.status, 429);
  assert.deepEqual(await over.json(), { error: 'eng.ui.map.repo.share', limit: 10 });
  assert.equal(await used(), 10, 'a refused request does not count');
  assert.equal((await get('https://github.com/shop/demo', 'someone-else')).status, 200);
  // only a count is kept: never which repository
  const cols = (await db.all("SELECT name FROM pragma_table_info('eng_repo')")).map((c) => c.name);
  assert.deepEqual(cols.sort(), ['day', 'n', 'user_id']);
});

test('a burst is refused before GitHub is asked: a missing repository gives the share back, so the minute limit bounds the asking', async (t) => {
  const express = require('express');
  const { createEngineeringRouter } = require('../src/routes/engineering');
  const gh = fakeGitHub();
  gh.answer(() => new Response('Not Found', { status: 404 }));
  const app = express();
  app.use((req, _res, next) => {
    req.session = { user: { username: 'burster' } };
    next();
  });
  app.use(createEngineeringRouter({ judge: { store: null }, repoFetch: gh.impl }));
  const { freePort } = require('./helpers/free-port');
  const port = await freePort();
  const server = app.listen(port);
  t.after(() => server.close());
  const codes = [];
  for (let i = 0; i < 8; i++) codes.push((await fetch(`http://127.0.0.1:${port}/api/engineering/repo?url=https://github.com/a/b${i}`)).status);
  assert.deepEqual(codes, [404, 404, 404, 404, 404, 429, 429, 429]);
  assert.equal(gh.asked.length, 5);
});

test('time: 504 when nothing has arrived in 20 s, a cut stream when it runs past', async () => {
  const sent = { status: 0, body: null, headers: {}, destroyed: false, ended: false, chunks: [] };
  const fakeRes = () => ({
    headersSent: false,
    status(s) {
      sent.status = s;
      return this;
    },
    json(b) {
      this.headersSent = true;
      sent.body = b;
    },
    set(h) {
      Object.assign(sent.headers, h);
    },
    write(c) {
      this.headersSent = true;
      sent.chunks.push(c);
      return true;
    },
    end() {
      sent.ended = true;
    },
    destroy() {
      sent.destroyed = true;
    },
    once() {},
  });
  // nothing at all within the time: 504
  const hang = (_url, init) => new Promise((_r, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted'))));
  let out = await repo.streamArchive({ owner: 'a', repo: 'b' }, fakeRes(), { fetchImpl: hang, maxMs: 50 });
  assert.deepEqual(out, { sent: false, status: 504, error: 'eng.ui.map.repo.slow' });
  assert.equal(sent.status, 504);
  // it began, then ran past the time: cut
  Object.assign(sent, { status: 0, body: null, destroyed: false, chunks: [] });
  const slow = async (_url, init) => {
    const body = new ReadableStream({
      start(c) {
        c.enqueue(gz(10));
        init.signal.addEventListener('abort', () => c.error(new Error('aborted')));
      },
    });
    return new Response(body, { status: 200 });
  };
  out = await repo.streamArchive({ owner: 'a', repo: 'b' }, fakeRes(), { fetchImpl: slow, maxMs: 50 });
  assert.deepEqual(out, { sent: 'cut', reason: 'time' });
  assert.equal(sent.status, 200);
  assert.equal(sent.destroyed, true);
  assert.equal(sent.chunks.length, 1);
});
