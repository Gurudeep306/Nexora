'use strict';
// Compiler Design, chapters 9 and 10: the interpreter that draws the figures and the one the lessons' check scripts
// use were written apart. They must agree on every program of the lessons and on many made at random; and the
// drawing of activation records must keep every shape in its place.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'compiler', f)).href);
const SCOPES = ['static', 'dynamic'];
const RULES = ['value', 'reference', 'result', 'name', 'need'];

/** The same numbers on every machine. */
function dice(seed) {
  return (n) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * n);
  };
}
/** A small program with globals, nested procedures, arrays and calls. It always ends. */
function invent(seed) {
  const d = dice(seed);
  const pick = (xs) => xs[d(xs.length)];
  const NAMES = ['x', 'y', 'z'];
  const num = () => String(1 + d(6));
  const expr = (n = 2) => (n && d(2) ? `${expr(n - 1)} ${pick(['+', '-', '*'])} ${expr(n - 1)}` : pick([...NAMES, num(), 'A[0]', 'A[1]']));
  const target = () => pick([...NAMES, 'A[1]', 'A[0]']);
  const arg = () => (d(3) ? target() : expr(1));
  const stmts = (n, calls, own) =>
    Array.from({ length: n }, () => {
      const k = d(6);
      if (k === 0 && calls.length) return `${pick(calls)}(${arg()}, ${arg()});`;
      if (k === 1) return `print(${target()});`;
      if (k === 2 && own.length) return `int ${own.pop()} = ${expr(1)};`;
      if (k === 3) return `if (${target()} > ${num()}) ${target()} = ${expr(1)};`;
      if (k === 4) return `${target()} ${pick(['+=', '-='])} ${num()};`;
      return `${target()} = ${expr()};`;
    });
  const params = () => pick([['x', 'y'], ['y', 'z'], ['z', 'x'], ['a', 'b']]);
  const fn = (name, calls, inner = []) => {
    const p = params();
    return [`void ${name}(${p.join(', ')}) {`, ...inner, ...stmts(3 + d(3), calls, NAMES.filter((n) => !p.includes(n) && d(2))), '}'];
  };
  return ['int x = 1, y = 2, z = 3;', 'int A[2] = {4, 5};', ...fn('p', []), ...fn('q', ['p', 'r'], fn('r', ['p'])), 'void main() {', ...stmts(2, [], NAMES.filter(() => !d(3))), `q(${arg()}, ${arg()});`, `p(${arg()}, ${arg()});`, 'print(x, y, z, A[0], A[1]);', '}'];
}

const dir = path.join(root, 'content', 'gate-notes', 'cd', 'machines');
const figures = () => fs.readdirSync(dir).filter((f) => /^cd-(09|10)-/.test(f)).map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]);

