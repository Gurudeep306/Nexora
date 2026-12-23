// Jobs: the fetch queue (src/jobs/run.js; docs/jobs/research/fetching.md §4.3).
// Due companies fill free slots, most overdue first and staff's asks before
// the rest; each job system's limit on requests at once holds; Pause stops the
// automatic reads; "Fetch everything" counts the pass as it finishes; the
// schedule is steady, sooner after changes, later when quiet, and backs off
// after failures. Offline: the test companies have no feeds to read.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-queue-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
process.env.JOBS_LOGO_PREFETCH = '0';

const R = require('../src/jobs/run');
const { run, get, all } = require('../src/db');
const { ensureJobsSchema } = require('../src/jobs/schema');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function settle() {
  for (let i = 0; i < 50 && (await R.status()).running.length; i++) await wait(20);
}

test.before(async () => {
  await ensureJobsSchema();
  const past = new Date(Date.now() - 3600e3).toISOString();
  const later = new Date(Date.now() + 3600e3).toISOString();
  const rows = [
    ['w1', 'workday', past], ['w2', 'workday', past], ['w3', 'workday', past],
    ['g1', 'greenhouse', past], ['g2', 'greenhouse', later], ['h1', 'lever', later],
  ];
  for (const [id, kind, due] of rows) {
    await run("INSERT INTO jobs_companies (id, name, ats_kind, ats, state, due_at) VALUES (?,?,?,'[]','live',?)", [id, id.toUpperCase(), kind, due]);
  }
  await run("INSERT INTO jobs_companies (id, name, ats_kind, ats, state, due_at) VALUES ('hid', 'Hidden', 'greenhouse', '[]', 'hidden', ?)", [past]);
});

test('the schedule: steady, sooner after changes, later when quiet, backing off after failures', () => {
  const base = { ok: true, changed: false, quietRuns: 0, streak: 0, baseMinutes: 60 };
  assert.equal(R.nextDelay(base), 3600e3);
  assert.equal(R.nextDelay({ ...base, changed: true }), 1800e3);
  assert.equal(R.nextDelay({ ...base, quietRuns: 24 }), 7200e3);
  assert.equal(R.nextDelay({ ...base, ok: false, streak: 1 }), 10 * 60e3, "a first failure is retried soon");
  assert.equal(R.nextDelay({ ...base, ok: false, streak: 2 }), 7200e3);
  assert.equal(R.nextDelay({ ...base, ok: false, streak: 9 }), 24 * 3600e3);
});

test('paused: nothing starts by itself', async () => {
  await R.setSetting('paused', '1');
  assert.equal(await R.fillSlots(), 0);
  assert.equal((await R.status()).paused, true);
  await R.setSetting('paused', '0');
});

test('due companies fill the slots, one Workday company at a time, hidden ones never', async () => {
  const started = await R.fillSlots();
  // w1..w3 are due but Workday allows one at once; g1 is due; g2, h1 are not due; hid is hidden.
  assert.equal(started, 2);
  await settle();
  const ran = (await all('SELECT id FROM jobs_companies WHERE last_run IS NOT NULL ORDER BY id')).map((r) => r.id);
  assert.equal(ran.length, 2);
  assert.ok(ran.includes('g1'));
  assert.equal(ran.filter((id) => id.startsWith('w')).length, 1, 'one Workday company at a time');
  const g1 = await get("SELECT due_at, priority, quiet_runs FROM jobs_companies WHERE id = 'g1'");
  assert.ok(Date.parse(g1.due_at) > Date.now() + 50 * 60e3, 'read again in about an hour');
  assert.equal(g1.priority, 0);
  assert.equal(g1.quiet_runs, 1);
});

test('fetch everything puts every company first and counts the pass', async () => {
  const r = await R.requestFetch({ all: true });
  assert.equal(r.queued, 6, 'hidden left out');
  let s = await R.status();
  assert.equal(s.pass.total, 6);
  for (let i = 0; i < 10 && (await R.status()).pass.done < 6; i++) {
    await R.fillSlots({ force: true });
    await settle();
  }
  s = await R.status();
  assert.equal(s.pass.done, 6);
  assert.ok(s.pass.finishedAt);
  assert.equal((await get('SELECT SUM(priority) AS n FROM jobs_companies')).n, 0);
});

test('one source or one company can be asked for', async () => {
  assert.equal((await R.requestFetch({ kind: 'workday' })).queued, 3);
  assert.equal((await R.requestFetch({ companyId: 'h1' })).queued, 1);
  assert.equal((await R.requestFetch({ companyId: 'hid' })).queued, 0);
  await settle();
});

test('settings are kept within safe bounds', async () => {
  const s = await R.setSetting('base_minutes', '5');
  assert.equal(s.baseMinutes, 15);
  const c = await R.setSetting('concurrency', '99');
  assert.equal(c.concurrency, 16);
  await assert.rejects(R.setSetting('nope', '1'));
});
