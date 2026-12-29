'use strict';
// How a chip is made (docs/gate/coa/BEYOND.md, chapter 17): the rules behind the labs, against known values and an
// independent way of counting.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const rules = () => import(pathToFileURL(path.join(__dirname, '../client/src/motion/computer/beyond/rules/fab.ts')).href);
const pictures = path.join(__dirname, '../public/coa/fab');

test('a gate with more sides closes better, and none beats 60 mV', async () => {
  const { swing, leak } = await rules();
  for (let nm = 10; nm <= 40; nm++) {
    const [flat, fin, sheets] = ['flat', 'fin', 'sheets'].map((s) => swing(s, nm));
    assert.ok(flat > fin && fin > sheets && sheets > 60, `${nm} nm`);
    assert.ok(leak('flat', nm) > leak('sheets', nm));
    if (nm > 10) assert.ok(swing('flat', nm - 1) > flat, 'shorter is worse');
  }
});

test('the wafer holds only whole chips, and none twice', async () => {
  const { dies, USED } = await rules();
  for (const [w, h] of [[10, 10], [14, 14], [20, 20], [25, 32]]) {
    const all = dies(w, h);
    assert.equal(new Set(all.map((d) => `${d.x} ${d.y}`)).size, all.length);
    for (const d of all) for (const x of [d.x, d.x + w]) for (const y of [d.y, d.y + h]) assert.ok(Math.hypot(x, y) <= USED);
    // Counted again row by row: how many fit between the rims at the wider end of the row.
    let n = 0;
    for (let y = -40 * h; y < 40 * h; y += h) { const far = Math.max(Math.abs(y), Math.abs(y + h)); if (far <= USED) n += 2 * Math.floor(Math.sqrt(USED ** 2 - far ** 2) / w); }
    assert.equal(all.length, n, `${w} × ${h}`);
  }
});

test('faults on many wafers follow the rule of the lesson', async () => {
  const { dies, faults, hit, good } = await rules();
  for (const [w, h] of [[10, 10], [25, 32]]) {
    const all = dies(w, h);
    let works = 0;
    for (let seed = 1; seed <= 150; seed++) { const at = faults(0.1, seed); works += all.filter((d) => !hit(d, at)).length; }
    assert.ok(Math.abs(works / (150 * all.length) - good(w * h, 0.1)) < 0.03, `${w} × ${h}`);
  }
  assert.deepEqual(faults(0.1, 5), faults(0.2, 5).slice(0, faults(0.1, 5).length), 'the same faults stay when more come');
});

test('a mask beside its place', async () => {
  const { touch, SHIFTS } = await rules();
  assert.deepEqual(SHIFTS.map((s) => +touch(s).toFixed(2)), [1, 0.44, 0]);
});

test('every picture of the labs is there', async () => {
  const want = ['shapes', 'sand', 'euv', 'stack', ...['100', '200', '400', '800'].map((n) => `wafer-${n}`), ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `print-1-${n}`), 'print-2-1', 'print-2-2'];
  for (const n of [3, 4, 5, 6, 7, 8]) for (const k of [0, 1, 2]) want.push(`print-2-${n}-${k}`);
  for (const f of want) assert.ok(fs.existsSync(path.join(pictures, `${f}.webp`)), f);
});
