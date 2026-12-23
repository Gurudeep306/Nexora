// When an animation counts as on screen (client/src/motion/inView.ts). The
// whole behaviour in a browser: scripts/site/autoplay.cjs.
const test = require('node:test')
const assert = require('node:assert')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const load = () => import(pathToFileURL(path.join(__dirname, '../client/src/motion/inView.ts')).href)

test('a figure starts once 40% of its drawing is on screen, not at the first pixel', async () => {
  const { enoughInView } = await load()
  assert.equal(enoughInView(0, 300, 800), false)
  assert.equal(enoughInView(60, 300, 800), false)
  assert.equal(enoughInView(120, 300, 800), true)
  assert.equal(enoughInView(300, 300, 800), true)
})

test('a drawing taller than the window can still start: half the window is enough', async () => {
  const { enoughInView } = await load()
  assert.equal(enoughInView(390, 2400, 780), true)
  assert.equal(enoughInView(300, 2400, 780), false)
})

test('a drawing with no height never starts', async () => {
  const { enoughInView } = await load()
  assert.equal(enoughInView(0, 0, 780), false)
})
