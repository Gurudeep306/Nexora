'use strict';
// Main memory in the Computer Organisation course: the rules behind the figures agree with a second engine in Python.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/memory.ts')).href);

test('both engines agree on 550 random cases', async () => {
  const M = await load();
  let seed = 8;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const kinds = {
    lines: () => [1 + rnd(5000)],
    refresh: () => [2 ** (3 + rnd(12)), 10 + rnd(100), 1 + rnd(64)],
    chips: () => [1024 * (1 + rnd(64)), 1 + rnd(64), 1024 * (1 + rnd(16)), 1 + rnd(16)],
    decoders: () => [2 + rnd(300), [2, 4, 8, 16][rnd(4)]],
    ranges: () => [Array.from({ length: 4 + rnd(8) }, () => '01x?'[rnd(4)]).join('')],
    banks_met: () => [1 + rnd(40), 1 + rnd(16)],
    read_block: () => [1 + rnd(12), 1 + rnd(8), rnd(4), 1 + rnd(12), 1 + rnd(4)],
    stores: () => [100 + rnd(900), 1 + rnd(8), 1 + rnd(20), rnd(90)],
    average: () => [[[1 + rnd(9), rnd(100) / 100], [10 + rnd(90), rnd(100) / 100], [500 + rnd(900), 1]], Boolean(rnd(2))],
    block_hits: () => [Array.from({ length: 20 }, () => rnd(16)), 1 + rnd(6)],
    walk: () => [1 + rnd(6), 1 + rnd(6), Boolean(rnd(2))],
  };
  const names = Object.keys(kinds);
  const cases = Array.from({ length: 550 }, (_, i) => [names[i % names.length], kinds[names[i % names.length]]()]);
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_memory.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' });
  assert.equal(py.status, 0, py.stderr);
  const near = (a, b, at) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${at}: ${a} and ${b}`);
  JSON.parse(py.stdout).forEach((theirs, i) => {
    const [kind, a] = cases[i];
    const at = JSON.stringify(cases[i]);
    if (kind === 'refresh') {
      const r = M.refresh(...a);
      [r.busy, r.share, r.every].forEach((v, k) => near(v, theirs[k], at));
    } else if (kind === 'average') near(M.average(a[0].map(([time, hit]) => ({ name: '', time, hit })), a[1]), theirs, at);
    else {
      const ours = {
        lines: () => M.lines(...a),
        chips: () => { const c = M.chips({ words: a[0], bits: a[1] }, { words: a[2], bits: a[3] }); assert.equal(c.total, c.wide * c.deep); return [c.wide, c.deep]; },
        decoders: () => M.decoders(...a).reduce((x, y) => x + y, 0),
        // Neighbouring stretches are joined by the other engine.
        ranges: () => M.ranges(...a).reduce((out, [f, t]) => { if (out.length && out.at(-1)[1] === f - 1) out.at(-1)[1] = t; else out.push([f, t]); return out; }, []),
        banks_met: () => M.banksMet(...a),
        read_block: () => M.readBlock(...a).at(-1).bus[1],
        stores: () => M.storeWords(200, a[1], a[2], a[3]).concat(M.storeWords(2000, a[1], a[2], a[3]).slice(200)).filter((p) => p.bus[0] < a[0]).length,
        block_hits: () => M.blockHits(...a).filter(Boolean).length,
        walk: () => M.walk(...a),
      }[kind]();
      assert.deepEqual(ours, theirs, at);
    }
  });
});

test('a pattern matches exactly the addresses of its ranges', async () => {
  const M = await load();
  for (const p of ['11001xxx', 'x01?', '1xx0', 'xxxx']) {
    const inside = new Set(M.ranges(p).flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)));
    for (let a = 0; a < 2 ** p.length; a++) assert.equal(M.matches(p, a), inside.has(a), `${p} ${a}`);
  }
  assert.equal(M.hex(51200, 16), 'C800');
});
