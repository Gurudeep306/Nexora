'use strict';
// The live chips of the COA course (docs/ui/live-3d.md): every scene has its model, a part that a lab may light or pull
// out is in it, and the live camera starts where the picture was taken.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const at = (f) => path.join(__dirname, '..', f);
const load = (f) => import(pathToFileURL(at(`client/src/motion/computer/${f}`)).href);
const STOP = { core: 'live/core', chip: 'live/chip', whole: 'live/chip', board: 'live/board', package: 'live/package' };

function nodes(file) {
  const b = fs.readFileSync(at(`public/coa/${file}.glb`));
  return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')).nodes.filter((n) => n.name?.includes('|')).map((n) => n.name.split('|')[0]);
}

test('every scene has a model with its parts', async () => {
  const { SCENES } = await load('beyond/kit/scenes.ts');
  const source = fs.readFileSync(at('client/src/motion/computer/live/chip/LiveChip.tsx'), 'utf8');
  for (const [id, file] of Object.entries(STOP)) assert.ok(source.includes(`${id}: '${file}'`), `${id} is drawn from ${file}`);
  for (const [id, scene] of Object.entries(SCENES)) {
    const has = nodes(STOP[id] ?? `parts/${id}`);
    if (has.length === 1) continue; // one skin, cut into blocks by the parts of the scene
    const names = id === 'board' ? ['package', 'firmware', 'ssd', 'power'] : scene.parts.map((p) => p.id);
    // The package of the board is a model of its own.
    for (const p of names) assert.ok(p === 'package' || has.includes(p), `${id}: no part ${p} in its model (${[...new Set(has)].join(', ')})`);
  }
});

test('blocks lie on their plate, and pages on their block', async () => {
  const { SCENES } = await load('beyond/kit/scenes.ts');
  const { inside } = await load('live/chip/places.ts');
  for (const id of ['core', 'whole', 'gpu', 'lanes', 'grid', 'bank', 'flash']) {
    const { parts, plate } = SCENES[id];
    for (const p of parts) assert.ok(Math.abs(p.x) + p.w / 2 <= plate[0] / 2 + 0.01 && Math.abs(p.z) + p.d / 2 <= plate[1] / 2 + 0.01, `${id}: ${p.id} hangs over the edge`);
    const on = parts.filter((p) => inside(p, SCENES[id])).map((p) => p.id);
    assert.ok(id === 'flash' ? on.length === 96 && on.every((p) => p[0] === 'p') : on.length === 0, `${id}: ${on}`);
  }
});

test('the live chip starts from where its picture was taken', async () => {
  const { SCENES } = await load('beyond/kit/scenes.ts');
  const { eyeOf, under } = await load('live/chip/places.ts');
  const { seen } = await load('beyond/zoom/camera.ts');
  for (const [id, { cam }] of Object.entries(SCENES)) {
    for (const [x, y] of [[50, 50], [20, 70], [85, 40]]) {
      const p = under(cam, x, y);
      const s = seen(cam, [p[0], -p[2], p[1]]);
      assert.ok(Math.abs(50 + (s.x / (4 / 3)) * 50 - x) < 0.01 && Math.abs(50 + s.y * 50 - y) < 0.01, `${id}: ${x}, ${y}`);
    }
    const { eye, at: look } = eyeOf(cam);
    assert.ok(eye[1] > look[1], `${id} is seen from above`);
  }
});
