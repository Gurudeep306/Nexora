// Admin → Staff access under Nexora Ink (06 §F4): access in words, order, the matrix's cells, and Remove from staff.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/components/admin/console/ink/staff.ts')
const S = [
  { id: 'overview', label: 'Dashboard', group: 'Overview' },
  { id: 'users', label: 'Users', group: 'People' },
  { id: 'moderation', label: 'Moderation', group: 'People' },
  { id: 'audit', label: 'Audit log', group: 'System' },
]

test('access in words', async () => {
  const { accessSummary, changeCount } = await load()
  assert.equal(accessSummary({ role: 'owner', effective: {} }, S), 'All sections')
  assert.equal(accessSummary({ role: 'moderator', effective: { moderation: 'edit', users: 'view' } }, S), '2 of 4 sections')
  assert.equal(accessSummary({ role: 'member', effective: {} }, S), 'No sections')
  assert.equal(accessSummary({ role: 'admin', effective: { overview: 'view', users: 'edit', moderation: 'edit', audit: 'view' } }, S), 'All sections')
  assert.equal(changeCount({ effective: { users: 'edit', moderation: 'edit', audit: 'view' } }, S), 2)
})

test('the team by rank, sections by group', async () => {
  const { byRank, groupSections } = await load()
  const list = [{ role: 'member', username: 'zed' }, { role: 'moderator', username: 'mo' }, { role: 'owner', username: 'boss' }, { role: 'admin', username: 'ann' }, { role: 'teacher', username: 'amy' }]
  assert.deepEqual(byRank(list).map((p) => p.username), ['boss', 'ann', 'mo', 'amy', 'zed'])
  assert.deepEqual(groupSections(S).map((g) => `${g.group}:${g.items.length}`), ['Overview:1', 'People:2', 'System:1'])
})

test('a matrix cell: a chosen level, or the role default', async () => {
  const { cell } = await load()
  const p = { chosen: { users: 'view' }, effective: { users: 'view', moderation: 'edit' } }
  assert.deepEqual(cell(p, 'users'), { level: 'view', followsRole: false })
  assert.deepEqual(cell(p, 'moderation'), { level: 'edit', followsRole: true })
  assert.deepEqual(cell(p, 'audit'), { level: 'none', followsRole: true })
})

test('usernames, a pending person, and what Remove from staff closes', async () => {
  const { cleanUsername, pendingPerson, toClose } = await load()
  assert.equal(cleanUsername(' @ravi_k '), 'ravi_k')
  assert.equal(cleanUsername('no spaces'), null)
  assert.equal(cleanUsername('a'), null)
  const p = pendingPerson('ravi', S)
  assert.equal(p.editable, true)
  assert.deepEqual(Object.values(p.effective), ['none', 'none', 'none', 'none'])
  // Chosen "none" stays; chosen view closes; role default that opens closes; role default already none stays.
  assert.deepEqual(toClose({ chosen: { overview: 'none', users: 'view' }, effective: { overview: 'none', users: 'view', moderation: 'edit', audit: 'none' } }, S), ['users', 'moderation'])
})
