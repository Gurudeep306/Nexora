'use strict';
/*
  The animation pipeline: every animation on the site is drawn by Nexora
  Motion (client/src/motion). These checks fail when a new kind of scene or
  structure is added to one of the content formats without teaching the
  library to draw it, or when an old renderer comes back.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '..', 'client', 'src');
const read = (rel) => fs.readFileSync(path.join(SRC, rel), 'utf8');

/** The string literals of a `kind: '…'` union in a types file. */
function kinds(text) {
  return [...new Set([...text.matchAll(/kind: '([a-z]+)'/g)].map((m) => m[1]))];
}

test('every DSA trace structure kind is drawn by the trace adapter or shown beside the code', () => {
  const all = kinds(read('learn/engine/types.ts'));
  const adapter = read('motion/adapt/trace.ts');
  assert.ok(all.length >= 12);
  for (const k of all) assert.ok(adapter.includes(`case '${k}'`) || new RegExp(`SIDE_KINDS[^\\n]*'${k}'`).test(adapter), `trace kind "${k}" is not handled in motion/adapt/trace.ts`);
});

test('every GATE solution scene kind is drawn by the gate adapter (equations and code stay text)', () => {
  const all = kinds(read('gate/solution/types.ts'));
  const adapter = read('motion/adapt/gate.ts');
  assert.ok(all.length >= 20);
  for (const k of all) assert.ok(adapter.includes(`case '${k}'`) || ['equation', 'code'].includes(k), `scene kind "${k}" is not handled in motion/adapt/gate.ts`);
});

test('every notes element type is drawn by the notes renderer in the Motion look', () => {
  const types = [...read('viz/schema.ts').matchAll(/type: '([a-z]+)'/g)].map((m) => m[1]);
  const scene = read('viz/VizScene.tsx');
  assert.ok(scene.includes("from '@/motion/route'"), 'notes figures must use the library’s darts');
  for (const t of new Set(types)) assert.ok(scene.includes(`case '${t}'`), `notes element "${t}" has no drawing`);
});

test('retired renderers stay retired', () => {
  for (const rel of ['learn/engine/views/ArrayView.tsx', 'learn/engine/views/Linked.tsx', 'gate/solution/scenes/grids.tsx', 'gate/solution/scenes/graphs.tsx', 'viz/sketch.ts'])
    assert.ok(!fs.existsSync(path.join(SRC, rel)), `${rel} came back: draw with client/src/motion instead`);
});
