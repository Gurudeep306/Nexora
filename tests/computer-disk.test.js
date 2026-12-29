'use strict';
// Disks and virtual memory in the Computer Organisation course: the rules agree with a second engine in Python, and the drawn arm reaches its track.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/disk.ts')).href);

test('both engines agree on 450 random cases', async () => {
  const D = await load();
  let seed = 10;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const rpm = () => [3600, 6000, 7200, 10000, 15000][rnd(5)];
  const kinds = {
    number: () => { const [h, s] = [1 + rnd(32), 1 + rnd(200)]; return [rnd(500), rnd(h), rnd(s), h, s]; },
    place: () => [rnd(1e6), 1 + rnd(32), 1 + rnd(200)],
    wait: () => { const s = 4 + rnd(30); return [rpm(), s, rnd(s), rnd(s), rnd(120) / 10]; },
    file: () => [1 + rnd(300), rpm(), rnd(120) / 10, 10 + rnd(500), Boolean(rnd(2))],
    tour: () => [rnd(50), Array.from({ length: 1 + rnd(6) }, () => rnd(50))],
    page_bits: () => [20 + rnd(40), 1 + rnd(4), [2, 4, 8][rnd(3)]],
    levels: () => [24 + rnd(30), 1024 * 2 ** rnd(5), [4, 8][rnd(2)]],
    colours: () => [2 ** (12 + rnd(9)), 2 ** rnd(5), 2 ** (4 + rnd(3)), 2 ** (12 + rnd(3))],
    tlb: () => [rnd(20), rnd(100) / 100, 50 + rnd(100), 1 + rnd(4)],
  };
  const names = Object.keys(kinds);
  const cases = Array.from({ length: 450 }, (_, i) => [names[i % names.length], kinds[names[i % names.length]]()]);
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_disk.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' });
  assert.equal(py.status, 0, py.stderr);
  JSON.parse(py.stdout).forEach((theirs, i) => {
    const [kind, a] = cases[i];
    const ours = {
      number: () => D.numberOf(a.slice(0, 3), { surfaces: a[3], sectors: a[4] }),
      place: () => D.placeOf(a[0], { surfaces: a[1], sectors: a[2] }),
      wait: () => D.waitFor(...a).wait,
      file: () => D.fileTime(...a),
      tour: () => D.tour(...a).reduce((x, y) => x + y, 0),
      page_bits: () => D.pageBits(...a) ?? null,
      levels: () => D.levelsFor(...a),
      colours: () => D.overlap(...a).colours,
      tlb: () => D.withTlb(...a),
    }[kind]();
    if (typeof theirs === 'number') assert.ok(Math.abs(ours - theirs) <= 1e-6 * Math.max(1, theirs), `${JSON.stringify(cases[i])}: ${ours} and ${theirs}`);
    else assert.deepEqual(ours, theirs, JSON.stringify(cases[i]));
  });
});

test('the head of the drawn arm stands on the radius it was sent to', async () => {
  const D = await load();
  for (let r = 1.8; r <= 4.5; r += 0.3) {
    const t = (D.armTurn(r) * Math.PI) / 180;
    const x = D.DRIVE.pivot[0] + D.DRIVE.arm * Math.sin(t) - D.DRIVE.hub[0], y = D.DRIVE.pivot[1] - D.DRIVE.arm * Math.cos(t) - D.DRIVE.hub[1];
    assert.ok(Math.abs(Math.hypot(x, y) - r) < 1e-6);
    const a = (D.headAt(r) * Math.PI) / 180;
    assert.ok(Math.abs(Math.sin(a) * r - x) < 1e-6 && Math.abs(-Math.cos(a) * r - y) < 1e-6);
  }
});
