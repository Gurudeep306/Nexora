'use strict';
// The revision figures: what they show is what the answer keys use, every step
// fits its line, and a bad figure file is refused.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'revision', f)).href);

test('both tables are the ones the chapter scripts check', () => {
  const py = 'import json,_closure,_tables11\nprint(json.dumps([_closure.as_typescript(), _tables11.as_typescript()]))';
  const [closure, decidable] = JSON.parse(execFileSync('python3', ['-c', py], { cwd: path.join(root, 'content/gate-notes/_checks/toc'), encoding: 'utf8' }));
  const file = (f) => fs.readFileSync(path.join(root, 'client/src/motion', f), 'utf8').trim();
  assert.equal(file('turing/closureTable.ts'), closure.trim(), 'run _closure.py --write');
  assert.equal(file('revision/decidableTable.ts'), decidable.trim(), 'run _tables11.py --write');
});

test('every step has a title and a reason that fit', async () => {
  const { tableFrames, pathFrames } = await load('frames.ts');
  const { CASES, TABLES, tableOf } = await load('rules.ts');
  const all = [...Object.values(TABLES).map(tableFrames), ...Object.keys(TABLES).flatMap((n) => TABLES[n].rows.map((r) => tableFrames(tableOf(n, [r.id])))), ...Object.keys(CASES).map(pathFrames)];
  for (const frames of all) {
    assert.ok(frames.length >= 2 && frames.length <= 9);
    for (const f of frames) {
      assert.ok(f.title.length <= 60, f.title);
      assert.ok(f.text.length <= 260 && !/—|undefined|NaN/.test(f.title + f.text), f.text);
    }
  }
});

test('a language gets a no at every gate above its class, and one yes', async () => {
  const { CASES, GATES } = await load('rules.ts');
  for (const [id, c] of Object.entries(CASES)) {
    assert.equal(c.why.length, Math.min(c.at + 1, GATES.length), id);
    c.why.forEach((w, i) => assert.match(w, i === c.at ? /^Yes\. / : /^No\. /, `${id} ${i}`));
  }
});

test('the figure files are good, and bad ones are refused', async () => {
  const { figureProblems } = await import(pathToFileURL(path.join(root, 'client/src/motion/figures.ts')).href);
  const dir = path.join(root, 'content/gate-notes/toc/machines');
  const files = fs.readdirSync(dir).filter((f) => f.startsWith('toc-11-'));
  assert.ok(files.length >= 3);
  for (const f of files) assert.deepEqual(figureProblems(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))), [], f);
  const base = { kind: 'revision', title: 'T' };
  for (const bad of [base, { ...base, show: 'table', table: 'x' }, { ...base, show: 'path', cases: ['equal'] }, { ...base, show: 'path', cases: ['equal', 'toString'] }, { ...base, show: 'table', table: 'closure', extra: 1 }, { ...base, show: 'table', table: 'closure', rows: ['nope'] }]) assert.ok(figureProblems(bad).length, JSON.stringify(bad));
});
