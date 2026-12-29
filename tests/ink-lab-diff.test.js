// Lab output diff (docs/redesign/03-learn.md §I3): Myers line diff, byte for
// byte comparison, trailing spaces made visible, the final newline in words.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'lib', 'lineDiff.ts')).href)

// Rebuild both sides from the ops: every diff must be a true edit script.
function sides(ops) {
  return { a: ops.filter((o) => o.kind !== 'add').map((o) => o.text), b: ops.filter((o) => o.kind !== 'del').map((o) => o.text) }
}

test('the diff is a minimal edit script that rebuilds both sides', async () => {
  const { diffLines } = await load()
  const cases = [
    [[], []],
    [['1', '2', '3'], ['1', '2', '3']],
    [['1', '2', '3'], ['1', '3', '3']],
    [['a', 'b', 'c', 'a', 'b', 'b', 'a'], ['c', 'b', 'a', 'b', 'a', 'c']],
    [[], ['x', 'y']],
    [['x', 'y'], []],
  ]
  for (const [a, b] of cases) {
    const ops = diffLines(a, b)
    assert.deepEqual(sides(ops), { a, b })
  }
  // Myers' classic example has 5 edits.
  const ops = diffLines(['a', 'b', 'c', 'a', 'b', 'b', 'a'], ['c', 'b', 'a', 'b', 'a', 'c'])
  assert.equal(ops.filter((o) => o.kind !== 'same').length, 5)
})

test('a wrong line is reported as one differing line with numbers on both sides', async () => {
  const { compareOutput, diffSummary } = await load()
  const c = compareOutput('1\n2\n3\n', '1\n3\n3\n')
  assert.equal(c.same, false)
  assert.equal(c.differing, 1)
  assert.equal(diffSummary(c), '1 line differs')
  const del = c.ops.find((o) => o.kind === 'del')
  const add = c.ops.find((o) => o.kind === 'add')
  assert.deepEqual([del.text, del.a, add.text, add.b], ['2', 2, '3', 2])
  assert.equal(diffSummary(compareOutput('a\nb\nc\n', 'x\ny\nc\n')), '2 lines differ')
})

test('byte for byte: trailing spaces and the final newline count', async () => {
  const { compareOutput, diffSummary, showTrailing } = await load()
  assert.equal(compareOutput('5\n', '5\n').same, true)
  assert.equal(diffSummary(compareOutput('5\n', '5\n')), 'Output matches')
  const sp = compareOutput('1 2\n', '1 2 \n')
  assert.equal(sp.differing, 1)
  assert.equal(showTrailing('1 2 \t'), '1 2·→')
  assert.equal(showTrailing('no trail'), 'no trail')
  const nl = compareOutput('5\n', '5')
  assert.equal(nl.same, false)
  assert.equal(nl.differing, 0)
  assert.equal(nl.newline, 'Your output has no newline at the end.')
  assert.equal(diffSummary(nl), 'Your output has no newline at the end.')
  // The lab ignores the final newline, which some runners drop.
  assert.equal(compareOutput('5\n', '5', { finalNewline: false }).same, true)
  assert.equal(compareOutput('5\n6\n', '5', { finalNewline: false }).differing, 1)
})

test('lab styles live under the switch and use tokens only', () => {
  const file = path.join(__dirname, '..', 'client', 'src', 'learn', 'ui', 'lab-ink.css')
  const css = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const rule of css.split('}')) {
    // The first rule inside @media or @container stands behind the at-rule: it is checked like any other.
    const sel = rule.trim().replace(/^@(?:media|container)[^{]*\{/, '').split('{')[0].trim()
    if (!sel) continue
    for (const s of sel.split(',')) assert.match(s.trim(), /^:root\[data-ui='ink'\]/, s)
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|gradient|blur\(|letter-spacing|uppercase|background:/i)
})
