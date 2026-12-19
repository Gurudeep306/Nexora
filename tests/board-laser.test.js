'use strict';
/*
  The board's laser (plan 05 §25, client/src/live/ui/laser.ts): strokes stay
  while the laser keeps moving (5 s here); after the last input everything
  fades together between 1.2 and 1.7 s; Esc clears at once.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'live', 'ui', 'laser.ts')).href);

test('strokes persist while the laser keeps moving, across lifts', async () => {
  const L = await load();
  let s = L.emptyLaser();
  let t = 0;
  // Five seconds of pointing: a stroke, a lift, another stroke…
  for (; t <= 5000; t += 50) {
    s = t % 1000 === 950 ? L.lift(s, t) : L.addPoint(s, (t % 1000) / 1000, 0.5, t);
    assert.equal(L.opacity(s, t), 1, `still bright at ${t} ms`);
  }
  assert.equal(s.strokes.length, 6, 'a new stroke after each lift');
  assert.ok(s.strokes.slice(0, 5).every((x) => x.done));
  assert.equal(s.strokes[5].done, false);
  assert.equal(s.strokes[0].pts.length > 1, true, 'the first stroke is still there');
});

test('all strokes fade together between 1.2 and 1.7 s after the last input', async () => {
  const L = await load();
  let s = L.emptyLaser();
  s = L.addPoint(s, 0.1, 0.1, 0);
  s = L.addPoint(s, 0.2, 0.2, 100);
  s = L.lift(s, 120);
  s = L.addPoint(s, 0.5, 0.5, 400);
  const last = 400;
  assert.equal(L.opacity(s, last + 1200), 1);
  const mid = L.opacity(s, last + 1450);
  assert.ok(mid > 0 && mid < 1, 'fading');
  // Ease in: slow first, fast later.
  assert.ok(1 - L.opacity(s, last + 1325) < L.opacity(s, last + 1325) - L.opacity(s, last + 1575));
  assert.equal(L.opacity(s, last + 1700), 0);
  assert.equal(L.isGone(s, last + 1699), false);
  assert.equal(L.isGone(s, last + 1700), true);
  // The first stroke fades with the second, not 1.7 s after its own lift.
  assert.equal(L.isGone(s, 120 + 1700), false);
  assert.ok(L.opacity(s, 120 + 1700) > 0);
  assert.equal(s.strokes.length, 2);
  // A point after it has gone starts a new session.
  const again = L.addPoint(s, 0.3, 0.3, last + 3000);
  assert.equal(again.strokes.length, 1);
});

test('Esc clears at once; dot only shows the newest point', async () => {
  const L = await load();
  let s = L.addPoint(L.emptyLaser(), 0.1, 0.1, 0);
  s = L.addPoint(s, 0.4, 0.6, 16);
  assert.deepEqual(L.dotOnly(s), [0.4, 0.6, 16]);
  s = L.clearLaser();
  assert.equal(L.opacity(s, 16), 0);
  assert.equal(L.isGone(s, 16), true);
  assert.equal(L.dotOnly(s), null);
});
