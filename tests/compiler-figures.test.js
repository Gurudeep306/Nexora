'use strict';
// Compiler Design figures: the engine agrees with the lessons' Python tools on every kind of grammar, every
// figure is sound for everything it offers, and it moves cleanly at phone and page width.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { midframes, rest } = require('./helpers/motion-check');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', f)).href);

const GRAMMARS = [
  ["E → E + T | T", "T → T * F | F", "F → ( E ) | id"],
  ["E → T E'", "E' → + T E' | ε", "T → F T'", "T' → * F T' | ε", "F → ( E ) | id"],
  ["E → E + E | E * E | id"],
  ["S → A a | b A c | d c | b d a", "A → d"],
  ["S → a A d | b B d | a B e | b A e", "A → c", "B → c"],
  ["S → a A | b B", "A → C c | D d", "B → C d | D c", "C → F E", "D → F H", "E → ε", "F → ε", "H → ε"],
  ["S → iCtSZ | a", "Z → eS | ε", "C → b"],
  ["S → aAbB | bAaB | ε", "A → S", "B → S"],
  ["S → A C B", "A → a A | ε", "C → c C | ε", "B → b B | b"],
  ["S → L = R | R", "L → * R | id", "R → L"],
  ["S → ( S ) | a"],
  ["S → SS | aSb | ε"],
];
const METHODS = ['lr0', 'slr', 'lalr', 'lr1'];

test('the figures and the check scripts use one truth: FIRST, FOLLOW, tables, states and conflicts agree', async () => {
  const G = await load('compiler/grammar.ts');
  const py = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/cd")
from cdlib import Grammar
out = []
for lines in json.load(sys.stdin):
    g = Grammar(*lines)
    out.append({"first": {v: sorted(g.first([v]) - {"ε"}) for v in g.vars}, "follow": {v: sorted(g.follow(v)) for v in g.vars}, "null": sorted(g.nullable),
        "ll1": {f"{a} {t}": n for (a, t), n in g.ll1_table().items()},
        **{m: [len(g.states("lr0" if m == "slr" else m)), sum(map(len, g.states("lr0" if m == "slr" else m))), sorted(f"{t} {k}" for _, t, k, _ in g.conflicts(m))] for m in ${JSON.stringify(METHODS)}}})
print(json.dumps(out))`;
  const r = spawnSync('python3', ['-B', '-c', py], { cwd: root, input: JSON.stringify(GRAMMARS), encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
  assert.equal(r.status, 0, r.stderr);
  const sorted = (o) => Object.fromEntries(Object.entries(o).sort());
  JSON.parse(r.stdout).forEach((want, i) => {
    const g = G.readGrammar(GRAMMARS[i]);
    const at = GRAMMARS[i].join('; ');
    for (const v of g.vars) {
      assert.deepEqual([...g.first[v]].sort(), want.first[v], `FIRST(${v}) of ${at}`);
      assert.deepEqual([...g.follow[v]].sort(), want.follow[v], `FOLLOW(${v}) of ${at}`);
    }
    assert.deepEqual([...g.nullable].sort(), want.null, at);
    assert.deepEqual(sorted(Object.fromEntries(G.ll1Table(g))), sorted(want.ll1), at);
    for (const m of METHODS) {
      const a = G.automaton(g, m);
      const c = G.conflicts(g, a).map((x) => `${x.on} ${x.kind === 'shift-reduce' ? 'SR' : 'RR'}`).sort();
      assert.deepEqual([a.states.length, a.states.flat().length, c], want[m], `${m} of ${at}`);
    }
  });
});

test('the LL and LR runs accept the same strings, and refuse the same ones', async () => {
  const G = await load('compiler/grammar.ts');
  const ll = G.readGrammar(GRAMMARS[1]), lr = G.readGrammar(GRAMMARS[0]);
  const autos = ['slr', 'lalr', 'lr1'].map((m) => G.automaton(lr, m));
  let words = [[]], good = 0;
  for (let n = 0; n <= 5; n++) {
    for (const w of words) {
      const ok = G.llRun(ll, w).at(-1).action === 'accept';
      good += ok;
      for (const a of autos) assert.equal(G.lrRun(lr, a, w).at(-1).action === 'accept', ok, `${a.method}: ${w.join(' ')}`);
    }
    words = words.flatMap((w) => lr.terminals.map((t) => [...w, t]));
  }
  assert.ok(good > 10);
});

/** Every compiler figure of the notes. */
const files = () =>
  fs.readdirSync(path.join(root, 'content/gate-notes')).flatMap((s) => {
    const dir = path.join(root, 'content/gate-notes', s, 'machines');
    return fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => [`${s}/${f}`, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]) : [];
  }).filter(([, v]) => v.kind === 'compiler');

test('every figure is sound for everything it offers and moves cleanly', async () => {
  const [S, V, L, C, R] = await Promise.all(['compiler/spec.ts', 'compiler/view.ts', 'layout.ts', 'choreo.ts', 'route.ts'].map(load));
  const mods = { L, C, R };
  for (const [name, spec] of files()) {
    assert.deepEqual(S.compilerProblems(spec), [], name);
    const view = S.viewOf(spec.view), data = spec.data ?? {};
    if (!view.make) continue;
    for (const input of V.offered(view.controls?.(data) ?? [])) {
      const { frames } = view.make(data, input);
      for (const w of [S.PHONE, 640]) {
        const bad = [...rest(mods, frames, w, name, { foresight: true }), ...midframes(mods, frames, w, name, { foresight: true, ink: true })];
        assert.deepEqual(bad.slice(0, 5), [], `${name} with ${JSON.stringify(input)}`);
      }
    }
  }
});

test('a figure below the bar is refused', async () => {
  const { compilerProblems } = await load('compiler/spec.ts');
  const run = { kind: 'compiler', view: 'll/run', title: 'T', data: { rules: ["E → T E'", "E' → + T E' | ε", 'T → id'], tries: ['id'] } };
  assert.deepEqual(compilerProblems(run), []);
  const said = (patch) => compilerProblems({ ...run, ...patch }).join('\n');
  assert.match(said({ view: 'll/none' }), /does not exist/);
  assert.match(said({ title: '' }), /title/);
  assert.match(said({ rules: [] }), /goes in "data"/);
  assert.match(said({ data: { ...run.data, tries: ['x'] } }), /not a token/);
  assert.match(said({ data: { ...run.data, tries: ['id + id + id + id'] } }), /px wide/);
});
