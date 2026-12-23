'use strict';
/* The `time` panel of the networks course (client/src/motion/network/panels/time.ts): one scale for a run, words inside, host states kept over the steps. */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const src = (rel) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', rel)).href);

const lanes = (c, s) => [{ id: 'c', name: 'Laptop', x: 0, note: c }, { id: 's', name: 'Web server', x: 1, note: s }];
const sends = [
  { id: 'syn', from: 'c', to: 's', at: 2, tt: 0, tp: 10, name: 'SYN, seq 100' },
  { id: 'both', from: 's', to: 'c', at: 13, tt: 0, tp: 10, name: 'SYN+ACK, ack 101' },
];
const steps = [
  { id: 't', kind: 'time', span: 30, unit: 'ms', lanes: lanes('CLOSED', 'LISTEN'), sends, now: 0 },
  { id: 't', kind: 'time', span: 30, unit: 'ms', lanes: lanes('SYN-SENT', 'LISTEN'), sends, now: 12 },
  { id: 't', kind: 'time', span: 30, unit: 'ms', lanes: lanes('ESTABLISHED', 'SYN-RCVD'), sends, now: 23, moments: [{ id: 'e', lane: 's', at: 27, label: 'timer', side: 'right', tone: 'bad' }] },
];

const at = (items, id) => items.find((x) => x.id === id);

test('one scale over the run, at every width, inside the stage', async () => {
  const { layout } = await src('network/panels/time.ts');
  for (const w of [238, 328, 640]) {
    const p = layout(steps.map((s) => (w === 238 ? { ...s, lanes: s.lanes.map(({ note, ...l }) => l) } : s)), w);
    assert.ok(p.need <= w, `${p.need} px on a stage of ${w}`);
    assert.equal(new Set(p.steps.map((s) => [at(s, 't.life.c').d, at(s, 't.life.s').d, at(s, 't.send.syn').d].join())).size, 1, 'nothing moves but the clock');
    for (const s of p.steps) for (const x of s) if (x.k === 'rect') assert.ok(x.x >= 0 && x.x + x.w <= p.need && x.y >= 0);
  }
});

test('the clock is a window that grows evenly with time, and clips what travels', async () => {
  const { layout } = await src('network/panels/time.ts');
  const p = layout(steps, 640);
  const [a, b, c] = p.steps.map((s) => at(s, 't.clock').h);
  assert.ok(Math.abs((b - a) / 12 - (c - b) / 11) < 1e-9);
  assert.equal(at(p.steps[0], 't.send.syn').clip, 't.clock');
  assert.ok(!at(p.steps[0], 't.send.syn.name') && at(p.steps[1], 't.send.syn.name'), 'a name comes when the clock has passed it');
  assert.equal(at(layout([{ ...steps[0], now: undefined }], 640).steps[0], 't.now'), undefined, 'without a clock everything is seen');
});

test("a host's earlier states stay, and the new one begins at this step's time", async () => {
  const { layout } = await src('network/panels/time.ts');
  const last = layout([...steps, { ...steps[2], now: 29 }], 640).steps[3];
  const of = (id) => last.filter((s) => s.k === 'text' && s.id.startsWith(`t.state.${id}@`)).map((s) => [s.t, s.cls]);
  assert.deepEqual(of('c'), [['CLOSED', 'nt-state-old'], ['SYN-SENT', 'nt-state-old'], ['ESTABLISHED', 'nt-state']]);
  assert.deepEqual(of('s'), [['LISTEN', 'nt-state-old'], ['SYN-RCVD', 'nt-state']]);
  assert.equal(at(last, 't.state.e').tone, 'bad', 'a moment keeps its colour');
});

test('a shared cable shows its collisions', async () => {
  const { layout } = await src('network/panels/time.ts');
  const p = { id: 't', kind: 'time', span: 20, shared: true, lanes: lanes(), sends: [{ id: 'a', from: 'c', to: 's', at: 0, tt: 5, tp: 5 }, { id: 'b', from: 's', to: 'c', at: 4, tt: 5, tp: 5 }] };
  const hatched = (q) => layout([q], 640).steps[0].filter((x) => x.cls === 'nt-hatch').length;
  assert.equal(hatched(p), 1);
  assert.equal(hatched({ ...p, shared: false }), 0);
});
