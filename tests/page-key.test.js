// The Ink shell's page key (client/src/lib/pageKey.ts): a list whose items
// open in a side sheet keeps one key, so the list survives the sheet.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

test('sheet pages share one key; every other path is its own page', async () => {
  const { pageKey } = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'lib', 'pageKey.ts')).href)
  assert.equal(pageKey('/submissions'), '/submissions')
  assert.equal(pageKey('/submissions/42'), '/submissions')
  assert.equal(pageKey('/submissionsx'), '/submissionsx')
  assert.equal(pageKey('/problems'), '/problems')
  assert.equal(pageKey('/solve/12'), '/solve/12')
})
