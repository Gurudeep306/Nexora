// The /inbox page under Nexora Ink (docs/redesign/05 §7): views in the
// address, selecting rows for the bulk bar, and the page found in Explore.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('components/shell/inbox/inboxPageRules.ts'))

test('the view comes from the address, Priority by default', async () => {
  const { pageView, PAGE_VIEWS } = await load()
  assert.deepEqual(PAGE_VIEWS.map((v) => v.label), ['Priority', 'All', 'Snoozed', 'Done'])
  assert.equal(pageView(null), 'priority')
  assert.equal(pageView('snoozed'), 'snoozed')
  assert.equal(pageView('cleared'), 'cleared')
  assert.equal(pageView('junk'), 'priority')
})

test('selecting adds and removes rows, and keeps the same set when nothing changes', async () => {
  const { selectIds } = await load()
  const a = new Set([1])
  const b = selectIds(a, [2, 3], true)
  assert.deepEqual([...b].sort(), [1, 2, 3])
  assert.equal(selectIds(b, [2], true), b, 'already selected: same set, no re-render')
  assert.deepEqual([...selectIds(b, [1, 3], false)], [2])
  assert.deepEqual([...a], [1], 'the old set is never changed')
})

test('the page offers the bulk bar and x selects; the bar clears on Esc', () => {
  const list = fs.readFileSync(src('components/shell/inbox/InboxList.tsx'), 'utf8')
  assert.match(list, /e\.key === 'x'/)
  assert.match(list, /e\.shiftKey/)
  const page = fs.readFileSync(src('components/shell/inbox/InboxPage.tsx'), 'utf8')
  assert.match(page, /<BulkBar/)
  assert.match(page, /Mark all read/)
  const bar = fs.readFileSync(src('components/ink/BulkBar.tsx'), 'utf8')
  assert.match(bar, /role="toolbar"/)
  assert.match(bar, /'Escape'/)
  const css = fs.readFileSync(src('components/ink/bulk-bar.css'), 'utf8')
  assert.match(css, /prefers-reduced-motion/)
})

test('Explore lists the Inbox at its real address', () => {
  // Read as text: features.ts imports through the client's '@/' alias.
  const text = require('node:fs').readFileSync(src('pages/explore/features.ts'), 'utf8')
  const inbox = /\{ id: 'inbox',[^\n]*\}/.exec(text)
  assert.ok(inbox, 'listed')
  assert.match(inbox[0], /to: '\/inbox'/)
  const ids = [...text.matchAll(/\{ id: '([^']+)', name:/g)].map((m) => m[1])
  assert.equal(new Set(ids).size, ids.length, 'ids stay unique')
})
