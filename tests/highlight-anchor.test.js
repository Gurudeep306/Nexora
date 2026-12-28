// Finding a highlight again (client/src/components/reader/anchor.ts).
const { test } = require('node:test')
const assert = require('node:assert/strict')
const load = () => import('../client/src/components/reader/anchor.ts')

test('a repeated word is found where it was marked, and after small edits', async () => {
  const { describe, locate } = await load()
  const text = 'A loop repeats.\nThe second loop stops when i reaches n.'
  const at = text.lastIndexOf('loop')
  const h = describe(text, at, at + 4)
  assert.equal(locate(text, h.quote, h.prefix, h.suffix), at)
  const edited = `New first line.\n${text}`
  assert.equal(locate(edited, h.quote, h.prefix, h.suffix), edited.lastIndexOf('loop'))
  assert.equal(locate('Nothing here', h.quote, h.prefix, h.suffix), -1)
})

test('where the page changes under one address, a word marked in one question stays out of the next', async () => {
  const { describe, locate } = await load()
  const q1 = 'Consider a system in deadlock with four processes.'
  const q2 = 'Which of these can never lead to deadlock?'
  const at = q1.indexOf('deadlock')
  const h = describe(q1, at, at + 8)
  assert.equal(locate(q1, h.quote, h.prefix, h.suffix, true), at)
  assert.equal(locate(q2, h.quote, h.prefix, h.suffix, true), -1)
  // What stands around it may differ from page to page: one side is enough.
  const other = `Q37\n${q1.slice(0, at + 8)}\nOptions`
  assert.equal(locate(other, h.quote, h.prefix, h.suffix, true), other.indexOf('deadlock'))
  // A whole sentence needs no context.
  assert.equal(locate(`Question 5. ${q1} Options`, q1, 'something', 'else entirely', true), 12)
})

test('a highlight never cuts a word, and never runs into the next paragraph', async () => {
  const { wholeWords } = await load()
  const text = 'Binary search\nHalve the range'
  assert.deepEqual(wholeWords(text, 9, 11), [7, 13])
  assert.deepEqual(wholeWords(text, 0, text.length), [0, text.length])
})

test('a question and a post keep their highlights on every page that shows them', async () => {
  const { highlightPage } = await load()
  for (const p of ['/gate/practice', '/gate/review', '/gate/tests/t_1', '/gate/daily']) assert.equal(highlightPage(p), '/gate/questions')
  for (const p of ['/social', '/social/post/5', '/social/tag/dp']) assert.equal(highlightPage(p), '/social')
  assert.equal(highlightPage('/solve/12/'), '/solve/12')
  assert.equal(highlightPage('/gate/syllabus'), '/gate/syllabus')
  assert.equal(highlightPage('/'), '/')
})
