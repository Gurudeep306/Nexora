'use strict';
// Chapter 4 of Compiler Design (top-down parsing): what only its figures work out (left recursion, a common start, two
// trees, the first clash) agrees with the lessons' Python tools, and the figures end where the lessons say they do.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', f)).href);
const figure = (name) => JSON.parse(fs.readFileSync(path.join(root, 'content/gate-notes/cd/machines', `cd-04-${name}.json`), 'utf8'));

test('left recursion, common start, two trees and the clash agree with the check scripts on random grammars', async () => {
  const G = await load('compiler/grammar.ts');
  const L = await load('compiler/ll/parts.ts');
  const py = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/cd")
from _lib04 import ambiguous, common_start, left_recursive, some_grammars
out = []
for g in some_grammars(150, seed=21):
    lines = [v + " → " + " | ".join(" ".join(r) or "ε" for a, r in g.rules if a == v) for v in g.vars]
    out.append({"lines": lines, "left": bool(left_recursive(g)), "common": common_start(g), "two": ambiguous(g, 5) is not None, "ll1": g.is_a("ll1")})
json.dump(out, sys.stdout)`;
  const run = spawnSync('python3', ['-B', '-c', py], { cwd: root, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  for (const w of JSON.parse(run.stdout)) {
    const g = G.readGrammar(w.lines);
    const name = w.lines.join('; ');
    assert.equal(!!L.leftRecursion(g), w.left, `left recursive: ${name}`);
    assert.equal(!!L.commonStart(g), w.common, `common start: ${name}`);
    assert.equal(!L.firstClash(g), w.ll1, `clash: ${name}`);
    // A string with two trees that Python finds must be found here, and none may be found in an LL(1) grammar.
    if (w.two) assert.ok(L.twoTrees(g), `two trees: ${name}`);
    if (w.ll1) assert.equal(L.twoTrees(g), null, `one tree: ${name}`);
  }
});

test('the figures end as the lessons say', async () => {
  const { viewOf } = await load('compiler/spec.ts');
  const { firstInput } = await load('compiler/view.ts');
  const last = (name, input = {}) => {
    const s = figure(name);
    const v = viewOf(s.view);
    const lesson = v.make(s.data, { ...firstInput(v.controls?.(s.data) ?? []), ...input });
    return { note: lesson.frames.at(-1).note, frames: lesson.frames };
  };
  for (const [name, option] of [['fit', 'D'], ['ex-hole-one', 'C'], ['ex-hole-follow', 'B'], ['ex-hole-two', 'C']]) assert.equal(last(name).note.result, `option ${option}`, name);
  for (const [name, says] of [['ex-pair-distinct', 'LL(1)'], ['ex-pair-mirror', 'not LL(1)'], ['ex-why-right', 'LL(1)'], ['ex-why-factored', 'not LL(1)'], ['ex-table-count', 'LL(1)']]) assert.equal(last(name).note.result, says, name);
  assert.equal(last('ex-cell-two').note.title, 'Two rules in one cell');
  assert.match(last('ex-cell-blank').note.title, /is empty/);
  // The holes are shown before anything is put into them.
  assert.ok(Object.values(last('fit').frames[0].blocks).some((b) => b.fields?.some((f) => f.value === '(1)')), 'step 1 shows the holes');
});
