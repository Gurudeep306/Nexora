'use strict';
// Computer Networks: the engines of the end-to-end journey and of the HTTP time drawings agree with the lessons' own
// Python engines (content/gate-notes/_checks/cn/_libjourney.py and _libapp.py), byte for byte and message for message.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/network', f)).href);

const python = (body) => {
  const r = spawnSync('python3', ['-B', '-c', `import json, sys\nsys.path.insert(0, "content/gate-notes/_checks/cn")\n${body}`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};

test('every frame of the journey is the same, byte for byte, for pages of several sizes', async () => {
  const { journey, hex } = await load('rules/journey.ts');
  const sizes = [1, 500, 1365, 1366, 3000, 9000];
  const want = python(`
import _libjourney as j
raws = []
real = j.open_frame
def spy(raw):
    raws.append(raw.hex())
    return real(raw)
j.open_frame = spy
out = []
for size in ${JSON.stringify(sizes)}:
    raws.clear()
    rows, _ = j.journey(size)
    out.append([[r["step"], r["from"], r["to"], r["says"], h] for r, h in zip(rows, raws)])
print(json.dumps(out))`);
  sizes.forEach((size, i) => assert.deepEqual(journey(size).map((s) => [s.stage, s.from, s.to, s.says, hex(s.raw)]), want[i], `page of ${size} bytes`));
});

test('a router changes the MAC addresses, the TTL and the header checksum; only NAT touches addresses and ports', async () => {
  const { journey, changed } = await load('rules/journey.ts');
  const all = journey();
  let hops = 0;
  all.forEach((now, i) => {
    const got = changed(all[i - 1], now);
    if (!got.length) return;
    hops++;
    const nat = now.from !== 'home' ? [] : now.to === 'laptop' ? ['dst', 'dport', 'check'] : ['src', 'sport', 'check'];
    assert.deepEqual([...got].sort(), ['dmac', 'smac', 'ttl', 'sum', ...nat].sort());
  });
  assert.equal(hops, 37);
  assert.deepEqual(all.at(-1).nat.map((r) => [r.proto, r.insidePort, r.publicPort]), [['UDP', 51000, 40001], ['TCP', 52000, 40002]]);
});

test('damage is noticed, a packet without a NAT line is dropped, and so is one whose TTL has run out', async () => {
  const { journey, openFrame, natIn, routed } = await load('rules/journey.ts');
  const syn = journey().find((s) => s.says === 'SYN').raw;
  for (let at = 0; at < syn.length; at++) assert.throws(() => openFrame(syn.map((b, i) => (i === at ? b ^ 4 : b))), /frame check/);
  let p = syn.slice(14, 14 + 44);
  assert.throws(() => natIn(p, []), /NAT/);
  assert.throws(() => { for (;;) p = routed(p); }, /TTL/);
});

test('the time of a page: the run, the formula and the second engine agree', async () => {
  const { fetchPage, formula } = await load('rules/http.ts');
  const cases = [];
  for (let n = 0; n <= 14; n++) for (let k = 1; k <= 6; k++) for (const [p, pipe] of [[false, false], [true, false], ...(k === 1 ? [[true, true]] : [])]) cases.push([n, p, k, pipe]);
  const want = python(`
from _libapp import fetch
out = []
for n, p, k, pipe in json.loads('${JSON.stringify(cases)}'):
    t, c, r, _ = fetch(n, p, k, pipe)
    out.append([float(t), c, r])
print(json.dumps(out))`);
  cases.forEach(([objects, persistent, connections, pipelining], i) => {
    const f = { objects, persistent, connections, pipelining, dns: 0 };
    const run = fetchPage(f);
    assert.deepEqual([run.time, run.opened, run.requests], want[i], JSON.stringify(f));
    for (const dns of [0, 3]) assert.equal(formula({ ...f, dns }).time, fetchPage({ ...f, dns }).time, JSON.stringify(f));
    // One lane never holds two connections at once, and no answer leaves before its request has arrived.
    for (let j = 0; j < run.messages.length; j += 2) assert.equal(run.messages[j].arrives, run.messages[j + 1].leaves);
    assert.equal(run.time, Math.max(...run.messages.filter((m) => m.says.startsWith('200')).map((m) => m.arrives)));
  });
});

test('GATE 2023: 9 RTT with five parallel connections, 6 with pipelining', async () => {
  const { fetchPage } = await load('rules/http.ts');
  assert.equal(fetchPage({ objects: 10, persistent: false, connections: 5, pipelining: false, dns: 3 }).time, 9);
  assert.equal(fetchPage({ objects: 10, persistent: true, connections: 1, pipelining: true, dns: 3 }).time, 6);
});
