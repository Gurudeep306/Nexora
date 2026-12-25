'use strict';
// Routing: the engine behind the figures agrees with the lessons' Python tools, and the claims the lessons make hold.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const engine = () => import(pathToFileURL(path.join(root, 'client/src/motion/network/rules/routing.ts')).href);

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
from _lib_routing import INF, Net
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

/** Every figure file of the chapter, and the views no file uses yet with data of their own. */
const DATA = {
  four: { nets: [{ name: 'Four', lines: ['A B 1', 'A C 5', 'B C 2', 'C D 1'] }], from: 'A', to: 'D', lost: ['C', 'D'] },
  five: { nets: [{ name: 'Five', lines: ['A B 2', 'A C 5', 'B C 1', 'B D 7', 'C D 3', 'D E 1'] }], from: 'A', to: 'E', lost: ['D', 'E'] },
  course: { world: true, from: 'Home', to: 'Web', lost: ['R2', 'Web'] },
  line: { nets: [{ name: 'Line', lines: ['A B', 'B C'] }], to: 'C', lost: ['B', 'C'] },
  change: { nets: [{ name: 'Three', lines: ['X Y 4', 'Y Z 1', 'X Z 50'] }], to: 'X', link: ['X', 'Y'], costs: [1, 60] },
  trace: { nets: [{ name: 'T', lines: ['A B', 'B C', 'C D'] }], from: 'A', to: 'D', next: { A: 'B', B: 'C', C: 'B' }, ttl: 5 },
  lan: { routers: 5 },
  best: { sizes: [12, 36, 16] },
  levels: { sizes: [[2, 5], [3, 3], [4, 3]] },
  update: { router: 'R', links: { X: 3, Y: 2, Z: 5 }, said: { X: { P: 7, Q: 4 }, Y: { P: 6, Q: 6 }, Z: { P: 5, Q: 8 } } },
};
const DRAWN = { lan: ['lan'], best: ['best'], levels: ['levels'], trace: ['trace'], change: ['change'], update: ['update'], first: ['line'], inside: ['line'], equation: ['line'], loss: ['line', 'four', 'five', 'course'], race: ['four', 'course'] };

test('every routing figure keeps the contract: steps, reasons, one thing now, packets on real links', async () => {
  const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
  const [{ views }, story, V] = await Promise.all([load('network/views/routing.ts'), load('network/views/story.ts'), load('compiler/view.ts')]);
  const all = { ...views, ...story.views };
  const dir = path.join(root, 'content/gate-notes/cn/machines');
  const files = (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((f) => f.startsWith('cn-09-')).map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]);
  const cases = [
    ...Object.keys(views).flatMap((v) => (DRAWN[v] ?? ['four', 'five', 'course']).map((d) => [`${v} on ${d}`, v, DATA[d]])),
    ...files.filter(([, s]) => s.view).map(([f, s]) => [f, s.view.split('/')[1], s.data]),
  ];
  for (const [f, s] of files) for (const a of s.acts ?? []) assert.ok(fs.existsSync(path.join(dir, `${a}.json`)), `${f}: no act ${a}`);
  for (const [name, v, data] of cases)
    for (const input of V.offered(all[v].controls?.(data) ?? [])) {
      const l = all[v].make(data, input);
      const at = `${name} with ${JSON.stringify(input)}`;
      assert.ok(l.frames.length <= 14, `${at}: ${l.frames.length} steps`);
      assert.equal(l.frames.length, l.panels.length, at);
      l.frames.forEach(({ note }, i) => {
        assert.ok(note.title.length <= 60 && note.text && note.text.length <= 260, `${at}, step ${i + 1}: “${note.title}” ${note.text.length}`);
        assert.doesNotMatch(note.title + note.text, /undefined|null|NaN/, at);
        for (const p of l.panels[i].filter((x) => x.kind === 'map')) {
          const ids = p.nodes.map((n) => n.id);
          assert.ok(p.nodes.filter((n) => n.tone === 'now').length <= 1, `${at}: two machines now`);
          const linked = (a, b) => p.links.some((k) => (k.a === a && k.b === b) || (k.a === b && k.b === a));
          assert.equal(new Set((p.packets ?? []).map((x) => x.id)).size, (p.packets ?? []).length, `${at}: a packet twice`);
          for (const k of p.packets ?? []) {
            if (typeof k.at === 'string') assert.ok(ids.includes(k.at) && (k.via ?? []).every((x) => linked(x, k.at)), `${at}: packet ${k.id}`);
            else assert.ok(linked(k.at[0], k.at[1]), `${at}: packet ${k.id}`);
          }
        }
      });
    }
});

test('the big scene plays in the course network, with the numbers the acts share', async () => {
  const E = await engine();
  const { COURSE } = await import(pathToFileURL(path.join(root, 'client/src/motion/network/routing/stage.ts')).href);
  const { LINKS } = await import(pathToFileURL(path.join(root, 'client/src/motion/network/world.ts')).href);
  const id = { Home: 'home', R1: 'r1', R2: 'r2', R3: 'r3', Web: 'server' };
  for (const [a, b] of COURSE.links) assert.ok(LINKS.some((l) => [l.a, l.b].includes(id[a]) && [l.a, l.b].includes(id[b])), `${a}–${b}`);
  assert.equal(E.distances(COURSE, 'Home').Web, 5);
});
