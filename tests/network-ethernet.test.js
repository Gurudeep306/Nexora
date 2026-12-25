'use strict';
/*
  The rules of Ethernet and switches (client/src/motion/network/rules/ethernet.ts)
  against content/gate-notes/_checks/cn/_lib_mac.py on random networks.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/network/rules/ethernet.ts')).href);
const python = (code, input) => {
  const r = spawnSync('python3', ['-c', `import json, sys\nX = json.load(sys.stdin)\n${code}`], { cwd: path.join(root, 'content/gate-notes/_checks/cn'), input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};
const dice = (seed) => {
  let s = seed;
  const next = () => ((s = (s * 1103515245 + 12345) % 2147483648), s / 2147483648);
  return { int: (a, b) => a + Math.floor(next() * (b - a + 1)) };
};
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** A connected network of bridges on LANs, with some spare links. */
function network(r) {
  const [b, l] = [r.int(2, 6), r.int(2, 6)];
  const bridges = {};
  const lans = ['L1'];
  for (let i = 0; i < b; i++) {
    const on = new Set([lans[r.int(0, lans.length - 1)]]);
    for (let k = 0; k < r.int(1, 2); k++) {
      const lan = `L${r.int(1, l)}`;
      on.add(lan);
      if (!lans.includes(lan)) lans.push(lan);
    }
    bridges[`B${i + 1}`] = Object.fromEntries([...on].map((x, k) => [k + 1, x]));
  }
  // The numbers are given in a random order, so the root is anywhere.
  const names = Object.keys(bridges).sort(() => r.int(0, 1) - 0.5);
  return { bridges: Object.fromEntries(Object.keys(bridges).map((x, i) => [names[i], bridges[x]])), hosts: Object.fromEntries(lans.map((x, i) => [`H${i + 1}`, x])) };
}
const PY = `
from _lib_mac import *
def net(x):
    return Network({int(b[1:]): {int(p): l for p, l in ports.items()} for b, ports in x["bridges"].items()}, x["hosts"])
`;

test('the frame: sizes, padding and frames in a second', async () => {
  const E = await load();
  const X = [0, 1, 28, 45, 46, 47, 100, 1499, 1500];
  const want = python('from _lib_mac import frame_bytes\nprint(json.dumps([frame_bytes(x) for x in X]))', X);
  X.forEach((x, i) => {
    const f = E.frame(x);
    assert.deepEqual([f.pad, f.size, f.wire], want[i]);
  });
  assert.equal(Math.floor(E.perSecond(100e6, 28)), 148809);
  assert.throws(() => E.frame(1501));
});

test('an address: one card, a group, everybody', async () => {
  const E = await load();
  assert.deepEqual([E.mac('02:00:00:00:00:0a').kind, E.mac('02:00:00:00:00:0a').local], ['one', true]);
  assert.equal(E.mac('01:00:5e:00:00:fb').kind, 'group');
  assert.equal(E.mac('ff:ff:ff:ff:ff:ff').kind, 'broadcast');
  assert.throws(() => E.mac('192.168.1.1'));
});

test('domains: a hub joins, a switch joins only broadcasts, a router separates both', async () => {
  const E = await load();
  const star = (box) => E.domains({ x: box, a: 'host', b: 'host', c: 'host' }, [['a', 'x'], ['b', 'x'], ['c', 'x']]);
  assert.deepEqual(['hub', 'switch', 'router'].map((b) => [star(b).collisions, star(b).broadcasts]), [[1, 1], [3, 1], [3, 3]]);
});

test('spanning tree: messages, distances and the ports that stay open, on random networks', async () => {
  const E = await load();
  const r = dice(7);
  const X = list(150, () => network(r));
  const want = python(`${PY}
def answer(x):
    n = net(x)
    a, b = n.tree(), n.tree_by_messages()
    assert a == b
    cost, up, live = a
    return [{f"B{k}": v for k, v in cost.items()}, {f"B{k}": v for k, v in up.items()}, sorted(f"B{b}/{p}" for b, p in live)]
print(json.dumps([answer(x) for x in X]))`, X);
  X.forEach((x, i) => {
    const t = E.tree(x);
    assert.deepEqual([t.cost, t.rootPort, [...t.open].sort()], want[i], JSON.stringify(x));
    const home = Object.keys(x.hosts)[0];
    const seen = E.send(x, {}, home, E.ALL, t.open);
    assert.equal(seen.endless, false, 'no frame circles on a tree');
    assert.deepEqual([...seen.lans].sort(), [...new Set(Object.values(x.hosts))].sort(), 'every LAN hears it exactly once');
  });
});

test('the two rules for a tie: the own port with the lower number, or the neighbour with the lower number', async () => {
  const E = await load();
  const net = { bridges: { B1: { 1: 'L1', 2: 'L2' }, B2: { 1: 'L2', 2: 'L3' }, B3: { 1: 'L1', 2: 'L4' }, B4: { 1: 'L4', 2: 'L3' } }, hosts: { A: 'L1' } };
  assert.deepEqual([E.tree(net).rootPort.B4, E.tree(net, 'standard').rootPort.B4], [1, 2]);
});

