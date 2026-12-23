'use strict';
// Discrete Mathematics, chapter 2: the engine behind the first-order logic figures agrees with the lessons'
// Python tools, and every rewriting step and reader-made answer is right in every small world.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/discrete/predicates', f)).href);
const figure = (n) => JSON.parse(fs.readFileSync(path.join(root, 'content/gate-notes/dm/machines', `dm-02-${n}.json`), 'utf8')).data;

function random(seed) {
  let s = seed;
  const next = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(next() * a.length)];
  const formula = (vars, depth, atoms) => {
    if (vars.length && (depth === 0 || next() < 0.2)) return atoms(vars, pick);
    const k = next();
    if (!vars.length || (k < 0.4 && vars.length < 3)) {
      const v = ['x', 'y', 'z'][vars.length];
      return `${pick(['∀', '∃', '∀', '∃', '∃!'])}${v} (${formula([...vars, v], depth - 1, atoms)})`;
    }
    if (k < 0.55) return `¬(${formula(vars, depth - 1, atoms)})`;
    return `(${formula(vars, depth - 1, atoms)} ${pick(['∧', '∨', '→', '↔'])} ${formula(vars, depth - 1, atoms)})`;
  };
  return formula;
}
const withR = (vars, pick) => pick([`R(${pick(vars)}, ${pick(vars)})`, `P(${pick(vars)})`, `R(${pick(vars)}, ${pick(vars)})`]);
const onlyP = (vars, pick) => pick([`P(${pick(vars)})`, `Q(${pick(vars)})`]);

