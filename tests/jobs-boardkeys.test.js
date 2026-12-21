// Job board keys (src/jobs/boardkeys.js; owner, 2026-12-21): Adzuna and
// Jooble keys pasted in Admin are sealed, only their last four characters come
// back, and the readers get them; the environment still works when none is saved.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-boardkeys-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
delete process.env.ADZUNA_APP_ID;
delete process.env.ADZUNA_APP_KEY;
delete process.env.JOOBLE_KEY;

const K = require('../src/jobs/boardkeys');
const { get, run } = require('../src/db');

test.before(async () => {
  await run('CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_by TEXT, updated_at INTEGER NOT NULL)');
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('keys are sealed, shown only by their last four, and given to the readers', async () => {
  assert.equal(await K.keysFor('adzuna'), null);
  let v = await K.view();
  assert.equal(v.adzuna.ready, false);
  await assert.rejects(K.save({ board: 'adzuna', values: { appId: 'has space x' } }), /doesn't look like/);
  await assert.rejects(K.save({ board: 'indeed', values: { key: 'abcdefgh' } }), /Adzuna or Jooble/);
  v = await K.save({ board: 'adzuna', values: { appId: 'app12345', appKey: 'secretkey987654' } }, 'owner');
  assert.equal(v.adzuna.ready, true);
  assert.equal(v.adzuna.saved.appKey, '7654');
  const raw = (await get("SELECT value FROM site_settings WHERE key = 'jobs_board_keys'")).value;
  assert.ok(!raw.includes('secretkey987654'), 'never stored in plain text');
  assert.ok(!JSON.stringify(v).includes('secretkey'), 'never shown');
  assert.deepEqual(await K.keysFor('adzuna'), { appId: 'app12345', appKey: 'secretkey987654' });
  await K.save({ board: 'jooble', values: { key: 'jooblekey12345' } });
  assert.deepEqual(await K.keysFor('jooble'), { key: 'jooblekey12345' });
  v = await K.save({ board: 'adzuna', remove: true });
  assert.equal(v.adzuna.ready, false);
  assert.equal(await K.keysFor('adzuna'), null);
});

test('the server environment still works when nothing is saved', async () => {
  process.env.ADZUNA_APP_ID = 'envid123';
  process.env.ADZUNA_APP_KEY = 'envkey123';
  try {
    assert.deepEqual(await K.keysFor('adzuna'), { appId: 'envid123', appKey: 'envkey123' });
    assert.equal((await K.view()).adzuna.saved.appId, 'server');
  } finally {
    delete process.env.ADZUNA_APP_ID;
    delete process.env.ADZUNA_APP_KEY;
  }
});