test('learning: the same tables and the same LANs crossed, frame by frame', async () => {
  const E = await load();
  const r = dice(8);
  const X = list(120, () => {
    const x = network(r);
    const H = Object.keys(x.hosts);
    const t = E.tree(x);
    return { ...x, live: [...t.open], frames: list(8, () => [H[r.int(0, H.length - 1)], H[r.int(0, H.length - 1)]]).filter(([a, b]) => a !== b) };
  });
  const want = python(`${PY}
def answer(x):
    tables, crossed = net(x).learn(x["frames"], {(int(o.split("/")[0][1:]), int(o.split("/")[1])) for o in x["live"]})
    return [{f"B{k}": v for k, v in tables.items()}, [sorted(c) for c in crossed]]
print(json.dumps([answer(x) for x in X]))`, X);
  X.forEach((x, i) => {
    const tables = Object.fromEntries(Object.keys(x.bridges).map((b) => [b, {}]));
    const crossed = x.frames.map(([a, b]) => E.send(x, tables, a, b, new Set(x.live)).lans.sort());
    assert.deepEqual([tables, crossed], want[i]);
  });
});

test('a loop: one broadcast never ends, and with three switches in a full circle it multiplies', async () => {
  const E = await load();
  const two = { bridges: { B1: { 1: 'L1', 2: 'L2' }, B2: { 1: 'L1', 2: 'L2' } }, hosts: { A: 'L1', B: 'L2' } };
  assert.equal(E.send(two, {}, 'A', E.ALL).endless, true);
  assert.equal(E.send(two, {}, 'A', E.ALL, E.tree(two).open).endless, false);
  const three = { bridges: { B1: { 1: 'L1', 2: 'L2' }, B2: { 1: 'L1', 2: 'L2' }, B3: { 1: 'L1', 2: 'L2' } }, hosts: { A: 'L1' } };
  assert.deepEqual(E.storm(three, 'A', 4), [3, 6, 12, 24]);
});

test('switches needed, against building the tree one switch at a time', async () => {
  const E = await load();
  const X = list(60, (i) => [2 + i, 4 + (i % 5) * 4]);
  assert.deepEqual(X.map((x) => E.switchesNeeded(...x)), python('from _lib_mac import switches_needed\nprint(json.dumps([switches_needed(*x) for x in X]))', X));
  assert.equal(E.switchesNeeded(15, 8), 3);
});

test('a router writes both MAC addresses again, a switch none, and the IP addresses stay', async () => {
  const E = await load();
  const hops = E.crossing([{ box: 'host', mac: 'A' }, { box: 'switch', mac: 'S' }, { box: 'router', mac: 'R1', out: 'R2' }, { box: 'host', mac: 'B' }], { from: 'a', to: 'b' });
  assert.deepEqual(hops.map((h) => [h.from, h.to, h.ttl]), [['A', 'R1', 64], ['A', 'R1', 64], ['R2', 'B', 63]]);
  assert.ok(hops.every((h) => h.ipFrom === 'a' && h.ipTo === 'b'));
});

test('VLANs: each one behaves like a network of its own on the same switches', async () => {
  const E = await load();
  const r = dice(9);
  const X = list(80, () => {
    const switches = list(r.int(1, 4), (i) => `S${i + 1}`);
    const hosts = Object.fromEntries(list(r.int(3, 8), (i) => [`H${i + 1}`, { on: switches[r.int(0, switches.length - 1)], vlan: 10 * r.int(1, 3) }]));
    const H = Object.keys(hosts);
    return { switches, hosts, frames: list(8, () => [H[r.int(0, H.length - 1)], r.int(0, 3) ? H[r.int(0, H.length - 1)] : E.ALL]).filter(([a, b]) => a !== b) };
  });
  // One set of old bridges for each VLAN: a LAN for each host, and one between neighbours.
  const want = python(`${PY}
def answer(x):
    of = {h: v["vlan"] for h, v in x["hosts"].items()}
    out = [None] * len(x["frames"])
    for vlan in set(of.values()):
        mine = [h for h in of if of[h] == vlan]
        bridges = {}
        for i, s in enumerate(x["switches"]):
            lans = [h for h in mine if x["hosts"][h]["on"] == s] + ([f"T{i}"] if i else []) + ([f"T{i + 1}"] if i + 1 < len(x["switches"]) else [])
            bridges[i + 1] = dict(enumerate(lans, 1))
        frames = [(k, a, b) for k, (a, b) in enumerate(x["frames"]) if of[a] == vlan]
        # A host of another VLAN is a stranger here: the frame is flooded.
        _, crossed = Network(bridges, {h: h for h in mine}).learn([(a, b if of.get(b) == vlan else "everyone") for _, a, b in frames], {(b, p) for b in bridges for p in bridges[b]})
        for (k, a, _), lans in zip(frames, crossed):
            out[k] = sorted(l for l in lans if l in mine and l != a)
    return out
print(json.dumps([answer(x) for x in X]))`, X);
  X.forEach((x, i) => {
    const tables = {};
    const got = x.frames.map(([a, b]) => E.vlanSend(x, tables, a, b).flatMap((s) => s.hosts).sort());
    assert.deepEqual(got, want[i], JSON.stringify(x));
  });
});
