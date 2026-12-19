// GATE collections hold items of any kind (04 §3.11): questions (kept in
// gate_qstate as before), notes, highlights, handwritten pages and videos,
// only the member's own (or a public video); counts per kind; removing an
// item or the whole collection.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadGateBank } = require('../src/routes/gate');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-collections-'));
const DB = path.join(tmp, 'test.db');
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
const sql = (stmt, params) => {
  const { DatabaseSync } = require('node:sqlite');
  const h = new DatabaseSync(DB);
  try { h.prepare(stmt).run(...params); } finally { h.close(); }
};

const bank = loadGateBank();
const [q1, q2] = bank.questions.slice(0, 2);
const stamp = Date.now().toString(36);
let alice, bob, aliceName, bobName;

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
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch {}
    if (proc.exitCode !== null) throw new Error(serverLog);
    await new Promise((r) => setTimeout(r, 250));
  }
  aliceName = `ca${stamp}`;
  bobName = `cb${stamp}`;
  alice = await signup(aliceName);
  bob = await signup(bobName);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
});

test('collections hold questions, notes and highlights; only your own', async () => {
  const c = (await call('POST', '/api/gate/me/collections', alice, { name: 'Revise before exam' })).body.collection;
  assert.ok(c.id);

  // A question, the old way (bookmark with collections) and the new way.
  assert.equal((await call('PUT', `/api/gate/me/bookmarks/${q1.id}`, alice, { on: true, collections: [c.id] })).status, 200);
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'question', ref: q2.id })).status, 200);
  // Adding twice is harmless.
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'question', ref: q2.id })).status, 200);
  const prog = await call('GET', `/api/gate/me/progress?ids=${q2.id}`, alice);
  assert.deepEqual(prog.body.progress[q2.id].collections, [c.id]);
  assert.equal(prog.body.progress[q2.id].bookmarked, true);

  // A note: only once the member has written one.
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'note', ref: q1.id })).status, 404);
  await call('PUT', `/api/gate/me/notes/${q1.id}`, alice, { text: 'Remember the base case.' });
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'note', ref: q1.id })).status, 200);

  // A highlight: alice's own only.
  const now = Date.now();
  sql(
    `INSERT INTO gate_notes_highlights(id, username, subject, lesson, quote, created_at, updated_at) VALUES(?,?,?,?,?,?,?)`,
    ['h_alice1', aliceName, 'os', 'deadlock', 'A state is safe if…', now, now],
  );
  sql(
    `INSERT INTO gate_notes_highlights(id, username, subject, lesson, quote, created_at, updated_at) VALUES(?,?,?,?,?,?,?)`,
    ['h_bob1', bobName, 'os', 'deadlock', 'Bob’s line', now, now],
  );
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'highlight', ref: 'h_alice1' })).status, 200);
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'highlight', ref: 'h_bob1' })).status, 404);
  // Unknown things and kinds.
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'hand', ref: 'nope' })).status, 404);
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'video', ref: 'nope' })).status, 404);
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'photo', ref: 'x' })).status, 400);
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, alice, { kind: 'question', ref: 'no-such-q' })).status, 404);
  // Bob cannot see or fill alice's collection.
  assert.equal((await call('GET', `/api/gate/me/collections/${c.id}/items`, bob)).status, 404);
  assert.equal((await call('POST', `/api/gate/me/collections/${c.id}/items`, bob, { kind: 'question', ref: q1.id })).status, 404);

  // Items and counts per kind.
  const items = (await call('GET', `/api/gate/me/collections/${c.id}/items`, alice)).body.items;
  const keyed = items.map((i) => `${i.kind}:${i.ref}`).sort();
  assert.deepEqual(keyed, [`highlight:h_alice1`, `note:${q1.id}`, `question:${q1.id}`, `question:${q2.id}`].sort());
  const list = (await call('GET', '/api/gate/me/collections', alice)).body.collections;
  const mine = list.find((x) => x.id === c.id);
  assert.equal(mine.count, 4);
  assert.deepEqual(mine.kinds, { question: 2, note: 1, highlight: 1 });

  // Remove one of each sort.
  assert.equal((await call('DELETE', `/api/gate/me/collections/${c.id}/items?kind=highlight&ref=h_alice1`, alice)).status, 200);
  assert.equal((await call('DELETE', `/api/gate/me/collections/${c.id}/items?kind=question&ref=${q2.id}`, alice)).status, 200);
  assert.equal((await call('DELETE', `/api/gate/me/collections/${c.id}/items?kind=question&ref=${q2.id}`, alice)).status, 404);
  assert.equal((await call('DELETE', `/api/gate/me/collections/${c.id}/items?kind=highlight`, alice)).status, 400);
  const after = (await call('GET', '/api/gate/me/collections', alice)).body.collections.find((x) => x.id === c.id);
  assert.deepEqual(after.kinds, { question: 1, note: 1 });

  // Deleting the collection empties it everywhere.
  assert.equal((await call('DELETE', `/api/gate/me/collections/${c.id}`, alice)).status, 200);
  assert.equal((await call('GET', `/api/gate/me/collections/${c.id}/items`, alice)).status, 404);
  const { DatabaseSync } = require('node:sqlite');
  const h = new DatabaseSync(DB);
  try {
    assert.equal(h.prepare('SELECT COUNT(*) AS n FROM gate_collection_items WHERE collection_id=?').get(c.id).n, 0);
  } finally {
    h.close();
  }
});
