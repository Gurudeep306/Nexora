'use strict';
/*
  The board's laser (plan 05 §25): points pass on to the others in the room
  as they are drawn, are checked and capped, never stored, and lecture
  watchers can't point.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const { startLiveServer, emit, next, collect, sleep } = require('./lane-c3/live-server');
const { cleanLaser } = require('../src/live/signal');

test('laser points are checked', () => {
  assert.deepEqual(cleanLaser([[0.5, 0.25, 0], [0.123456, 1, 16]]), [[0.5, 0.25, 0], [0.1235, 1, 16]]);
  assert.equal(cleanLaser([]), null);
  assert.equal(cleanLaser('x'), null);
  assert.equal(cleanLaser([[1.5, 0, 0]]), null, 'off the page');
  assert.equal(cleanLaser([[0.5, 0.5]]), null);
  assert.equal(cleanLaser([[0.5, 0.5, -1]]), null);
  assert.equal(cleanLaser(Array.from({ length: 65 }, () => [0, 0, 0])), null, 'at most 64 points a message');
});

test('the laser in a room', async (t) => {
  const { call, signup, connect } = await startLiveServer(t, 'live-board');
  const ana = await signup('bana');
  const ben = await signup('bben');
  const code = (await call('POST', '/api/live/rooms', ana, { name: 'Board' })).body.room.code;
  const a = await connect({ cookie: ana });
  const b = await connect({ cookie: ben });
  const aj = await emit(a, 'join', { code });
  await emit(b, 'join', { code });

  await t.test('points reach the others, not the sender', async () => {
    const got = next(b, 'laser');
    const self = collect(a, 'laser', 400);
    a.emit('laser', { page: 2, stroke: 's1', pts: [[0.1, 0.2, 0], [0.15, 0.22, 16]] });
    const ev = await got;
    assert.equal(ev.peerId, aj.self.peerId);
    assert.equal(ev.page, 2);
    assert.equal(ev.stroke, 's1');
    assert.deepEqual(ev.pts, [[0.1, 0.2, 0], [0.15, 0.22, 16]]);
    assert.equal(ev.end, false);
    assert.deepEqual(await self, []);
    const clear = next(b, 'laser', (d) => d.clear);
    a.emit('laser', { clear: true });
    assert.equal((await clear).peerId, aj.self.peerId);
    // Bad points are dropped.
    const bad = collect(b, 'laser', 400);
    a.emit('laser', { pts: [[2, 2, 2]] });
    assert.deepEqual(await bad, []);
  });

  await t.test('a socket cannot flood the laser', async () => {
    await sleep(1100);
    const got = collect(b, 'laser', 600);
    for (let i = 0; i < 150; i++) a.emit('laser', { pts: [[0.5, 0.5, i]] });
    assert.equal((await got).length, 60, 'at most 60 a second');
  });

  await t.test('lecture watchers cannot point', async () => {
    const lec = (await call('POST', '/api/live/rooms', ana, { kind: 'lecture' })).body.room.code;
    const t1 = await connect({ cookie: ana });
    const v1 = await connect({ cookie: ben });
    await emit(t1, 'join', { code: lec });
    await emit(v1, 'join', { code: lec });
    const none = collect(t1, 'laser', 400);
    v1.emit('laser', { pts: [[0.5, 0.5, 0]] });
    assert.deepEqual(await none, []);
    const seen = next(v1, 'laser');
    t1.emit('laser', { pts: [[0.5, 0.5, 0]], end: true });
    assert.equal((await seen).end, true, 'the teacher points for everyone');
  });
});