test('the figures and the check scripts run every program alike, under both scope rules and all five passing rules', async () => {
  const { readProgram } = await load('runtime/lang.ts');
  const { run } = await load('runtime/run.ts');
  const own = figures().flatMap(([, s]) => [s.data?.program, ...(s.data?.tries ?? []).map((t) => t.lines)].filter((p) => p?.some((l) => l.includes('main'))).map((p) => p.map((l) => l.replace(/\bN\b/g, '3'))));
  const programs = [...own, ...Array.from({ length: 400 }, (_, i) => invent(i + 1))];
  const cases = programs.flatMap((program) => SCOPES.flatMap((scope) => RULES.map((by) => ({ program, scope, by }))));
  const r = spawnSync('python3', ['-B', 'content/gate-notes/_checks/cd/_lib09.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
  assert.equal(r.status, 0, r.stderr);
  let ran = 0;
  r.stdout.trim().split('\n').forEach((line, i) => {
    const { program, scope, by } = cases[i];
    let got;
    try {
      const x = run(readProgram(program), { scoping: scope, passing: by });
      const at = (f) => (f && f.n ? f.n - 1 : -1);
      const depth = (f) => (f.n ? 1 + depth(f.control) : 0);
      got = { out: x.out, gone: Boolean(x.gone), calls: x.frames.slice(1).map((f) => [f.fn, at(f.control), at(f.access), f.depth]), most: Math.max(...x.frames.map(depth)) };
      ran++;
    } catch {
      got = { error: true };
    }
    assert.deepEqual(got, JSON.parse(line), `${scope}, ${by}:\n${program.join('\n')}`);
  });
  assert.ok(ran > cases.length / 2, `only ${ran} of ${cases.length} programs ran to the end`);
});

test('activation records: nothing overlaps, nothing leaves the picture, and nothing moves between steps', async () => {
  const { layoutRecords } = await load('records/layout.ts');
  const { isRecords } = await load('records/picture.ts');
  const { viewOf } = await load('spec.ts');
  const { offered } = await load('view.ts');
  let seen = 0;
  for (const [file, s] of figures()) {
    const v = viewOf(s.view);
    if (!v.make) continue;
    for (const input of offered(v.controls?.(s.data ?? {}) ?? [])) {
      const l = v.make(s.data ?? {}, input);
      if (!isRecords(l)) continue;
      assert.equal(l.pictures.length, l.frames.length, `${file}: one picture for each step`);
      for (const width of [238, 640]) {
        const lay = layoutRecords(l.pictures, width);
        const home = new Map();
        lay.steps.forEach((items, k) => {
          const at = `${file} at ${width} px, step ${k + 1}`;
          assert.equal(new Set(items.map((i) => i.id)).size, items.length, `${at}: two shapes share a name`);
          const cards = items.filter((i) => i.k === 'rect' && i.cls === 'rc-card');
          for (const i of items) {
            if (i.k === 'rect') assert.ok(i.x >= 0 && i.y >= 0 && i.x + i.w <= lay.w + 0.5 && i.y + i.h <= lay.h + 0.5, `${at}: ${i.id} leaves the picture`);
            // Arrows and texts: every number of a path lies inside.
            if (i.k === 'path') for (const [, x, y] of i.d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)) assert.ok(+x >= -0.5 && +x <= lay.w + 0.5 && +y >= -0.5 && +y <= lay.h + 0.5, `${at}: the arrow ${i.id} leaves the picture`);
          }
          cards.forEach((a, i) =>
            cards.slice(i + 1).forEach((b) => {
              const over = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
              const inside = (p, q) => p.x >= q.x && p.y >= q.y && p.x + p.w <= q.x + q.w && p.y + p.h <= q.y + q.h;
              assert.ok(!over || (l.pictures[k].nest && (inside(a, b) || inside(b, a))), `${at}: ${a.id} and ${b.id} overlap`);
            }),
          );
          for (const c of cards) {
            const was = home.get(c.id);
            // Data that is being placed (i:) moves from one area to the next: that is the picture.
            if (was && !file.includes('-gc') && !c.id.startsWith('i:')) assert.equal(`${c.x},${c.w}`, was, `${at}: ${c.id} moved`);
            home.set(c.id, `${c.x},${c.w}`);
          }
        });
        seen++;
      }
    }
  }
  if (figures().length) assert.ok(seen > 0);
});

test('static, stack or heap: the first place that can hold it, tried on every kind of data', async () => {
  const { placeOf } = await load('views/runtime.ts');
  for (const size of ['known', 'late'])
    for (const copies of ['one', 'many'])
      for (const dies of ['end', 'call', 'free']) {
        // What each place can do, said on its own: a fixed address, a life that ends with the call, any life.
        const can = { Static: size === 'known' && copies === 'one' && dies !== 'free', Stack: dies === 'call', Heap: true };
        assert.equal(placeOf({ name: 'x', size, copies, dies }), Object.keys(can).find((k) => can[k]));
      }
});

test('boxes inside boxes: the declaration found in the text is the variable the run uses', async () => {
  const { readProgram } = await load('runtime/lang.ts');
  const { run } = await load('runtime/run.ts');
  const { visible } = await load('views/scope.ts');
  let reads = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const lines = invent(seed);
    const p = readProgram(lines);
    const born = new Map();
    try {
      run(p, {}, (e) => {
        if (e.t === 'let') born.set(e.slot, e.line);
        if (e.t !== 'read' || e.slot.proc) return;
        const line = born.get(e.slot) ?? p.fns.find((f) => f.name === e.frame.fn).line;
        const hit = visible(p, e.line).find((v) => v.name === e.slot.name && !v.hidden);
        // A variable read in its own declaration (int x = x + 1) is the one line where text order is finer than lines.
        if (new RegExp(`^int ${e.slot.name} =`).test(lines[e.line - 1])) return;
        assert.equal(hit?.line, line, `${e.slot.name} on line ${e.line}:\n${lines.join('\n')}`);
        reads++;
      });
    } catch (x) {
      if (x.code === 'ERR_ASSERTION') throw x;
    }
  }
  assert.ok(reads > 1000);
});
