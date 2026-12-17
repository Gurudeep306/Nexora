// The GATE notebook's one list and its Markdown export (04 §3.11).
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/gate/ink/notebook/model.ts')

const input = {
  saved: [{ id: 'cse-2024-1-q37', at: 3 }],
  mistakes: [{ id: 'cse-2023-1-q12', at: 1 }],
  notes: [{ questionId: 'cse-2024-1-q37', text: 'Safe state: a sequence exists.', updatedAt: 4 }],
  highlights: [{ id: 'h1', subject: 'os', lesson: 'deadlock', quote: 'A state is safe if\nthe system can allocate.', note: ' mine ', updatedAt: 5, subjectTitle: 'Operating systems', lessonTitle: "Banker's algorithm" }],
  hand: [{ id: 'p1', target: 'cse-2023-1-q12', images: ['/x.png', '/y.png'], note: '', createdAt: 2 }],
  question: (id) => ({ label: `Q ${id}`, text: `Text of ${id}` }),
  questionHref: (id) => `/gate/practice?ids=${id}`,
}

test('every kind becomes one row, newest first, with keys and links', async () => {
  const { notebookRows } = await load()
  const rows = notebookRows(input)
  assert.deepEqual(rows.map((r) => r.key), ['highlight:h1', 'note:cse-2024-1-q37', 'saved:cse-2024-1-q37', 'hand:p1', 'mistake:cse-2023-1-q12'])
  const hl = rows[0]
  assert.equal(hl.source, "Operating systems › Banker's algorithm")
  assert.equal(hl.note, 'mine')
  assert.equal(hl.href, '/courses/os/deadlock#hl=h1')
  assert.equal(rows[3].text, '2 handwritten pages')
  assert.equal(rows[3].image, '/x.png')
})

test('filters by kind, search and collection membership', async () => {
  const { notebookRows, filterRows } = await load()
  const rows = notebookRows(input)
  assert.equal(filterRows(rows, { kind: 'note' }).length, 1)
  assert.deepEqual(filterRows(rows, { q: 'SAFE' }).map((r) => r.kind), ['highlight', 'note'])
  // Saved and mistakes are questions in a collection.
  const inC = new Set(['question:cse-2023-1-q12', 'highlight:h1'])
  assert.deepEqual(filterRows(rows, { inCollection: inC }).map((r) => r.key), ['highlight:h1', 'mistake:cse-2023-1-q12'])
})

test('Markdown export: a heading per kind, quotes for highlights, links back', async () => {
  const { notebookRows, exportMarkdown } = await load()
  const md = exportMarkdown(notebookRows(input), { origin: 'https://nexoraguru.in' })
  assert.ok(md.startsWith('# GATE notebook\n'))
  for (const h of ['## Saved', '## Notes', '## Highlights', '## Handwritten', '## Mistakes']) assert.ok(md.includes(h), h)
  assert.ok(md.includes('> A state is safe if\n> the system can allocate.'))
  assert.ok(md.includes('([open](https://nexoraguru.in/courses/os/deadlock#hl=h1))'))
  assert.ok(md.includes('- [Q cse-2024-1-q37](https://nexoraguru.in/gate/practice?ids=cse-2024-1-q37): Text of cse-2024-1-q37'))
  assert.ok(!/\n{3,}/.test(md))
  // Round trip: every row's link is in the export.
  for (const r of notebookRows(input)) assert.ok(md.includes(`https://nexoraguru.in${r.href}`), r.key)
})
