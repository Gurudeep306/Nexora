'use strict';
/*
  Raised hands queue in the order they went up; raising again goes to the
  back; a hand lowers itself after its owner has spoken 3 s, and only the
  owner's own "spoke" counts (plan 05 §20.2).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const { startLiveServer, emit, next, collect, sleep } = require('./lane-c3/live-server');
const { handQueue } = require('../src/live/signal');

test('handQueue orders by the time each hand went up', () => {
  const s = { peers: new Map([['a', { peerId: 'a', hand: true, raisedAt: 30 }], ['b', { peerId: 'b', hand: true, raisedAt: 10 }], ['c', { peerId: 'c', hand: false, raisedAt: 5 }], ['d', { peerId: 'd', hand: true, raisedAt: 20 }]]) };
  assert.deepEqual(handQueue(s).map((x) => x.peerId), ['b', 'd', 'a']);
});

test('hands in a room', async (t) => {
  const { call, signup, connect } = await startLiveServer(t, 'live-hands');
  const host = await signup('hhost');
  const ben = await signup('hben');
  const cal = await signup('hcal');
  const code = (await call('POST', '/api/live/rooms', host, { name: 'Hands' })).body.room.code;
  const h = await connect({ cookie: host });
  const b = await connect({ cookie: ben });
  const c = await connect({ cookie: cal });
  await emit(h, 'join', { code });
  const bj = await emit(b, 'join', { code });
  const cj = await emit(c, 'join', { code });
  const B = bj.self.peerId;
  const C = cj.self.peerId;
  const raise = async (s, up, peerId) => {
    const ev = next(h, 'hand', (d) => d.peerId === peerId && d.up === up);
    s.emit('hand', { up });
    return ev;
  };

  await t.test('first up, first in the queue; raising again goes to the back', async () => {
    const one = await raise(b, true, B);
    assert.ok(one.raisedAt > 0);
    assert.deepEqual(one.queue.map((x) => x.peerId), [B]);
    await sleep(15);
    const two = await raise(c, true, C);
    assert.deepEqual(two.queue.map((x) => x.peerId), [B, C]);
    // Raising an already-raised hand keeps its place.
    const same = await raise(b, true, B);
    assert.equal(same.raisedAt, one.raisedAt);
    assert.deepEqual(same.queue.map((x) => x.peerId), [B, C]);
    const down = await raise(b, false, B);
    assert.equal(down.raisedAt, null);
    assert.deepEqual(down.queue.map((x) => x.peerId), [C]);
    await sleep(15);
    const back = await raise(b, true, B);
    assert.deepEqual(back.queue.map((x) => x.peerId), [C, B]);
    // A newcomer sees the order.
    const d = await connect({ cookie: host });
    const dj = await emit(d, 'join', { code });
    const seen = dj.peers.filter((p) => p.hand).sort((x, y) => x.raisedAt - y.raisedAt).map((p) => p.peerId);
    assert.deepEqual(seen, [C, B]);
    d.emit('leave');
  });

  await t.test('a hand lowers itself after its owner has spoken 3 s; nobody else can lower it that way', async () => {
    // Cal's hand has been up a while; Cal has the mic on and speaks.
    await sleep(3000);
    c.emit('state', { mic: true });
    await sleep(100);
    // Too little speaking: nothing.
    const early = collect(h, 'hand:auto-lower', 400);
    c.emit('spoke', { ms: 1200 });
    assert.deepEqual(await early, []);
    // Ben claims to have spoken, but his mic is off: nothing.
    const none = collect(h, 'hand:auto-lower', 400);
    b.emit('spoke', { ms: 5000 });
    assert.deepEqual(await none, []);
    const auto = next(h, 'hand:auto-lower');
    const hand = next(h, 'hand', (d) => d.peerId === C && d.up === false);
    c.emit('spoke', { ms: 3200 });
    assert.equal((await auto).peerId, C);
    const ev = await hand;
    assert.equal(ev.auto, true);
    assert.deepEqual(ev.queue.map((x) => x.peerId), [B]);
  });

  await t.test('a hand just raised cannot claim 3 s of speaking', async () => {
    b.emit('state', { mic: true });
    await raise(b, false, B);
    await raise(b, true, B);
    const none = collect(h, 'hand:auto-lower', 400);
    b.emit('spoke', { ms: 4000 });
    assert.deepEqual(await none, []);
  });
});
