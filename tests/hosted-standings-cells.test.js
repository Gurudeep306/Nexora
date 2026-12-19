// Contest standings cells (docs/redesign/04-practice-gate.md §2.5.4, src/contests.js):
// DOMjudge's states. The first solve of each problem is marked; while the
// scoreboard is frozen, others' runs from the freeze on are hidden and counted
// as pending, but people always see their own; the freeze lifts at the end.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/contests');

const T0 = Date.parse('2026-12-01T10:00:00Z');
const MIN = 60000;
const contest = (settings = {}) => ({ id: 1, status: 'published', start_time: new Date(T0).toISOString(), duration_mins: 120, settings: C.normalizeSettings(settings) });
const items = [
  { idx: 0, kind: 'problem', ref: '5', marks: 100 },
  { idx: 1, kind: 'problem', ref: '6', marks: 100 },
];
const entries = [{ username: 'ann' }, { username: 'bob' }, { username: 'cat' }];
const runs = [
  { username: 'ann', item_idx: 0, verdict: 'AC', at: T0 + 12 * MIN },
  { username: 'bob', item_idx: 0, verdict: 'WA', at: T0 + 5 * MIN },
  { username: 'bob', item_idx: 0, verdict: 'AC', at: T0 + 15 * MIN },
  { username: 'cat', item_idx: 1, verdict: 'WA', at: T0 + 20 * MIN },
  { username: 'cat', item_idx: 1, verdict: 'AC', at: T0 + 100 * MIN }, // after the freeze
  { username: 'ann', item_idx: 1, verdict: 'WA', at: T0 + 105 * MIN }, // after the freeze
];
const cell = (rows, who, idx) => rows.find((r) => r.username === who).cells.find((c) => c.idx === idx);

test('the earliest solve of each problem is marked first; later ones are not', () => {
  const rows = C.standings(contest(), items, entries, runs, []);
  assert.equal(cell(rows, 'ann', 0).first, true);
  assert.equal(cell(rows, 'bob', 0).first, undefined);
  assert.equal(cell(rows, 'cat', 1).first, true);
  assert.deepEqual([cell(rows, 'bob', 0).minutes, cell(rows, 'bob', 0).tries], [15, 2]);
});

test('a frozen board hides others\' runs after the freeze as pending, never your own', () => {
  const at = T0 + 90 * MIN;
  const seenByAnn = C.standings(contest({ freezeMins: 30 }), items, entries, runs, [], { freezeAt: at, self: 'ann' });
  const catB = cell(seenByAnn, 'cat', 1);
  assert.deepEqual([catB.solved, catB.tries, catB.pending], [false, 1, 1], 'cat\'s late Accepted is pending to ann');
  assert.equal(seenByAnn.find((r) => r.username === 'cat').marks, 0, 'and does not count in the ranking yet');
  assert.equal(cell(seenByAnn, 'ann', 1).pending, undefined, 'ann sees her own late try');
  assert.equal(cell(seenByAnn, 'ann', 1).tries, 1);
  const seenByCat = C.standings(contest({ freezeMins: 30 }), items, entries, runs, [], { freezeAt: at, self: 'cat' });
  assert.equal(cell(seenByCat, 'cat', 1).solved, true);
  assert.equal(cell(seenByCat, 'ann', 1).pending, 1);
  // No freeze: everything shows (the host, or after the end).
  const all = C.standings(contest({ freezeMins: 30 }), items, entries, runs, []);
  assert.equal(cell(all, 'cat', 1).solved, true);
  assert.equal(cell(all, 'cat', 1).pending, undefined);
});

test('the freeze starts N minutes before the end, only while live and only for fixed-time contests', () => {
  const c = { ...contest({ freezeMins: 30 }), start_time: new Date(T0).toISOString() };
  assert.equal(C.freezeAt(c, T0 + 80 * MIN), null, 'not yet');
  assert.equal(C.freezeAt(c, T0 + 95 * MIN), T0 + 90 * MIN);
  assert.equal(C.freezeAt(c, T0 + 121 * MIN), null, 'lifted at the end');
  assert.equal(C.freezeAt(contest(), T0 + 95 * MIN), null, 'no freeze set');
  const w = contest({ mode: 'window', endTime: new Date(T0 + 24 * 3600000).toISOString(), freezeMins: 30 });
  assert.equal(C.freezeAt(w, T0 + 23.8 * 3600000), null, 'window contests never freeze');
  assert.equal(C.normalizeSettings({ freezeMins: 9999 }).freezeMins, 600);
  assert.equal(C.normalizeSettings({ freezeMins: -4 }).freezeMins, 0);
  assert.equal(C.normalizeSettings({}).freezeMins, 0);
});
