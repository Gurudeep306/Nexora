'use strict';
/*
  A lecture opens in "prelive" and only its teacher takes it live
  (POST /api/live/rooms/:code/golive, plan 05 §22). Viewers may come in
  before and after, and still send no media until the teacher lets them speak.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const { startLiveServer, emit, next } = require('./lane-c3/live-server');

test('a lecture goes live only by its teacher', async (t) => {
  const { call, signup, connect } = await startLiveServer(t, 'live-golive');
  const teacher = await signup('gteach');
  const viewer = await signup('gview');

  const room = (await call('POST', '/api/live/rooms', teacher, { kind: 'lecture', name: 'Paging, live' })).body.room;
  assert.equal(room.kind, 'lecture');
  assert.equal(room.stage, 'prelive');
  assert.equal(room.liveAt, null);
  const plain = (await call('POST', '/api/live/rooms', teacher, { name: 'A room' })).body.room;
  assert.equal((await call('POST', `/api/live/rooms/${plain.code}/golive`, teacher)).status, 400, 'only lectures go live');

  const tch = await connect({ cookie: teacher });
  const v = await connect({ cookie: viewer });
  assert.equal((await emit(tch, 'join', { code: room.code })).ok, true);
  const vJoin = await emit(v, 'join', { code: room.code });
  assert.equal(vJoin.ok, true, 'viewers come in before it starts');
  assert.equal(vJoin.self.role, 'viewer');
  assert.equal(vJoin.room.stage, 'prelive');

  await t.test('only the teacher can go live', async () => {
    assert.equal((await call('POST', `/api/live/rooms/${room.code}/golive`, viewer)).status, 403);
    assert.equal((await call('POST', `/api/live/rooms/${room.code}/golive`, null)).status, 401);
    assert.equal((await call('GET', `/api/live/rooms/${room.code}`, viewer)).body.room.stage, 'prelive');
    const heard = next(v, 'room', (d) => d.stage);
    const r = await call('POST', `/api/live/rooms/${room.code}/golive`, teacher);
    assert.equal(r.status, 200);
    assert.equal(r.body.room.stage, 'live');
    assert.ok(r.body.room.liveAt > 0);
    const ev = await heard;
    assert.equal(ev.stage, 'live');
    assert.equal(ev.liveAt, r.body.room.liveAt);
    // Going live twice keeps the first time.
    const again = await call('POST', `/api/live/rooms/${room.code}/golive`, teacher);
    assert.equal(again.body.room.liveAt, r.body.room.liveAt);
    assert.equal((await call('GET', `/api/live/rooms/${room.code}`, viewer)).body.room.stage, 'live');
  });

  await t.test('viewers still send no media until let speak', async () => {
    const st = next(tch, 'peer-state', (d) => d.peerId === vJoin.self.peerId);
    v.emit('state', { mic: true, cam: true, screens: [{ id: 's1', label: 'Screen' }] });
    const got = await st;
    assert.equal(got.mic, false);
    assert.equal(got.cam, false);
    assert.deepEqual(got.screens, []);
    // Let speak: now the mic counts.
    const role = next(v, 'peer-role', (d) => d.peerId === vJoin.self.peerId);
    tch.emit('speaker', { username: vJoin.self.username, on: true });
    assert.equal((await role).role, 'member');
    const st2 = next(tch, 'peer-state', (d) => d.peerId === vJoin.self.peerId && d.mic);
    v.emit('state', { mic: true });
    assert.equal((await st2).mic, true);
  });

  await t.test('an ended lecture says so and cannot go live', async () => {
    assert.equal((await call('POST', `/api/live/rooms/${room.code}/end`, teacher)).status, 200);
    assert.equal((await call('GET', `/api/live/rooms/${room.code}`, viewer)).body.room.stage, 'ended');
    assert.equal((await call('POST', `/api/live/rooms/${room.code}/golive`, teacher)).status, 410);
  });
});
