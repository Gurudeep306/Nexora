// The services behind the site, checked now and hourly (src/service-checks.js; 06 F15):
// each probe's state and time, a probe that throws reads as an error, one row per service per
// hour, and a 24-hour history with gaps where "not set up" is not a failure.
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';

const test = require('node:test');
const assert = require('node:assert/strict');
const { initDb } = require('../src/db');
const sc = require('../src/service-checks');

const H = sc.HOUR_MS;
const NOW = Date.UTC(2026, 11, 17, 10, 30);

test.before(() => initDb());

test('every service is checked; a throwing probe is an error with its message; missing probes are "Not checked"', async () => {
  let t = 1000;
  const now = () => (t += 5);
  const probes = {
    api: async () => ({ state: 'ok', text: 'Working', ms: 0 }),
    database: async () => ({ state: 'ok', text: 'Working · Turso' }),
    email: async () => ({ state: 'off', text: 'Not set up' }),
    push: async () => {
      throw new Error('keys unreadable')
    },
  };
  const r = await sc.checkNow({ probes, now });
  assert.deepEqual(r.map((x) => x.id), sc.SERVICES.map((s) => s.id));
  const by = Object.fromEntries(r.map((x) => [x.id, x]));
  assert.equal(by.api.ms, 0);
  assert.equal(by.database.state, 'ok');
  assert.ok(by.database.ms >= 0);
  assert.deepEqual([by.push.state, by.push.text], ['err', 'Error: keys unreadable']);
  assert.deepEqual([by.judge.state, by.judge.text, by.judge.ms], ['off', 'Not checked', null]);
});

test('one row per service per hour; history keeps gaps and counts working hours', async () => {
  const round = (states) => sc.SERVICES.map((s) => ({ id: s.id, state: states[s.id] ?? 'ok', ms: 10 }));
  await sc.record(round({ database: 'err' }), NOW - 10 * 60 * 1000);
  await sc.record(round({ database: 'ok', email: 'off' }), NOW); // replaces the same hour
  await sc.record(round({ database: 'err' }), NOW - 2 * H);
  await sc.record(round({}), NOW - 30 * H); // outside the window
  const h = await sc.history({ hours: 24, now: NOW });
  assert.equal(h.database.hours.length, 24);
  assert.equal(h.database.hours.at(-1).hour, sc.hourOf(NOW) * H);
  assert.equal(h.database.hours.at(-1).state, 'ok');
  assert.equal(h.database.hours.at(-2).state, null);
  assert.deepEqual([h.database.checked, h.database.working], [2, 1]);
  // Email "off" (not set up) counts as checked and not failing.
  assert.deepEqual([h.email.checked, h.email.working], [2, 2]);
});

test('the real database probe answers SELECT 1', async () => {
  const real = await sc.checkNow({});
  const db = real.find((x) => x.id === 'database');
  assert.equal(db.state, 'ok', db.text);
  assert.match(db.text, /^Working · /);
});
