'use strict';
// The live 3D things of the COA course (docs/ui/live-3d.md): everything that a step lights, moves or runs along is in
// the model's file, and every part that can be tapped has its words.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = () => import(pathToFileURL(path.join(__dirname, '../client/src/motion/computer/live/things.ts')).href);

function pieces(file) {
  const b = fs.readFileSync(path.join(__dirname, '../public/coa/parts', `${file}.glb`));
  const head = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
  return [...new Set(head.nodes.filter((n) => n.name?.includes('|')).map((n) => n.name.split('|')[0]))];
}

test('every part a thing names is in its model, and has words', async () => {
  const { THINGS, isOf, partsOf } = await load();
  for (const [id, t] of Object.entries(THINGS)) {
    const has = pieces(t.file);
    const there = (name, where) => assert.ok(has.some((p) => isOf(p, name)), `${id}, ${where}: no part "${name}" in ${t.file}.glb (${has.join(', ')})`);
    assert.equal(t.ids.length, t.photo.parts.length, `${id}: one part for each point of the picture`);
    for (const p of partsOf(t)) { there(p.id, 'parts'); assert.ok(p.name && p.says.length > 20, `${id}: ${p.id} says something`); }
    for (const name of [...(t.hidden ?? []), ...Object.keys(t.home ?? {}), ...Object.keys(t.apart ?? {})]) there(name, 'apart, home or hidden');
    for (const [name, pin] of Object.entries(t.pins ?? {})) { assert.ok(t.ids.includes(name) || t.more?.some((m) => m.id === name), `${id}: pin of ${name}`); if (typeof pin === 'string') there(pin, 'pins'); }
    t.steps.forEach((s, i) => {
      const at = `step ${i + 1}`;
      for (const name of [...(s.lit ?? []), ...(s.show ?? []), ...Object.keys(s.pose ?? {}), ...(typeof s.near === 'string' ? [s.near] : [])]) there(name, at);
      for (const w of s.ways ?? []) { assert.ok(w.by.length > 1, `${id}, ${at}: a way has two ends`); for (const q of w.by) if (typeof q === 'string') there(q, at); }
    });
  }
});

test('the relay closes its contact and opens it again', async () => {
  const { THINGS } = await load();
  // The middle of the lower spring's point, 3.7 from where the spring is held; the gap to the next one is 0.16.
  const lift = THINGS.relay.steps.map((s) => Math.sin(s.pose?.['contacts~0']?.turn ?? 0) * 3.7);
  assert.equal(lift[0], 0);
  assert.ok(Math.abs(Math.max(...lift) - 0.16) < 0.02, 'the points meet, and do not go through each other');
  assert.equal(lift.at(-1), 0);
});