test('truth in every small world agrees with the check scripts on 160 random formulas', async () => {
  const { readFormula, holds, predicates, text } = await load('formula.ts');
  const { worlds, decide } = await load('worlds.ts');
  const make = random(11);
  const list = Array.from({ length: 160 }, (_, i) => make([], 4, i % 2 ? withR : onlyP));
  const py = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/dm")
from predlib import counter_model, parse, predicates
from _lib02 import count, decide
out = []
for f in json.load(sys.stdin):
    unary = set(predicates(parse(f)).values()) <= {1} and "!" not in f
    out.append([[count(f, n) for n in (1, 2)], decide(f) if unary else None])
print(json.dumps(out))`;
  const r = spawnSync('python3', ['-B', '-c', py], { cwd: root, input: JSON.stringify(list), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  let proofs = 0;
  JSON.parse(r.stdout).forEach(([counts, valid], i) => {
    const f = readFormula(list[i]);
    const mine = [['a'], ['a', 'b']].map((dom) => [...worlds(predicates(f), dom)].filter((w) => holds(f, w)).length);
    assert.deepEqual(mine, counts, list[i]);
    // What the figure prints is read back as the same formula.
    assert.deepEqual(readFormula(text(f)), f, text(f));
    if (valid !== null) {
      proofs++;
      assert.equal(!decide(f).breaks, valid, list[i]);
    }
  });
  assert.ok(proofs > 50);
});

/** Do two sentences agree in every world with one and two elements? */
async function agree(a, b) {
  const { readFormula, holds, predicates } = await load('formula.ts');
  const { worlds } = await load('worlds.ts');
  const [f, g] = [readFormula(a), readFormula(b)];
  const preds = predicates({ k: '∧', a: f, b: g });
  for (const dom of [['a'], ['a', 'b']]) for (const w of worlds(preds, dom)) if (holds(f, w) !== holds(g, w)) return false;
  return true;
}

test('every step of a pushed negation says the same, and the last one has the ¬ at the letters', async () => {
  const { pushed } = await load('rewrite.ts');
  const make = random(5);
  const list = Array.from({ length: 40 }, () => `¬(${make([], 3, withR)})`).filter((f) => !f.includes('∃!') && !f.includes('↔'));
  for (const n of ['push-not', 'ex-not-friend', 'ex-not-some', 'ex-pull-not']) list.push(...figure(n).tries.filter((t) => !t.includes('<')));
  assert.ok(list.length > 15);
  for (const source of list) {
    const steps = pushed(source);
    for (const s of steps) assert.ok(await agree(source, s), `${source}  →  ${s}`);
    assert.doesNotMatch(steps.at(-1).replace(/\s/g, ''), /¬[(¬∀∃]/, steps.at(-1));
  }
});

test('moving a quantifier past W: every line of all cases is equivalent to the first', async () => {
  const { pastStages } = await load('rewrite.ts');
  const { readFormula, holds } = await load('formula.ts');
  const { worlds } = await load('worlds.ts');
  const cases = ['∧ W', '∨ W', '→ W', 'W →'];
  for (const q of ['∀', '∃']) for (const c of cases) {
    const stages = pastStages(q, c);
    assert.ok(stages.length >= 3, `${q} ${c}`);
    const lines = stages.map((x) => x.signs.map((g) => g[1]).join(' '));
    assert.ok(await agree(lines[0], lines.at(-1)), `${lines[0]}  against  ${lines.at(-1)}`);
    // The lines between are written out over the elements a and b.
    for (const w of worlds({ P: 1, W: 0 }, ['a', 'b'])) for (const l of lines) assert.equal(holds(readFormula(l), w, { a: 'a', b: 'b' }), holds(readFormula(lines[0]), w), l);
  }
});

test('a rule of a logic program is read with ∃ for the variables of the body', async () => {
  const { ruleSentence } = await load('rewrite.ts');
  for (const [rule, want] of [
    ['A(x) ← B(x,y), C(y)', '∀x ∀y ((B(x,y) ∧ C(y)) → A(x))'],
    ['← B(x,x)', '¬∃x B(x,x)'],
    ['A(x) ← B(x), C(x)', '∀x ((B(x) ∧ C(x)) → A(x))'],
    ['← L(x,y), L(y,x)', '∀x ∀y ¬(L(x,y) ∧ L(y,x))'],
  ]) assert.ok(await agree(ruleSentence(rule).sentence, want), rule);
});

test('resolution finds the empty clause exactly when no small world satisfies the clauses', async () => {
  const { readClause, refute, unify, clauseText } = await load('resolve.ts');
  const read = (lines) => lines.map(readClause);
  const clash = (...lines) => refute(read(lines)) !== null;
  for (const n of ['resolve', 'ex-socrates', 'ex-knows']) for (const t of figure(n).tries) assert.equal(clash(...t.lines), t.name !== 'No clash', t.name);
  assert.ok(clash('P(x)', '¬P(a) ∨ ¬P(b)') && clash('R(a,y)', '¬R(x,x)') && !clash('¬P(x) ∨ Q(x)', 'P(a)', '¬Q(b)'));
  assert.equal(unify(readClause('P(a)')[0], readClause('P(b)')[0]), null);
  assert.deepEqual(unify(readClause('R(x,x)')[0], readClause('R(a,y)')[0]), { x: 'a', y: 'a' });
  // Every derived clause is a resolvent of the two that are named.
  for (const p of refute(read(figure('resolve').tries[0].lines)).filter((c) => c.from)) assert.ok(p.on && p.from.length === 2, clauseText(p.c));
});

test('the reader’s tasks accept the right answers and show a world for each wrong one', async () => {
  const { taskViews } = await load('tasks.ts');
  const combos = (lists) => lists.reduce((all, l) => all.flatMap((a) => l.map((x) => [...a, x])), [[]]);
  for (const n of ['ex-unless', 'ex-every-problem', 'task-negate']) {
    const t = taskViews.write.task(figure(n));
    const results = combos(t.gaps.map((g) => g.options)).map((c) => t.check(Object.fromEntries(t.gaps.map((g, i) => [g.key, c[i]]))));
    assert.equal(results.filter((r) => r.ok).length, 1, n);
    assert.ok(results.every((r) => r.ok || r.show), n);
    assert.ok(t.check(t.answer).ok, n);
  }
  const b = taskViews.break.task(figure('task-break'));
  const wins = combos(b.gaps.map((g) => g.options)).filter((c) => b.check(Object.fromEntries(b.gaps.map((g, i) => [g.key, c[i]]))).ok);
  assert.deepEqual(wins.sort(), [['P', 'Q'], ['Q', 'P']]);
});
