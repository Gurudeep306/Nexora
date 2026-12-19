// The Saved page under Nexora Ink (docs/redesign/05 §12): tabs in the
// address, old addresses, which tabs show, and a safe CSV export.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('pages/saved/saved.ts'))

test('tabs read from the address, in plural words, All by default', async () => {
  const { tabFrom, paramOf, TABS } = await load()
  assert.deepEqual(TABS.map((t) => t.label), ['All', 'Problems', 'GATE questions', 'Lessons', 'Posts', 'Messages'])
  assert.equal(tabFrom('problems'), 'problem')
  assert.equal(tabFrom('posts'), 'post')
  assert.equal(tabFrom('gate'), 'gate')
  assert.equal(tabFrom(null), 'all')
  assert.equal(tabFrom('junk'), 'all')
  assert.equal(paramOf('lesson'), 'lessons')
})

test('tabs with nothing saved are hidden, except All and the open one', async () => {
  const { visibleTabs } = await load()
  const ids = (c, cur) => visibleTabs(c, cur).map((t) => t.id)
  assert.deepEqual(ids({ all: 3, problem: 2, post: 1 }, 'all'), ['all', 'problem', 'post'])
  assert.deepEqual(ids({ all: 0 }, 'lesson'), ['all', 'lesson'])
})

test('/bookmarks opens the Problems tab and keeps its query', async () => {
  const { fromBookmarks } = await load()
  assert.equal(fromBookmarks(''), '/saved?tab=problems')
  assert.equal(fromBookmarks('?status=unsolved&tab=x'), '/saved?tab=problems&status=unsolved')
})

test('the CSV quotes what needs quoting and defuses formulas', async () => {
  const { toCsv } = await load()
  const csv = toCsv([{ kind: 'post', id: '1', title: '=SUM(A1)', fact: 'a, "b"', link: '/social/post/1', savedAt: 0, done: null }])
  const [head, row] = csv.trim().split('\n')
  assert.equal(head, 'Kind,Title,Detail,Link,Saved')
  assert.ok(row.startsWith("post,'=SUM(A1),"), row)
  assert.ok(row.includes('"a, ""b"""'), row)
})

test('every kind can be removed where it was saved, and the routes are wired', () => {
  const page = fs.readFileSync(src('pages/saved/SavedPageInk.tsx'), 'utf8')
  for (const k of ["case 'problem'", "case 'gate'", "case 'lesson'", "case 'post'", "case 'message'"]) assert.ok(page.includes(k), k)
  assert.match(page, /\/api\/saved\/remind/)
  const app = fs.readFileSync(src('App.tsx'), 'utf8')
  assert.match(app, /path="\/saved" element={<SavedRoute \/>}/)
  assert.match(app, /path="\/bookmarks" element={<BookmarksRoute \/>}/)
  const nav = fs.readFileSync(src('components/shell/nav.ts'), 'utf8')
  assert.match(nav, /to: '\/saved'/)
})
