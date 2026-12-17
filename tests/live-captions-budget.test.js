'use strict';
/*
  Live captions and the recording sign (plan 05 §20.3–§20.4): a speaker sends
  their own captions; they reach only that room, are never stored, can't
  flood it, and watchers in a lecture can't send any until let speak.
  Everyone, late joiners too, sees who is recording, and when it is paused.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const { startLiveServer, emit, next, collect, sleep } = require('./helpers/live-server');

test('captions and the recording sign', async (t) => {
  const { call, signup, connect } = await startLiveServer(t, 'live-captions');
  const ana = await signup('cana');
  const ben = await signup('cben');
  const cal = await signup('ccal');
  const code = (await call('POST', '/api/live/rooms', ana, { name: 'Caption room' })).body.room.code;
  const other = (await call('POST', '/api/live/rooms', cal, { name: 'Elsewhere' })).body.room.code;
  const a = await connect({ cookie: ana });
  const b = await connect({ cookie: ben });
  const c = await connect({ cookie: cal });
  const aj = await emit(a, 'join', { code });
  await emit(b, 'join', { code });
  await emit(c, 'join', { code: other });

  await t.test('a speaker with the mic on captions; only that room hears it', async () => {
    // Mic off: nothing is sent.
    const quiet = collect(b, 'caption', 300);
    a.emit('caption', { text: 'hello' });
    assert.deepEqual(await quiet, []);
    a.emit('state', { mic: true });
    await sleep(100);
    const got = next(b, 'caption');
    const elsewhere = collect(c, 'caption', 400);
    a.emit('caption', { text: '  so   the invariant is  ', final: true });
    const cap = await got;
    assert.equal(cap.peerId, aj.self.peerId);
    assert.equal(cap.text, 'so the invariant is');
    assert.equal(cap.final, true);
    assert.ok(cap.name);
    assert.deepEqual(await elsewhere, [], 'another room hears nothing');
    const long = next(b, 'caption');
    a.emit('caption', { text: 'x'.repeat(1000) });
    assert.equal((await long).text.length, 300);
  });

  await t.test('a socket cannot flood captions', async () => {
    await sleep(10_100); // a fresh budget window
    const got = collect(b, 'caption', 800);
    for (let i = 0; i < 80; i++) a.emit('caption', { text: `line ${i}` });
    const lines = await got;
    assert.equal(lines.length, 30, 'at most 30 in 10 seconds');
  });

  await t.test('in a lecture, watchers send no captions until let speak', async () => {
    const lec = (await call('POST', '/api/live/rooms', ana, { kind: 'lecture', name: 'Lecture' })).body.room.code;
    const t1 = await connect({ cookie: ana });
    const v1 = await connect({ cookie: ben });
    await emit(t1, 'join', { code: lec });
    const vj = await emit(v1, 'join', { code: lec });
    assert.equal(vj.self.role, 'viewer');
    v1.emit('state', { mic: true });
    const none = collect(t1, 'caption', 400);
    v1.emit('caption', { text: 'can you hear me' });
    assert.deepEqual(await none, []);
    const role = next(v1, 'peer-role', (d) => d.peerId === vj.self.peerId);
    t1.emit('speaker', { username: vj.self.username, on: true });
    await role;
    v1.emit('state', { mic: true });
    await sleep(100);
    const heard = next(t1, 'caption');
    v1.emit('caption', { text: 'now I can' });
    assert.equal((await heard).text, 'now I can');
  });

  await t.test('everyone sees who records, paused or not, late joiners too', async () => {
    const seen = next(b, 'recording');
    a.emit('recording', { on: true });
    const r = await seen;
    assert.equal(r.on, true);
    assert.equal(r.paused, false);
    const paused = next(b, 'recording', (d) => d.paused);
    a.emit('recording', { on: true, paused: true });
    assert.equal((await paused).on, true);
    const late = await connect({ cookie: cal });
    const lj = await emit(late, 'join', { code });
    const host = lj.peers.find((p) => p.peerId === aj.self.peerId);
    assert.equal(host.recording, true);
    assert.equal(host.recordingPaused, true);
    const stop = next(late, 'recording', (d) => d.on === false);
    a.emit('recording', { on: false, paused: true });
    assert.equal((await stop).paused, false);
  });
});
