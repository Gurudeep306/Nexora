/*
  Nexora Ink 3.2 (docs/redesign/02-shell.md §14): a write sent again with the
  same Idempotency-Key is done once; answers expire after 24 hours; one
  member's key never answers another's.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');
const { DatabaseSync } = require('node:sqlite');
const { createIdempotency } = require('../src/idempotency');
const laneSchema = require('../src/schema/lane-c1');
const { storeOfSql } = require('../src/db-stores');
const { freePort } = require('./helpers/free-port');

async function setup({ slowWriteMs = 0 } = {}) {
  const db = new DatabaseSync(':memory:');
  const run = async (sql, params = []) => {
    // A busy store: the answer is written well after it was sent.
    if (slowWriteMs && /^INSERT/.test(sql)) await new Promise((r) => setTimeout(r, slowWriteMs));
    return db.prepare(sql).run(...params);
  };
  const get = async (sql, params = []) => db.prepare(sql).get(...params);
  await laneSchema({ runBatch: async (stmts) => stmts.forEach(([sql, p]) => db.prepare(sql).run(...(p || []))) });
  let clock = 1_000_000;
  const app = express();
  app.use(express.json());
  let user = '';
  app.use((req, _res, next) => {
    user = req.get('X-Test-User') || '';
    next();
  });
  app.use('/api', createIdempotency({ get, run, me: () => user, now: () => clock }));
  let count = 0;
  app.post('/api/notes', (req, res) => {
    count++;
    res.status(201).json({ ok: true, n: count, text: req.body.text });
  });
  app.post('/api/slow', (_req, res) => setTimeout(() => res.json({ ok: true, n: ++count }), 150));
  app.post('/api/boom', (_req, res) => {
    count++;
    res.status(500).json({ ok: false });
  });
  app.get('/api/notes', (_req, res) => res.json({ ok: true, n: ++count }));
  const port = await freePort();
  const server = http.createServer(app);
  await new Promise((r) => server.listen(port, r));
  const base = `http://127.0.0.1:${port}`;
  const call = (method, path, { key, userName = 'asha', body } = {}) =>
    fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}), ...(userName ? { 'X-Test-User': userName } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  return {
    call,
    count: () => count,
    tick: (ms) => (clock += ms),
    close: () => new Promise((r) => server.close(r)),
    rows: () => db.prepare('SELECT COUNT(*) AS n FROM idem_keys').get().n,
  };
}

const settle = () => new Promise((r) => setTimeout(r, 30));

test('idem_keys lives in the cache store', () => {
  assert.equal(storeOfSql('SELECT * FROM idem_keys'), 'cache');
});

test('the same key gives the same answer, and the write runs once', async () => {
  const s = await setup();
  try {
    const a = await s.call('POST', '/api/notes', { key: 'key-0001-abc', body: { text: 'hi' } });
    assert.equal(a.status, 201);
    const first = await a.json();
    await settle();
    const b = await s.call('POST', '/api/notes', { key: 'key-0001-abc', body: { text: 'hi' } });
    assert.equal(b.status, 201);
    assert.equal(b.headers.get('idempotent-replayed'), 'true');
    assert.deepEqual(await b.json(), first);
    assert.equal(s.count(), 1);
    // Another key is another write.
    await s.call('POST', '/api/notes', { key: 'key-0002-abc', body: { text: 'hi' } });
    assert.equal(s.count(), 2);
  } finally {
    await s.close();
  }
});

test('answers expire after 24 hours', async () => {
  const s = await setup();
  try {
    await s.call('POST', '/api/notes', { key: 'key-expire-1', body: { text: 'a' } });
    await settle();
    s.tick(24 * 60 * 60 * 1000 - 1);
    await s.call('POST', '/api/notes', { key: 'key-expire-1', body: { text: 'a' } });
    assert.equal(s.count(), 1, 'still inside the day');
    s.tick(2);
    const again = await s.call('POST', '/api/notes', { key: 'key-expire-1', body: { text: 'a' } });
    assert.equal(again.headers.get('idempotent-replayed'), null);
    assert.equal(s.count(), 2, 'a day later the key is new again');
  } finally {
    await s.close();
  }
});

test("one member's key never answers another member", async () => {
  const s = await setup();
  try {
    const a = await (await s.call('POST', '/api/notes', { key: 'shared-key-1', userName: 'asha', body: { text: 'mine' } })).json();
    await settle();
    const b = await (await s.call('POST', '/api/notes', { key: 'shared-key-1', userName: 'ravi', body: { text: 'yours' } })).json();
    assert.notDeepEqual(a, b);
    assert.equal(b.text, 'yours');
    assert.equal(s.count(), 2);
    assert.equal(s.rows(), 2);
  } finally {
    await s.close();
  }
});

test('a key reused on another address is refused; a bad key is refused', async () => {
  const s = await setup();
  try {
    await s.call('POST', '/api/notes', { key: 'reuse-key-1', body: { text: 'x' } });
    await settle();
    const other = await s.call('POST', '/api/slow', { key: 'reuse-key-1' });
    assert.equal(other.status, 422);
    assert.equal((await s.call('POST', '/api/notes', { key: 'bad key!', body: { text: 'x' } })).status, 400);
  } finally {
    await s.close();
  }
});

test('the same key while the first is still running gets 409', async () => {
  const s = await setup();
  try {
    const [a, b] = await Promise.all([s.call('POST', '/api/slow', { key: 'slow-key-01' }), new Promise((r) => setTimeout(r, 20)).then(() => s.call('POST', '/api/slow', { key: 'slow-key-01' }))]);
    assert.equal(a.status, 200);
    assert.equal(b.status, 409);
    assert.equal(s.count(), 1);
  } finally {
    await s.close();
  }
});

test('a retry right after the answer replays it while the row is still being written', async () => {
  const s = await setup({ slowWriteMs: 300 });
  try {
    const a = await s.call('POST', '/api/notes', { key: 'key-fast-0001', body: { text: 'one' } });
    assert.equal(a.status, 201);
    const b = await s.call('POST', '/api/notes', { key: 'key-fast-0001', body: { text: 'two' } });
    assert.equal(b.status, 201);
    assert.equal(b.headers.get('idempotent-replayed'), 'true');
    assert.deepEqual(await b.json(), await a.json());
    assert.equal(s.count(), 1, 'the write ran once');
    // Another address with the same key is still refused while it settles.
    const c = await s.call('POST', '/api/slow', { key: 'key-fast-0001' });
    assert.equal(c.status, 422);
    await new Promise((r) => setTimeout(r, 350));
    assert.equal(s.rows(), 1);
    const d = await s.call('POST', '/api/notes', { key: 'key-fast-0001', body: { text: 'three' } });
    assert.equal(d.headers.get('idempotent-replayed'), 'true');
    assert.equal(s.count(), 1);
  } finally {
    await s.close();
  }
});

test('server errors are not kept, reads and signed-out writes pass through', async () => {
  const s = await setup();
  try {
    await s.call('POST', '/api/boom', { key: 'boom-key-01' });
    await settle();
    await s.call('POST', '/api/boom', { key: 'boom-key-01' });
    assert.equal(s.count(), 2, 'a 500 is retried for real');
    await s.call('GET', '/api/notes', { key: 'read-key-01' });
    await s.call('GET', '/api/notes', { key: 'read-key-01' });
    assert.equal(s.count(), 4);
    await s.call('POST', '/api/notes', { key: 'anon-key-01', userName: '', body: { text: 'a' } });
    await settle();
    await s.call('POST', '/api/notes', { key: 'anon-key-01', userName: '', body: { text: 'a' } });
    assert.equal(s.count(), 6);
  } finally {
    await s.close();
  }
});
