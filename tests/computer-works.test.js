'use strict';
// The machines of the COA course that work in the reader's hands (docs/ui/live-3d.md): number wheels that carry, and a
// plane of magnetic rings.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const at = (f) => path.join(__dirname, '..', f);
const load = (f) => import(pathToFileURL(at(`client/src/motion/computer/${f}`)).href);

function kinds(file) {
  const b = fs.readFileSync(at(`public/coa/parts/${file}.glb`));
  return new Set(JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')).nodes.filter((n) => n.name?.includes('|')).map((n) => n.name.split('|')[0]));
}

test('both models hold every kind of part once', () => {
  const [wheels, cores] = [kinds('wheels'), kinds('cores')];
  for (const k of ['base', 'cover', 'dial', 'gears', 'finger', 'star', 'axle', 'click']) assert.ok(wheels.has(k), `wheels: ${k}`);
  for (const k of ['rest', 'ring', 'sense', ...[0, 1, 2, 3].flatMap((i) => [`row~${i}`, `col~${i}`])]) assert.ok(cores.has(k), `cores: ${k}`);
});

test('the wheels show the number, and a carry is one push from 9 to 0', async () => {
  const { stand, pushed } = await load('beyond/rules/wheels.ts');
  for (let n = 0; n < 1000; n++) {
    const digits = stand(n).map((p) => p % 10);
    assert.equal(digits[0] + 10 * digits[1] + 100 * digits[2], n);
    for (const k of [0, 1, 2]) {
      // The end of a turn is the next number, whichever wheel is turned.
      assert.deepEqual(stand(n, k, 1).map((p) => p % 10), stand(n + 10 ** k).map((p) => p % 10), `${n} + ${10 ** k}`);
      // Only a wheel that leaves 9 moves the next one, and lower wheels never move.
      const half = stand(n, k, 0.5);
      half.forEach((p, i) => assert.equal(p % 1 !== 0, i === k || (i > k && [...Array(i - k)].every((_, j) => digits[k + j] === 9)), `${n}, wheel ${k}, looked at ${i}`));
    }
  }
  let last = 0;
  for (let i = 1; i <= 100; i++) {
    const now = pushed(i / 100);
    assert.ok(now >= last && now <= 1, `the star never turns back (${i})`);
    last = now;
  }
  assert.ok(pushed(0.001) < 0.01 && pushed(0.999) > 0.99 && Math.abs(pushed(0.5) - 0.5) < 1e-9);
});

test('finger and star have the measures of the model, and meet just at 9 and at 0', async () => {
  const { GAP, REACH, STAR } = await load('beyond/rules/wheels.ts');
  const source = fs.readFileSync(at('scripts/coa/parts/works.py'), 'utf8');
  assert.ok(source.includes(`PITCH, REACH, STAR = ${GAP}, ${REACH}, ${STAR}`));
  const [a, b] = [18 * (Math.PI / 180), 30 * (Math.PI / 180)];
  assert.ok(Math.abs(REACH * Math.sin(a) - STAR * Math.sin(b)) < 0.01, 'their tips touch at the same height');
  assert.ok(Math.abs(REACH * Math.cos(a) + STAR * Math.cos(b) - GAP / 2) < 0.01, 'and reach each other');
});
