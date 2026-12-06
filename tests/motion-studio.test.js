'use strict';
/*
  Nexora Motion studio: the document model and the MotionScript compiler.

  These run against the same modules the browser imports (type-stripped, like
  scripts/build-gate-notes.js does for the viz schema), so the studio's editing
  rules and the language are tested without a DOM. Templates and a sample of the
  lessons' real scenes must survive a compile → spec → script → compile round.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'viz', rel)).href);

let M, C, T, S, F;
test.before(async () => {
  M = await load('studio/model.ts');
  C = await load('studio/script.ts');
  T = await load('studio/templates.ts');
  S = await load('schema.ts');
  F = await load('frames.ts');
});

const valid = (spec, where) => assert.deepEqual(S.validateVizSpec(spec), [], where);

test('a new document is valid, and every element type has a valid default', () => {
  valid(M.newSpec(), 'newSpec');
  const spec = M.newSpec();
  for (const type of S.VIZ_ELEMENT_TYPES) {
    const el = M.defaultElement(type, `x${type}`);
    if (type === 'loop') el.on = 'note';
    const next = { ...spec, elements: [...spec.elements, el] };
    valid(next, `default ${type}`);
    const added = M.addElement(spec, type);
    assert.ok(added.id, `addElement ${type}`);
    valid(added.spec, `added ${type}`);
  }
});

test('edits at frame 0 change the element; edits at a step write a minimal patch', () => {
  const { spec } = C.compileScript(T.TEMPLATES[0].script);
  assert.ok(spec);
  // Frame 0: the authored element itself.
  const base = M.updateElementAt(spec, 'a0', 0, { label: '11' });
  assert.equal(base.elements.find((e) => e.id === 'a0').label, '11');
  assert.deepEqual(base.steps, spec.steps, 'no patch is written for a base edit');

  // A step edit becomes a patch with only the keys that changed.
  const moved = M.updateElementAt(spec, 'a2', 2, { x: 999, label: '21' });
  const patch = moved.steps[1].patches.find((p) => p.id === 'a2');
  assert.deepEqual(patch.set, { x: 999 }, 'a no-op key is not written');
  assert.equal(moved.elements.find((e) => e.id === 'a2').x, 176, 'the authored scene is untouched');
  valid(moved);

  // Merging into the same step keeps one patch per element.
  const again = M.updateElementAt(moved, 'a2', 2, { tone: 'danger' });
  const patches = again.steps[1].patches.filter((p) => p.id === 'a2');
  assert.equal(patches.length, 1);
  assert.deepEqual(patches[0].set, { x: 999, tone: 'danger' });

  // Returning a key to the previous frame's value drops it from the patch.
  const back = M.updateElementAt(again, 'a2', 2, { x: 176 });
  assert.deepEqual(back.steps[1].patches.find((p) => p.id === 'a2').set, { tone: 'danger' });
  assert.deepEqual(M.patchedKeysAt(back, 'a2', 2), ['tone']);
  const reset = M.resetElementKeysAt(back, 'a2', 2, ['tone']);
  assert.equal(reset.steps[1].patches.some((p) => p.id === 'a2'), false);
  valid(reset);

  // Clearing an optional key deletes it on the base and resets it on a step.
  const cleared = M.updateElementAt(spec, 'a0', 0, { mono: undefined });
  assert.equal('mono' in cleared.elements.find((e) => e.id === 'a0'), false);
  valid(cleared);
});

test('deleting a node removes its arrows, loops and patches; reordering keeps the scene valid', () => {
  const { spec } = C.compileScript(T.TEMPLATES[2].script);
  const removed = M.removeElement(spec, 'n2');
  assert.equal(removed.elements.some((e) => e.id === 'n2'), false);
  assert.equal(removed.elements.some((e) => e.id === 'e1' || e.id === 'e2'), false, 'dependent arrows go too');
  for (const s of removed.steps) for (const p of s.patches) assert.ok(!['n2', 'e1', 'e2'].includes(p.id));
  valid(removed.spec ?? removed);

  const moved = M.moveElement(spec, 'n1', 1);
  assert.equal(moved.elements.findIndex((e) => e.id === 'n1'), 1);
  valid(moved);

  const dup = M.duplicateElement(spec, 'n1');
  assert.ok(dup.id && dup.id !== 'n1');
  valid(dup.spec);
  assert.equal(dup.spec.elements.find((e) => e.id === dup.id).cx, 148, 'the copy is offset');
});

test('steps: insert, caption, duplicate, move, delete, patch removal', () => {
  const { spec } = C.compileScript(T.TEMPLATES[0].script);
  const added = M.addStep(spec, 1, 'A brand new beat.');
  assert.equal(added.steps.length, spec.steps.length + 1);
  assert.equal(added.steps[1].caption, 'A brand new beat.');
  const captioned = M.setCaption(added, 2, 'Edited caption.');
  assert.equal(captioned.steps[1].caption, 'Edited caption.');
  assert.equal(M.setCaption(captioned, 0, 'New intro').intro, 'New intro');
  const dup = M.duplicateStep(captioned, 2);
  assert.deepEqual(dup.steps[2], captioned.steps[1]);
  const shuffled = M.moveStep(dup, 2, 1);
  assert.deepEqual(shuffled.steps[2], dup.steps[1]);
  const dropped = M.removeStep(shuffled, 2);
  assert.equal(dropped.steps.length, shuffled.steps.length - 1);
  valid(dropped);
  const noPatch = M.removePatch(spec, 1, 0);
  assert.equal(noPatch.steps[0].patches.length, spec.steps[0].patches.length - 1);
  valid(noPatch);
});

test('MotionScript: macros expand into ordinary elements and steps track running state', () => {
  const { spec, errors } = C.compileScript(C.SCRIPT_EXAMPLE);
  assert.deepEqual(errors, []);
  assert.equal(spec.elements.filter((e) => e.type === 'box').length, 5, 'array macro made five boxes');
  const pointer = spec.elements.find((e) => e.id === 'keyArrow');
  assert.equal(pointer.from, 'keyText', 'the pointer arrow follows its label');
  assert.equal(pointer.to, 'a4');
  const last = F.buildFrames(spec).at(-1);
  assert.equal(last.elements.find((e) => e.id === 'a4').x, 184, 'at/move use absolute coordinates');
  valid(spec);
});

test('MotionScript: swap, show/hide, dim/restore and JSON escape hatch', () => {
  const src = `title "Ops"
box a 0 0 40 40 label=1
box b 100 0 40 40 label=2
chart c x=40 y=120 w=300 h=160 bars="A: 1, B: 2"
step "Swap the pair."
  swap a b
step "Hide one, dim the other."
  hide a
  dim b
step "Restore and retune the chart."
  restore a b
  set c bars=[{"label":"A","value":9,"tone":"accent"}] max=10
`;
  const { spec, errors } = C.compileScript(src);
  assert.deepEqual(errors, []);
  const [f0, f1, f2, f3] = F.buildFrames(spec);
  assert.equal(f1.elements.find((e) => e.id === 'a').x, 100);
  assert.equal(f1.elements.find((e) => e.id === 'b').x, 0);
  assert.equal(f2.elements.find((e) => e.id === 'a').hidden, true);
  assert.equal(f2.elements.find((e) => e.id === 'b').opacity, 0.45);
  assert.equal(f3.elements.find((e) => e.id === 'b').opacity, 1);
  assert.deepEqual(f3.elements.find((e) => e.id === 'c').bars, [{ label: 'A', value: 9, tone: 'accent' }]);
  assert.equal(f0.elements.length, 3);
  valid(spec);
});

test('MotionScript: tree, linked-list and flow macros produce connected, valid geometry', () => {
  const { spec, errors } = C.compileScript(`title "Structures"
tree t x=320 y=50 values=A,B,C,D
linked n x=70 y=250 values=X,Y,Z
flow f x=30 y=310 w=90 h=40 gap=25 values=In,Out
step "Follow the first tree edge."
  highlight tEdge0 t1
`);
  assert.deepEqual(errors, []);
  const t1 = spec.elements.find((e) => e.id === 't1');
  assert.equal(t1.cy, 140, 'tree depth changes cy, not an unrelated y property');
  assert.deepEqual(spec.elements.filter((e) => e.id.startsWith('tEdge')).map((e) => e.id), ['tEdge0', 'tEdge1', 'tEdge2']);
  assert.deepEqual(spec.elements.find((e) => e.id === 'tEdge0').from, 't0');
  assert.deepEqual(spec.elements.find((e) => e.id === 'nEdge0').to, 'n1');
  assert.equal(spec.elements.find((e) => e.id === 'f0').label, 'In');
  valid(spec);
});

test('MotionScript: scene and step motion/explanations survive the exact round-trip', () => {
  const { spec, errors } = C.compileScript(`title "Explained"
motion smooth duration=680 stagger=32
explain "Opening" "The initial range is active." why="Sorted order matters." key="O(log n)"
box a 20 20 40 40 label=A
step "Move it."
  motion snappy duration=520 stagger=24
  explain "Glide" "The box moves right."
  at a 120 20
`);
  assert.deepEqual(errors, []);
  assert.deepEqual(spec.motion, { duration: 680, ease: 'smooth', stagger: 32 });
  assert.equal(spec.explain.heading, 'Opening');
  assert.deepEqual(spec.steps[0].motion, { duration: 520, ease: 'snappy', stagger: 24 });
  assert.equal(spec.steps[0].explain.what, 'The box moves right.');
  const again = C.compileScript(C.specToScript(spec));
  assert.deepEqual(again.errors, []);
  assert.deepEqual(again.spec, spec);
  const invalid = { ...spec, motion: { ...spec.motion, duration: 10 } };
  assert.ok(S.validateVizSpec(invalid).some((message) => message.includes('motion')));
});

test('MotionScript: positional lines coerce to numeric point pairs', () => {
  const { spec, errors } = C.compileScript('line route 10,20 80.5,30 120,90');
  assert.deepEqual(errors, []);
  assert.deepEqual(spec.elements[0].points, [[10, 20], [80.5, 30], [120, 90]]);
});

test('MotionScript: friendly errors carry the offending line', () => {
  const cases = [
    ['nope a 1', 'Unknown command'],
    ['box a 0 0 40 40\nbox a 0 0 40 40', 'Duplicate id'],
    ['box a 0 0 40 40 wobble=3', 'Unknown property "wobble"'],
    ['box a 0 0 40 40\nstep "x"\n  set missing tone=accent', 'No element with id "missing"'],
    ['box a 0 0 40 40\n  tone a accent', 'Changes belong to a step'],
    ['box a 0 0 40 40\nstep', 'needs a caption'],
    ['box a 0 0 40 40 label="unclosed', 'Unclosed quote'],
    ['box a 0 0 40 40\nstep "x"\n  tone a purple', 'is not a tone'],
    ['arrow 1 2 3', 'needs an id'],
  ];
  for (const [src, needle] of cases) {
    const { spec, errors } = C.compileScript(src);
    assert.equal(spec, null, src);
    assert.ok(errors.some((e) => e.message.includes(needle)), `${src} → ${JSON.stringify(errors)}`);
    assert.ok(errors.every((e) => e.line >= 1));
  }
  const bad = C.compileScript('arrow e1 nowhere 10,10');
  assert.equal(bad.spec, null);
  assert.ok(bad.errors.some((e) => e.line === 1), 'validator errors map back to the element line');
});

test('every template compiles, validates, and survives a script round-trip unchanged', () => {
  assert.equal(T.TEMPLATES.length, 49);
  assert.equal(new Set(T.TEMPLATES.map((t) => t.id)).size, T.TEMPLATES.length, 'template ids are unique');
  for (const t of T.TEMPLATES) {
    const spec = T.templateSpec(t);
    valid(spec, t.id);
    assert.equal(F.buildFrames(spec).length, spec.steps.length + 1, t.id);
    const again = C.compileScript(C.specToScript(spec));
    assert.deepEqual(again.errors, [], `${t.id} recompiles`);
    assert.deepEqual(again.spec, spec, `${t.id} round-trips exactly`);
  }
});

test('real lesson scenes recompile to the same animation', () => {
  const root = path.join(ROOT, 'content', 'gate-notes');
  if (!fs.existsSync(root)) return;
  const files = [];
  for (const subject of fs.readdirSync(root)) {
    const dir = path.join(root, subject, 'viz');
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) files.push(path.join(dir, f));
  }
  assert.ok(files.length > 100, 'the lesson library is present');
  // Every authored scene must remain editable, including intentional empty patches.
  for (const file of files) {
    const { $schema, ...spec } = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.deepEqual(S.validateVizSpec(spec), [], `${file} is valid`);
    const round = C.compileScript(C.specToScript(spec));
    assert.deepEqual(round.errors, [], `${path.basename(file)} recompiles: ${JSON.stringify(round.errors)}`);
    // `changed` is a set of ids for the renderer; patch order within a step is not semantic.
    const frames = (s) => F.buildFrames(s).map((f) => ({ ...f, changed: [...f.changed].sort() }));
    assert.deepEqual(frames(round.spec), frames(spec), `${path.basename(file)} draws the same frames`);
  }
});

test('inspector fields: text ⇄ value round-trips, with real errors for bad input', () => {
  const cases = [
    ['points', [[0, 0], [10.5, -4]]],
    ['rows', [['a', 'b'], ['c', 'd']]],
    ['values', [['1', '2']]],
    ['items', ['a', 'b']],
    ['lines', ['x = 1', '  y = 2']],
    ['cells', [[0, 1], [2, 0]]],
    ['indexes', [0, 3]],
    ['labels', ['8', '4', '2']],
    ['bars', [{ label: 'A', value: 3 }, { label: 'B', value: 4, tone: 'accent' }]],
    ['ganttbars', [{ from: 0, to: 3, label: 'P1' }, { from: 3, to: 5, label: 'P2', tone: 'accent' }]],
  ];
  for (const [kind, value] of cases) {
    const text = M.formatValue(kind, value);
    const parsed = M.parseValue(kind, text);
    assert.equal(parsed.error, undefined, `${kind}: ${parsed.error}`);
    assert.deepEqual(parsed.value, value, kind);
  }
  assert.deepEqual(M.parseValue('end', 'a0').value, 'a0');
  assert.deepEqual(M.parseValue('end', '10,20').value, [10, 20]);
  assert.deepEqual(M.formatValue('end', [10, 20]), '10,20');
  assert.ok(M.parseValue('number', 'abc').error);
  assert.ok(M.parseValue('points', 'nope').error);
  assert.ok(M.parseValue('bars', 'nope').error);
  assert.deepEqual(M.parseValue('number', '').value, undefined, 'an empty number clears the key');
  // Every type has fields for its required geometry.
  for (const type of S.VIZ_ELEMENT_TYPES) {
    const el = M.defaultElement(type, 'x');
    for (const key of Object.keys(el)) {
      if (['id', 'type'].includes(key)) continue;
      const field = [...M.FIELDS[type], ...M.COMMON_FIELDS].find((f) => f.key === key);
      assert.ok(field, `${type}.${key} is editable in the inspector`);
    }
  }
});
