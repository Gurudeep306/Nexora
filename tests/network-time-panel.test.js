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

test('one scale over the run, at every width, inside the stage', async () => {
  const { layout } = await src('network/panels/time.ts');
  for (const w of [328, 640]) {
    const p = layout(steps, w);
    assert.ok(p.need <= w, `${p.need} px on a stage of ${w}`);
    assert.equal(new Set(p.steps.map((s) => [s.plot.u, s.plot.x0, s.plot.x1, s.plot.bottom].join())).size, 1);
    assert.ok(Math.abs((p.steps[0].plot.bottom - p.steps[0].plot.top) / p.steps[0].plot.u - 30) < 1e-9, 'the span fills the height');
    for (const s of p.steps) for (const n of s.names) assert.ok(n.x >= 0 && n.x + n.w <= p.w && n.y >= 0);
  }
});

test("a host's earlier states stay, and the new one begins at this step's time", async () => {
  const { layout } = await src('network/panels/time.ts');
  const last = layout(steps, 640).steps[2].plot.states;
  const of = (id) => last.filter((s) => s.id.startsWith(`${id}@`)).map((s) => s.text);
  assert.deepEqual(of('c'), ['CLOSED', 'SYN-SENT', 'ESTABLISHED']);
  assert.deepEqual(of('s'), ['LISTEN', 'SYN-RCVD']);
  assert.equal(last.find((s) => s.id === 'e').event, 'error', 'a moment keeps its colour');
});

test('a shared cable shows its collisions', async () => {
  const { layout } = await src('network/panels/time.ts');
  const p = { id: 't', kind: 'time', span: 20, shared: true, lanes: lanes(), sends: [{ id: 'a', from: 'c', to: 's', at: 0, tt: 5, tp: 5 }, { id: 'b', from: 's', to: 'c', at: 4, tt: 5, tp: 5 }] };
  assert.equal(layout([p], 640).steps[0].plot.clashes.length, 1);
  assert.equal(layout([{ ...p, shared: false }], 640).steps[0].plot.clashes.length, 0);
});
