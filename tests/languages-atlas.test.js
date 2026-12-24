// The syntax atlas (docs/languages/PARTS.md, parts 20 and 21): a page shows
// only programs that ran. scripts/languages/atlas/verify.mjs runs them and
// writes the fixtures; this test, which needs no compiler, holds the pages to them.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const ROOT = path.join(__dirname, '..')
const load = (f) => import(pathToFileURL(path.join(ROOT, f)).href)
const PAGES = 'client/src/learn/content/languages/atlas'
const ids = fs.readdirSync(path.join(ROOT, PAGES)).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3))

test('every published page is complete, short, and says only what ran', async () => {
  const { problems, pathStops, stampOf } = await load('scripts/languages/atlas/shape.mjs')
  const { ATLAS_LANGS } = await load('client/src/pages/learn-ink/languages/slugs.ts')
  const known = pathStops()
  assert.equal(known.length, 29)
  for (const id of ids) {
    assert.ok(ATLAS_LANGS[id], `${id} is a language of the atlas`)
    const { default: data } = await load(`${PAGES}/${id}.ts`)
    if (!data.ready) continue
    assert.deepEqual(problems(id, data, known), [])
    const file = path.join(__dirname, 'fixtures/languages-atlas', `${id}.json`)
    assert.ok(fs.existsSync(file), `${id} never ran: node scripts/languages/atlas/verify.mjs ${id}`)
    const { version, ran } = JSON.parse(fs.readFileSync(file, 'utf8'))
    assert.equal(data.version, version)
    const now = Object.fromEntries(Object.entries(data.stops).filter(([, s]) => 'code' in s).map(([n, s]) => [n, stampOf(s)]))
    assert.deepEqual(now, ran, `${id} changed since it ran: node scripts/languages/atlas/verify.mjs ${id}`)
  }
})

test('the check sees a wrong output, a missing stop and a line that is too long', async () => {
  const { problems, matches, stampOf } = await load('scripts/languages/atlas/shape.mjs')
  assert.ok(matches('Finished in …', 'Finished in 0.00123s'))
  assert.ok(!matches('Finished in …', 'Finished in 0.1s\nand more'))
  assert.ok(!matches('a.c', 'abc'))
  assert.ok(!matches('5 …', '6 x'))
  const page = { ready: true, version: 'X 1', line: 'A line.', docs: [{ label: 'Docs', href: 'https://example.org' }], stops: { 'pl-if': { code: 'x'.repeat(65), out: '1', note: 'A note' } } }
  const said = problems('x', page, ['pl-if', 'pl-loops']).join('\n')
  assert.match(said, /pl-loops: is missing/)
  assert.match(said, /65 characters/)
  assert.match(said, /full stop/)
  assert.notEqual(stampOf({ code: 'a', out: '1' }), stampOf({ code: 'a', out: '2' }))
})
