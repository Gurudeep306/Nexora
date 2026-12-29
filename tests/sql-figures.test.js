'use strict';
// SQL figures and queries (docs/ui/sql-figures.md): each is sound with the answers of a real PostgreSQL, stands
// inside its stage at every width, and moves without a jump from step to step.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src', f)).href);

/** The figures of the built lessons: with their answers in them. */
const built = () => {
  const out = new Map();
  const walk = (x) => {
    if (!x || typeof x !== 'object') return;
    if (x.kind === 'sql' && x.view && x.data) out.set(`${x.title} (${x.view})`, x);
    for (const y of Object.values(x)) walk(y);
  };
  for (const f of fs.readdirSync(path.join(root, 'src/gate/notes'))) if (/^[a-z]+\.json$/.test(f) && fs.readFileSync(path.join(root, 'src/gate/notes', f), 'utf8').includes('"kind":"sql"')) walk(JSON.parse(fs.readFileSync(path.join(root, 'src/gate/notes', f), 'utf8')));
  return out;
};

const off = (it, w, h) => {
  if (it.k === 'rect') return it.x < -3 || it.y < -3 || it.x + it.w > w * 1.09 + 3 || it.y + it.h > h + 4;
  return it.x !== undefined && (it.x < -3 || it.y < -3 || it.x > w * 1.09 || it.y > h + 4);
};

test('every figure of the built lessons is sound, on the stage, and moves smoothly', async () => {
  const [S, N, L, B, P, V] = await Promise.all(['motion/sql/spec.ts', 'motion/network/spec.ts', 'motion/network/panels/index.ts', 'motion/network/between.ts', 'motion/network/picture.ts', 'motion/compiler/view.ts'].map(load));
  const all = built();
  assert.ok(all.size >= 12, `${all.size} figures`);
  for (const [name, spec] of all) {
    assert.deepEqual(S.sqlFigureProblems(spec), [], name);
    const view = S.viewOf(spec.view);
    // A task has no steps of its own: what it draws for the right answer is looked at.
    let run;
    if (view.make) run = view.make(spec.data, V.firstInput(view.controls?.(spec.data) ?? []));
    else {
      const task = view.task(spec.data);
      const said = task.check(task.answer);
      assert.ok(said.ok, `${name}: its own answer is refused`);
      run = said.show;
    }
    if (!run || !P.isNet(run)) continue;
    for (const w of [spec.wide ? N.PHONE_WIDE : N.PHONE, 640, 860]) {
      const lay = L.layoutNet(run.panels, w);
      lay.steps.forEach((items, i) => {
        const at = `${name} at ${w} px, step ${i + 1}`;
        const ids = items.map((x) => x.id);
        assert.equal(new Set(ids).size, ids.length, `${at}: an id is used twice: ${ids.find((x, k) => ids.indexOf(x) !== k)}`);
        for (const it of items) assert.ok(!off(it, w, lay.h), `${at}: ${it.id} is off the stage`);
        if (!i) return;
        const move = B.change(lay.steps[i - 1], items);
        assert.ok(move.ms <= 2200, `${at}: takes ${move.ms} ms`);
        const [last, will] = [move.at(move.ms), B.still(items)];
        for (const [id, p] of will) for (const k of ['x', 'y', 'o']) if (p[k] !== undefined) assert.ok(Math.abs(last.get(id)[k] - p[k]) < 0.2, `${at}: ${id} ends at the wrong ${k}`);
      });
    }
  }
});

test('names over tables beside each other never touch', async () => {
  const [{ layout }, { textWidth }] = await Promise.all(['motion/sql/rel.ts', 'motion/layout.ts'].map(load));
  const one = (id, name) => ({ id, name, cols: [{ name: 'x' }], rows: [{ id: '1', cells: ['1'] }] });
  for (const w of [238, 640]) {
    const [items] = layout([{ id: 'r', kind: 'rel', tables: [one('a', 'With the bridge'), one('b', 'Without it')] }], w).steps;
    const [a, b] = ['a:name', 'b:name'].map((id) => items.find((x) => x.id === id));
    assert.ok(a.y !== b.y || a.x + textWidth(a.t, 12.5, true, 600) < b.x, `at ${w} px`);
  }
});

test('an empty line in a statement leaves room', async () => {
  const { lines, layout } = await load('motion/sql/code.ts');
  assert.deepEqual(lines('SELECT 1\n\nSELECT 2', 80).map((l) => l.down > 0), [false, true]);
  assert.ok(layout([{ id: 'q', kind: 'sql', text: 'SELECT 1\n\nSELECT 2' }], 400).h > layout([{ id: 'q', kind: 'sql', text: 'SELECT 1\nSELECT 2' }], 400).h);
});

test('the course map: one question for each chapter, with PostgreSQL\'s own answers', () => {
  const root = require('node:path').join(__dirname, '..');
  const { execFileSync } = require('node:child_process');
  execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', 'scripts/gate-notes/sql-course-map.mjs', '--check'], { cwd: root, stdio: 'pipe' });
  const src = require('node:fs').readFileSync(`${root}/client/src/motion/sql/course.gen.ts`, 'utf8');
  const chapters = require('node:fs').readdirSync(`${root}/content/gate-notes/sql`).filter((d) => /^\d\d-/.test(d));
  for (const c of chapters) assert.ok(src.includes(`'${c.slice(3)}':`), `chapter ${c} has no question in client/src/motion/sql/course.ts`);
});
