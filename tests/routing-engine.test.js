'use strict';
// Routing: the engine behind the figures agrees with the lessons' Python tools, and the claims the lessons make hold.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const engine = () => import(pathToFileURL(path.join(root, 'client/src/motion/network/routing/engine.ts')).href);

/** Connected networks, the same ones on every run. */
function invented(count) {
  let seed = 7;
  const r = (n) => (seed = (seed * 48271) % 2147483647) % n;
  return Array.from({ length: count }, () => {
    const names = 'ABCDEFG'.slice(0, 3 + r(5));
    const lines = [];
    for (let i = 1; i < names.length; i++) {
      const up = r(i);
      for (let j = 0; j < i; j++) if (j === up || r(10) < 3) lines.push(`${names[j]} ${names[i]} ${1 + r(9)}`);
    }
    return lines;
  });
}

test('the figures and the check scripts use one truth: costs, rounds, unused links and floods agree', async () => {
  const E = await engine();
  const nets = invented(120);
  const py = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/cn")
from _routing import INF, Net
n = lambda x: None if x == INF else x
out = []
for lines in json.load(sys.stdin):
    g = Net(",".join(lines)); d = g.dist(); v = g.first(); rounds = [v]
    for _ in range(8): v = g.round(v); rounds.append(v)
    a, b = lines[0].split()[:2]; cut = g.but(a, b); w = {r: dict(t) for r, t in v.items()}; bad = []
    # The two ends drop what they had through the lost link: one min over what their neighbours last said.
    old = w; w = {r: ({t: 0 if t == r else min((cut.c(r, x) + old[x][t] for x in cut.adj(r)), default=INF) for t in g.nodes} if r in (a, b) else old[r]) for r in g.nodes}
    for _ in range(6): w = cut.round(w, 16); bad.append(w)
    out.append({"dist": {x: {y: d[x, y] for y in g.nodes} for x in g.nodes}, "rounds": [{r: {t: n(c) for t, c in row.items()} for r, row in v.items()} for v in rounds],
        "bad": [{r: {t: n(c) for t, c in row.items()} for r, row in v.items()} for v in bad],
        "unused": sorted("".join(sorted(l)) for l in g.unused()), "once": g.flood("A"), "ttl": g.flood("A", False, 4)})
print(json.dumps(out))`;
  const r = spawnSync('python3', ['-B', '-c', py], { cwd: root, input: JSON.stringify(nets), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const plain = (s) => Object.fromEntries(Object.entries(s.table).map(([k, row]) => [k, Object.fromEntries(Object.entries(row).map(([d, x]) => [d, x.cost === Infinity ? null : x.cost]))]));
  JSON.parse(r.stdout).forEach((want, i) => {
    const net = E.readNet(nets[i]), at = nets[i].join(', ');
    for (const x of net.nodes) {
      assert.deepEqual(E.distances(net, x), want.dist[x], at);
      const hops = E.nextHops(net, x);
      for (const y of net.nodes) if (x !== y) assert.equal(net.links.find((l) => l.includes(x) && l.includes(hops[y]))[2] + want.dist[hops[y]][y], want.dist[x][y], at);
    }
    let s = E.dvStart(net);
    want.rounds.forEach((v, k) => {
      if (k) s = E.dvSend(s);
      assert.deepEqual(plain(s), v, `round ${k} of ${at}`);
    });
    const [a, b] = net.links[0];
    s = E.dvChange({ ...s, limit: 16 }, E.without(net, a, b));
    if (Math.max(...Object.values(want.dist).flatMap(Object.values)) < 16)
      want.bad.forEach((v, k) => assert.deepEqual(plain((s = E.dvSend(s))), v, `round ${k + 1} after ${a}-${b} is lost in ${at}`));
    assert.deepEqual(E.unusedLinks(net).map(([p, q]) => [p, q].sort().join('')).sort(), want.unused, at);
    assert.deepEqual(E.flood(net, 'A', { once: true }).map((h) => h.sent.length), want.once, at);
    assert.deepEqual(E.flood(net, 'A', { once: false, ttl: 4 }).map((h) => h.sent.length), want.ttl, at);
  });
});

test('a lost link: plain distance vector counts up, split horizon cures two routers and not a triangle', async () => {
  const E = await engine();
  const lose = (lines, a, b, horizon) => {
    const net = E.readNet(lines);
    const calm = E.dvRun(E.dvStart(net, { horizon, limit: 16 })).at(-1);
    return E.dvRun(E.dvChange(calm, E.without(net, a, b)));
  };
  const line = ['A B', 'B C'];
  const plain = lose(line, 'B', 'C', 'none').map((s) => s.table.A.C.cost);
  assert.ok(plain.length > 10 && plain.at(-1) === Infinity, plain.join(' '));
  for (const h of ['split', 'poison']) assert.equal(lose(line, 'B', 'C', h).length, 2, `${h}: one round and it is over`);
  const triangle = ['A B', 'A C', 'B C', 'C D'];
  for (const h of ['split', 'poison']) {
    const costs = lose(triangle, 'C', 'D', h).map((s) => s.table.A.D.cost);
    assert.ok(costs.some((c) => c > 4 && c < Infinity), `${h}: ${costs.join(' ')}`);
  }
});

test('input a student types is read, or refused with a sentence', async () => {
  const E = await engine();
  assert.deepEqual(E.readNet([' B A 4 ', 'B C']), { nodes: ['A', 'B', 'C'], links: [['B', 'A', 4], ['B', 'C', 1]] });
  for (const [lines, say] of [[['A A 1'], /itself/], [['A B 0'], /1 to 99/], [['A B', 'B A 2'], /twice/], [['A B x'], /1 to 99/], [['7 B'], /router name/], [[], /at least one/]]) assert.throws(() => E.readNet(lines), say);
});

test('every routing figure fits a phone and a page, gives a reason for each step, and moves cleanly', async () => {
  const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
  const { midframes, rest } = require('./helpers/motion-check');
  const [P, S, V, L, C, R] = await Promise.all(['network/routing/pictures.ts', 'compiler/spec.ts', 'compiler/view.ts', 'layout.ts', 'choreo.ts', 'route.ts'].map(load));
  const four = { nets: [{ name: 'Four', lines: ['A B 1', 'A C 5', 'B C 2', 'C D 1'] }], at: { A: [0, 0], B: [1.6, 0], C: [0, 1.2], D: [1.6, 1.2] }, from: 'A', to: 'D', lost: ['C', 'D'] };
  const five = { nets: [{ name: 'Five', lines: ['A B 2', 'A C 5', 'B C 1', 'B D 7', 'C D 3', 'D E 1'] }], at: { A: [0, 0], B: [1.6, 0], C: [0, 1.2], D: [1.6, 1.2], E: [1.6, 2.4] }, from: 'A', to: 'E', lost: ['D', 'E'] };
  const six = { nets: [{ name: 'Six', lines: ['R1 R2 6', 'R1 R3 3', 'R2 R3 2', 'R2 R4 7', 'R3 R5 9', 'R4 R5 1', 'R4 R6 8', 'R5 R6 4'] }], at: { R1: [0, 0], R2: [1.6, 0], R3: [0, 1.2], R4: [1.6, 1.2], R5: [0, 2.4], R6: [1.6, 2.4] } };
  const line = { nets: [{ name: 'Line', lines: ['A B', 'B C'] }], to: 'C', lost: ['B', 'C'] };
  const update = { router: 'R', links: { X: 3, Y: 2, Z: 5 }, said: { X: { P: 7, Q: 4 }, Y: { P: 6, Q: 6 }, Z: { P: 5, Q: 8 } } };
  const three = { nets: [{ name: 'Three', lines: ['X Y 4', 'Y Z 1', 'X Z 50'] }], at: { X: [0.8, 0], Y: [0, 1], Z: [1.6, 1] }, to: 'X', link: ['X', 'Y'], costs: [1, 60] };
  const cases = { change: [three], first: [{}], race: [{ ...four, lost: ['B', 'C'] }, { ...five, lost: ['D', 'E'] }], inside: [{}], paths: [four, five], journey: [four], rounds: [four, five], map: [four, five], loss: [line, four, five], dijkstra: [five, six], flood: [five, six], forward: [five, six], idle: [six], update: [update] };
  assert.deepEqual(Object.keys(cases).sort(), Object.keys(P.views).sort(), 'every view is drawn here');
  for (const [name, all] of Object.entries(cases))
    for (const data of all)
      for (const input of V.offered(P.views[name].controls?.(data) ?? [])) {
        const l = P.views[name].make(data, input);
        const bad = S.lessonProblems(l);
        for (const w of [S.PHONE, 640]) bad.push(...rest({ L, C, R }, l.frames, w, name, { foresight: true }), ...midframes({ L, C, R }, l.frames, w, name, { foresight: true, ink: true }));
        assert.deepEqual(bad.slice(0, 5), [], `${name} with ${JSON.stringify(input)}`);
      }
});
