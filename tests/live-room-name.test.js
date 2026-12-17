'use strict';
/*
  Live rooms have a name the host can change (PATCH /api/live/rooms/:code),
  and "mine" lists how long each room ran and who came (plan 05 §14).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const { startLiveServer, emit, next, sleep } = require('./lane-c3/live-server');

test('room names and recent rooms', async (t) => {
  const { call, signup, connect, stamp } = await startLiveServer(t, 'live-name');
  const ana = await signup('nana');
  const ben = await signup('nben');
  const cal = await signup('ncal');

  const made = await call('POST', '/api/live/rooms', ana, { name: '  Graph   club ', mode: 'video' });
  assert.equal(made.status, 200);
  const code = made.body.room.code;
  assert.equal(made.body.room.name, 'Graph club');
  assert.equal(made.body.room.title, 'Graph club');
  assert.equal(made.body.room.stage, null, 'rooms have no lecture stage');

  // Two people meet in it.
  const a = await connect({ cookie: ana });
  const b = await connect({ cookie: ben });
  assert.equal((await emit(a, 'join', { code })).ok, true);
  assert.equal((await emit(b, 'join', { code })).ok, true);

  await t.test('only the host renames, and everyone inside hears it', async () => {
    assert.equal((await call('PATCH', `/api/live/rooms/${code}`, ben, { name: 'Mine now' })).status, 403);
    assert.equal((await call('PATCH', `/api/live/rooms/${code}`, null, { name: 'x' })).status, 401);
    assert.equal((await call('PATCH', `/api/live/rooms/${code}`, ana, { name: '   ' })).status, 400);
    assert.equal((await call('PATCH', `/api/live/rooms/${code}`, ana, {})).status, 400);
    assert.equal((await call('PATCH', '/api/live/rooms/abc-defg-hij', ana, { name: 'x' })).status, 404);
    const heard = next(b, 'room', (d) => d.name);
    const r = await call('PATCH', `/api/live/rooms/${code}`, ana, { name: 'Shortest paths, together' });
    assert.equal(r.status, 200);
    assert.equal(r.body.room.name, 'Shortest paths, together');
    assert.equal((await heard).name, 'Shortest paths, together');
    assert.equal((await call('GET', `/api/live/rooms/${code}`, ben)).body.room.name, 'Shortest paths, together');
    const long = await call('PATCH', `/api/live/rooms/${code}`, ana, { name: 'x'.repeat(200) });
    assert.equal(long.body.room.name.length, 80);
    await call('PATCH', `/api/live/rooms/${code}`, ana, { name: 'Shortest paths, together' });
  });

  await t.test('recent rooms carry how long they ran and the faces of who came', async () => {
    await sleep(300);
    b.emit('leave');
    await sleep(200);
    let mine = (await call('GET', '/api/live/rooms?mine=recent', ana)).body;
    assert.equal(mine.live, undefined, 'only mine');
    let room = mine.mine.find((r) => r.code === code);
    assert.ok(room, 'the room is in my recent list');
    assert.equal(room.mineHost, true);
    assert.deepEqual(room.faces.map((f) => f.username), [`nben${stamp}`], 'others, not me');
    assert.equal(room.attended, 2);
    assert.ok(room.durationMs >= 300, 'still running: until now');
    // After the room ends, its length stays fixed.
    await sleep(300);
    assert.equal((await call('POST', `/api/live/rooms/${code}/end`, ana)).status, 200);
    const r1 = (await call('GET', '/api/live/rooms?mine=recent', ana)).body.mine.find((r) => r.code === code);
    await sleep(150);
    const r2 = (await call('GET', '/api/live/rooms?mine=recent', ana)).body.mine.find((r) => r.code === code);
    assert.equal(r1.durationMs, r2.durationMs);
    assert.ok(r1.durationMs >= 600, 'the host stayed until the end');
    // Ben sees Ana among the faces; Cal was never there.
    room = (await call('GET', '/api/live/rooms', ben)).body.mine.find((r) => r.code === code);
    assert.deepEqual(room.faces.map((f) => f.username), [`nana${stamp}`]);
    assert.equal(room.mineHost, false);
    mine = (await call('GET', '/api/live/rooms', cal)).body;
    assert.ok(!mine.mine.some((r) => r.code === code));
    assert.ok(Array.isArray(mine.live));
    // An ended room can't be renamed.
    assert.equal((await call('PATCH', `/api/live/rooms/${code}`, ana, { name: 'Again' })).status, 410);
  });
});
