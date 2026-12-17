// Hourly checks of our own code runners (src/runner-checks.js; docs/redesign/06 F12): one row per runner
// per hour, a 24-hour history with gaps, "N of M hours working", and the hourly round over enabled runners.
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';

const test = require('node:test');
const assert = require('node:assert/strict');
const { initDb } = require('../src/db');
const checks = require('../src/runner-checks');

const H = checks.HOUR_MS;
const NOW = Date.UTC(2026, 11, 17, 10, 30);

test.before(() => initDb());

test('one row per runner per hour; a later check in the same hour replaces it', async () => {
  await checks.recordCheck('r1', { ok: false, ms: 900 }, NOW - 10 * 60 * 1000);
  await checks.recordCheck('r1', { ok: true, ms: 120 }, NOW);
  const h = await checks.history(['r1'], { hours: 24, now: NOW });
  const last = h.r1.hours.at(-1);
  assert.equal(h.r1.hours.length, 24);
  assert.equal(last.hour, checks.hourOf(NOW) * H);
  assert.deepEqual([last.ok, last.ms], [true, 120]);
});

test('the history keeps gaps as unknown and counts working hours', async () => {
  await checks.recordCheck('r2', { ok: true, ms: 100 }, NOW - 3 * H);
  await checks.recordCheck('r2', { ok: false, ms: null }, NOW - 2 * H);
  await checks.recordCheck('r2', { ok: true, ms: 80 }, NOW);
  await checks.recordCheck('r2', { ok: true, ms: 80 }, NOW - 30 * H); // outside the window
  const h = (await checks.history(['r2', 'none'], { hours: 24, now: NOW }));
  assert.equal(h.r2.checked, 3);
  assert.equal(h.r2.working, 2);
  assert.deepEqual(h.r2.hours.slice(-4).map((x) => x.ok), [true, false, null, true]);
  assert.equal(h.none.checked, 0);
  assert.ok(h.none.hours.every((x) => x.ok === null));
});

test('the hourly round checks only enabled runners with an address', async () => {
  const runners = require('../src/runners');
  const orig = runners.loadRunners;
  runners.loadRunners = async () => [
    { id: 'a', url: 'https://a.test', enabled: true },
    { id: 'b', url: 'https://b.test', enabled: false },
    { id: 'c', url: '' },
    { id: 'd', url: 'https://d.test' },
  ];
  const seen = [];
  try {
    const n = await checks.checkAll({ test: async (r) => (seen.push(r.id), r.id === 'd' ? Promise.reject(new Error('down')) : { ok: true, ms: 5 }) });
    assert.equal(n, 2);
  } finally {
    runners.loadRunners = orig;
  }
  assert.deepEqual(seen, ['a', 'd']);
  const h = await checks.history(['a', 'd'], { hours: 1 });
  assert.equal(h.a.hours[0].ok, true);
  assert.equal(h.d.hours[0].ok, false, 'a runner that throws counts as down');
});
