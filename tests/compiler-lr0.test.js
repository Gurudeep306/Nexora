'use strict';
// Compiler Design, chapter 5: the figures for operator precedence and for shift-reduce runs agree with the lessons'
// Python tools, which read the same facts from the parse trees (content/gate-notes/_checks/cd/_lib05.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'compiler', f)).href);
const python = (code, input) => {
  const r = spawnSync('python3', ['-B', '-c', `import json, sys\nsys.path.insert(0, "content/gate-notes/_checks/cd")\nfrom _lib05 import *\n${code}`], { cwd: root, input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};

test('the precedence relations and the two numbers agree', async () => {
  const [G, P] = await Promise.all(['grammar.ts', 'lr0/precedence.ts'].map(load));
  const grammars = [
    ['E → E + T | T', 'T → T * F | F', 'F → ( E ) | n'], ['E → E + T | T', 'T → F ^ T | F', 'F → n'], ['E → E + E | n'], ['P → n ^ P | n'],
    ['S → a S b S | c'], ['S → ( S ) | n'], ['S → A a B | b', 'A → c A | d', 'B → e B | e'], ['E → E + T | T', 'T → T * F | F', 'F → n'],
  ];
  const sign = { '⋖': '<', '⋗': '>', '≐': '=' };
  const want = python(`
out = []
for lines in json.load(sys.stdin):
    g = Grammar(*lines)
    r = relations(g)
    f = functions(r, g.terminals) if all(len(x) == 1 and x != {"="} for x in r.values()) else None  # the figure is for grammars without =
    out.append({"rel": {f"{a} {b}": sorted(x) for (a, b), x in r.items()}, "f": f})
print(json.dumps(out))`, grammars);
  grammars.forEach((lines, i) => {
    const g = G.readGrammar(lines);
    const rel = P.relationsOf(g);
    const got = Object.fromEntries([...rel].map(([k, v]) => [k, v.map((x) => sign[x]).sort()]).sort());
    assert.deepEqual(got, Object.fromEntries(Object.entries(want[i].rel).sort()), lines.join('; '));
    if (!want[i].f) return;
    const two = P.functions(g.terminals, rel);
    assert.deepEqual([two.f, two.g], want[i].f, lines.join('; '));
  });
});

test('the shift-reduce figure makes the moves of the rightmost derivation', async () => {
  const [G, R] = await Promise.all(['grammar.ts', 'lr0/run.ts'].map(load));
  const cases = [[['S → a S b | c'], 6], [['E → E + T | T', 'T → T * n | n'], 6], [['S → A b', 'A → a A | ε'], 5], [['L → n , L | n'], 7]];
  const want = python(`
print(json.dumps([[[" ".join(x), [[h[1], *h[0]] for h in handles(the_tree(g, " ".join(x)))]] for x in strings(g, n)] for lines, n in json.load(sys.stdin) for g in [Grammar(*lines)]]))`, cases);
  cases.forEach(([lines], i) => {
    const g = G.readGrammar(lines);
    for (const [word, rules] of want[i]) {
      const got = R.moves(g, word.split(' ')).filter((r) => typeof r.action === 'number').map((r) => [g.rules[r.action - 1].lhs, ...g.rules[r.action - 1].rhs]);
      assert.deepEqual(got, rules, `${lines.join('; ')} on ${word}`);
    }
  });
});
