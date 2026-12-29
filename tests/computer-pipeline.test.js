'use strict';
// The pipeline of the Computer Organisation course: the engine in the browser and the one in Python agree on every
// cycle of random programs, on every kind of machine the lessons show.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/pipeline.ts')).href);

let seed = 11;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const pick = (a) => a[rnd(a.length)];
const reg = () => `R${1 + rnd(4)}`;
const line = () => {
  const op = pick(['ADD', 'SUB', 'MUL', 'DIV', 'LOAD', 'LOAD', 'STORE', 'BEQ', 'ADDI', 'LI']);
  if (op === 'LOAD' || op === 'STORE') return `${op} ${reg()}, ${rnd(9)}(${reg()})`;
  if (op === 'BEQ') return `BEQ ${reg()}, ${reg()}, 3`;
  if (op === 'ADDI') return `ADDI ${reg()}, ${reg()}, ${rnd(9)}`;
  return op === 'LI' ? `LI ${reg()}, 7` : `${op} ${reg()}, ${reg()}, ${reg()}`;
};

test('both engines agree on 600 random programs', async () => {
  const P = await load();
  const jobs = Array.from({ length: 600 }, () => {
    const code = P.parse(Array.from({ length: 2 + rnd(9) }, line).join('\n'), { MUL: 1 + rnd(4), DIV: 1 + rnd(6) });
    const four = !rnd(4);
    const m = { ...P.FIVE, ...(four ? { stages: ['IF', 'ID', 'EX', 'WB'], mem: '' } : {}), forward: !rnd(2), split: !rnd(2), oneMemory: !four && !rnd(3), buffers: !rnd(3), read: rnd(4) ? 'ID' : 'EX', decide: pick([undefined, undefined, 'ID', 'EX', 'WB']) };
    return { code, m };
  });
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_pipeline.py'], {
    cwd: root, encoding: 'utf8', maxBuffer: 1 << 28,
    input: JSON.stringify(jobs.map(({ code, m }) => ({
      code: code.map((c) => [c.writes ?? null, c.reads, c.cycles, c.kind]), stages: m.stages,
      options: { read: m.read, mem: m.mem, forward: m.forward, split: m.split, decide: m.decide ?? null, one_memory: m.oneMemory, buffers: m.buffers },
    }))),
  });
  assert.equal(py.status, 0, py.stderr);
  JSON.parse(py.stdout).forEach((want, n) => {
    const { code, m } = jobs[n];
    const say = JSON.stringify({ ...m, code: code.map((c) => c.text) });
    assert.deepEqual(P.schedule(code, m).map((r) => m.stages.map((s) => [r.start[s], r.end[s]])), want.span, say);
    const deps = P.dependences(code).map((d) => [d.kind, d.from + 1, d.to + 1, d.reg]).sort((a, b) => (a.join() < b.join() ? -1 : 1));
    assert.deepEqual(deps, want.deps.sort((a, b) => (a.join() < b.join() ? -1 : 1)), say);
  });
});

test('renaming leaves only the real needs, and every value still comes from the same instruction', async () => {
  const P = await load();
  for (let n = 0; n < 200; n++) {
    const code = P.parse(Array.from({ length: 2 + rnd(9) }, line).join('\n'));
    const renamed = P.dependences(P.rename(code));
    const raw = (d) => d.filter((x) => x.kind === 'RAW').map((x) => `${x.from}-${x.to}`).sort();
    assert.deepEqual(renamed.filter((d) => d.kind !== 'RAW'), []);
    assert.deepEqual(raw(renamed), raw(P.dependences(code)));
  }
});

test('reservation tables: starts at the gaps of the best cycle never collide, and no steady smaller gap is free', async () => {
  const P = await load();
  for (let n = 0; n < 200; n++) {
    const table = Array.from({ length: 3 }, () => Array.from({ length: 6 }, (_, t) => t + 1).filter(() => !rnd(3)));
    const { best, forbidden } = P.states(table);
    const starts = [0];
    for (let k = 0; k < 24; k++) starts.push(starts.at(-1) + best.gaps[k % best.gaps.length]);
    for (const row of table) {
      const used = starts.flatMap((s) => row.map((t) => s + t));
      assert.equal(new Set(used).size, used.length, JSON.stringify({ table, best }));
    }
    assert.ok(best.mean >= Math.max(1, ...table.map((r) => r.length)) - 1e-9, 'never below the busiest row');
    for (let g = 1; g < best.mean; g++) assert.ok(forbidden.some((f) => f % g === 0), `gap ${g} would do`);
  }
});

test('what cannot be read is explained', async () => {
  const P = await load();
  assert.throws(() => P.parse('ADD R1, R2'), /cannot be read/);
  assert.throws(() => P.parse('LOAD R1'), /cannot be read/);
  assert.throws(() => P.parse('\n'), /no instruction yet/);
});
