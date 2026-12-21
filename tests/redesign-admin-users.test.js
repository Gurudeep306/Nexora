// Admin → Users under Nexora Ink (docs/redesign/06 §F3): the filter rules,
// chips, status words, "last seen" wording and the bulk summary.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const u = await import(path.join(root, 'client/src/components/admin/console/ink/users.ts'))

test('filters come from the address; unknown values are dropped', () => {
  const f = u.filtersFrom(new URLSearchParams('role=admin&status=nope&joined=7&sort=evil&q=asha'))
  assert.deepEqual(f, { q: 'asha', role: 'admin', status: '', joined: '7', seen: '', away: '', sort: 'joined' })
  assert.deepEqual(u.toQuery(f), { q: 'asha', role: 'admin', joined: '7' })
  assert.equal(u.queryString(u.toQuery({ ...f, sort: 'name' }, { page: 2 })), 'q=asha&role=admin&joined=7&sort=name&page=2')
})

test('chips read as plain sentences', () => {
  assert.equal(u.chipLabel('role', 'admin'), 'Role is Admin')
  assert.equal(u.chipLabel('joined', '7'), 'Joined in the last 7 days')
  assert.equal(u.chipLabel('seen', '1'), 'Last seen today')
  assert.equal(u.chipLabel('role', 'wizard'), '')
  const f = u.filtersFrom(new URLSearchParams('status=banned&seen=30'))
  assert.deepEqual(u.activeFilters(f).map((c) => c.label), ['Status is Suspended or banned', 'Last seen in the last 30 days'])
})

test('views are named filters: the current one is found by its filters, saved ones are cleaned when read', () => {
  for (const v of u.VIEWS) assert.equal(u.viewQuery(u.filtersFrom(new URLSearchParams(v.query))), v.query, `${v.name} survives the address`)
  assert.equal(u.viewQuery(u.filtersFrom(new URLSearchParams('away=30&sort=name'))), 'away=30', 'the order is not part of a view')
  assert.equal(u.chipLabel('away', '30'), 'Not seen for 30 days or more')
  const saved = JSON.stringify([{ name: ' Teachers ', query: 'role=teacher&evil=1' }, { name: '', query: 'role=admin' }, { name: 'Broken', query: 'role=wizard' }, 7])
  assert.deepEqual(u.readViews(saved), [{ name: 'Teachers', query: 'role=teacher' }])
  assert.deepEqual(u.readViews('{nope'), [])
  assert.deepEqual(u.readViews(null), [])
})

test('one status per member, banned first', () => {
  const now = Date.parse('2026-12-17T10:00:00Z')
  assert.deepEqual(u.statusOf({ ban: { kind: 'ban' } }, now), { tone: 'err', label: 'Banned' })
  assert.deepEqual(u.statusOf({ status: 'online', ban: { until: '2026-12-20T00:00:00Z' } }, now), { tone: 'warn', label: 'Suspended until 20 Dec' })
  assert.deepEqual(u.statusOf({ status: 'online' }, now), { tone: 'ok', label: 'Online now' })
  assert.deepEqual(u.statusOf({}, now), { tone: 'off', label: 'Active' })
})

test('last seen is relative for a week, then a date', () => {
  const now = Date.parse('2026-12-17T10:00:00Z')
  const ago = (s) => new Date(now - s * 1000).toISOString()
  assert.equal(u.seenLabel(null, now), '')
  assert.equal(u.seenLabel(ago(30), now), 'just now')
  assert.equal(u.seenLabel(ago(600), now), '10 min ago')
  assert.equal(u.seenLabel(ago(3 * 3600), now), '3 h ago')
  assert.equal(u.seenLabel(ago(30 * 3600), now), 'yesterday')
  assert.equal(u.seenLabel(ago(4 * 86400), now), '4 days ago')
  assert.equal(u.seenLabel('2026-03-14T12:00:00Z', now), '14 Mar 2026')
})

test('the bulk summary names who failed and why', () => {
  assert.equal(u.bulkSummary('Verified', 3, []), 'Verified 3.')
  assert.equal(
    u.bulkSummary('Suspended', 2, [{ username: 'own', why: "the owner can't be suspended" }]),
    "Suspended 2. 1 failed: @own (the owner can't be suspended).",
  )
})

test('the page is chosen under Ink and uses no banned icon import', () => {
  const page = fs.readFileSync(path.join(root, 'client/src/pages/AdminPage.tsx'), 'utf8')
  assert.match(page, /current\?\.id === 'users' && <UsersInk/)
  const src = fs.readFileSync(path.join(root, 'client/src/components/admin/console/ink/UsersInk.tsx'), 'utf8')
  assert.doesNotMatch(src, /from 'lucide-react'/)
  // Bulk actions go through the per-member endpoints, so guards and the audit log apply.
  assert.doesNotMatch(src, /\/api\/admin\/users\/bulk/)
})
