'use strict';
// The editors of the dependency labs take what a reader types: the limit counts letters, not lines.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'content/gate-notes/dbms/machines');
const spec = import(pathToFileURL(path.join(root, 'client/src/motion/database/spec.ts')).href);
const files = fs.readdirSync(dir).filter((f) => /^dbms-0[78]-/.test(f)).map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))])

test('every editor of chapters 7 and 8 has room for six dependencies', async () => {
  const { viewOf } = await spec
  let seen = 0
  for (const [f, s] of files) {
    if (!s.view) continue
    for (const c of viewOf(s.view).controls?.(s.data) ?? []) {
      if (c.kind !== 'lines') continue
      seen++
      const need = Math.max('ABC -> DEF\n'.length * 6, ...c.tries.map((t) => t.lines.join('\n').length))
      assert.ok(c.max >= need, `${f}: ${c.key} takes ${c.max} letters, ${need} are needed`)
    }
  }
  assert.ok(seen >= 5, `${seen} editors found`)
})

test('the normalisation lab meets each goal with its own solution, and never at the start', async () => {
  const { viewOf } = await spec
  const s = files.find(([f]) => f === 'dbms-08-own-table.json')[1]
  const v = viewOf(s.view)
  for (const g of v.goals(s.data)) {
    assert.ok(g.met(g.solution), g.ask)
    assert.ok(!g.met({ fds: s.data.tries[0].fds.replaceAll(';', '\n'), more: '', see: 'all' }), `${g.ask} is done before the reader starts`)
    for (const see of ['all', 'closures', 'keys', 'form', '3nf', 'bcnf']) assert.ok(v.make(s.data, { ...g.solution, see }).frames.length > 1, see)
  }
})
