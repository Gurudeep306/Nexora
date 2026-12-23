'use strict';
// Compiler Design, chapter 3: the figures count trees, repair grammars and read precedence tables in the browser.
// The lessons' Python tools do the same work by other methods, and both must agree.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'compiler', f)).href);

function python(code, input) {
  const r = spawnSync('python3', ['-B', '-c', `import json, sys\nsys.path.insert(0, "content/gate-notes/_checks/cd")\ndata = json.load(sys.stdin)\n${code}`], { cwd: root, input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}

const GRAMMARS = [
  ['E → E + E | E * E | id'],
  ['E → E - T | T', 'T → T / F | F', 'F → ( E ) | id'],
  ['S → a S b S | b S | ε'],
  ['S → a S b S | b S a S | ε'],
  ['S → a S b | S S | c'],
  ['S → if S | if S else S | x'],
  ['S → b S e | P Q R', 'P → b P c | ε', 'Q → c Q d | ε', 'R → d R e | ε'],
  ['S → A a | b', 'A → A c | S d | ε'],
  ['S → B c | d', 'B → A S | a', 'A → ε | b'],
  ['S → a b c | a b d | a e | f'],
  ['P → P ( L ) | P [ num ] | id', 'L → id , L | id'],
  ['S → A | b', 'A → a A | S c'],
];
const MOST = 6;

test('trees and languages: the figures and the check scripts count the same', async () => {
  const { readGrammar } = await load('grammar.ts');
  const R = await load('repair/trees.ts');
  const want = python(`
from _lib03 import G, L, T
out = []
for lines in data:
    g = G(*lines)
    out.append({w: T(g, w) for w in sorted(L(g, ${MOST}))})
print(json.dumps(out))`, GRAMMARS);
  GRAMMARS.forEach((lines, i) => {
    const g = readGrammar(lines);
    const at = lines.join('; ');
    assert.deepEqual(R.language(g, MOST).sort(), Object.keys(want[i]).sort(), at);
    for (const [w, n] of Object.entries(want[i])) assert.equal(R.treeCount(g, R.words(w), 1000), n, `trees of “${w}” in ${at}`);
  });
});

test('every repair keeps the language and does what it promises', async () => {
  const { readGrammar } = await load('grammar.ts');
  const X = await load('repair/transform.ts');
  const done = GRAMMARS.map((lines) => {
    const g = readGrammar(lines);
    const last = (changes) => (changes.length ? X.linesOf(changes.at(-1).rules) : lines);
    return { lines, recursion: last(X.removeRecursion(g)), factor: last(X.removeCommonStarts(g)), eps: X.linesOf(X.noEps(g)), unit: X.linesOf(X.noUnits(g)), cycle: !!X.leftCycle(g) };
  });
  const out = python(`
from _lib03 import G, L, common_start, left_recursive
out = []
for d in data:
    g = G(*d["lines"])
    want = L(g, ${MOST})
    r, f, e, u = (G(*d[k]) for k in ("recursion", "factor", "eps", "unit"))
    out.append({"same": [L(x, ${MOST}) == want for x in (r, f, e, u)], "cycle": bool(left_recursive(g)), "recursion": sorted(left_recursive(r)), "start": bool(common_start(f)),
        "eps": sorted({v for v, right in e.rules if not right} - {e.start}), "unit": [v for v, right in u.rules if len(right) == 1 and right[0] in u.vars]})
print(json.dumps(out))`, done);
  out.forEach((o, i) => {
    const at = JSON.stringify(done[i]);
    assert.deepEqual(o.same, [true, true, true, true], `recursion, factoring, ε-rules, unit rules: ${at}`);
    assert.equal(o.cycle, done[i].cycle, at);
    assert.deepEqual([o.recursion, o.start, o.eps, o.unit], [[], false, [], []], at);
  });
});

test('a precedence table gives the same tree, and its grammar gives that tree and no other', async () => {
  const { readGrammar } = await load('grammar.ts');
  const O = await load('repair/ops.ts');
  const R = await load('repair/trees.ts');
  const tables = [['* / left', '+ - left'], ['^ right', '* left', '+ - left'], ['+ left', '- right', '* right'], ['- right', '* left', '^ left'], ['+ - * / right']];
  let seed = 7;
  const pick = (xs) => xs[(seed = (seed * 48271) % 2147483647) % xs.length];
  const cases = tables.flatMap((table) => Array.from({ length: 60 }, () => {
    const ops = O.readTable(table).flatMap((l) => l.ops);
    let line = 'a';
    for (let n = pick([1, 2, 3, 4]); n; n--) line += ` ${pick(ops)} ${pick(['b', 'c', `( d ${pick(ops)} e )`])}`;
    return { table, line };
  }));
  const want = python(`
from _lib03 import expr, written
print(json.dumps([written(expr(c["line"], *c["table"])) for c in data]))`, cases);
  const write = (e) => (e.leaf !== undefined ? e.leaf : `(${write(e.l)} ${e.op} ${write(e.r)})`);
  cases.forEach(({ table, line }, i) => {
    const levels = O.readTable(table);
    const toks = O.tokens(line, levels);
    assert.equal(write(O.tree(toks, levels)), want[i], `${line} under ${table.join(', ')}`);
    const g = readGrammar(O.grammarFor(levels, 'id', true));
    assert.equal(R.treeCount(g, toks.map((t) => (/^[a-e]$/.test(t) ? 'id' : t)), 5), 1, `${line} in the grammar of ${table.join(', ')}`);
  });
});
