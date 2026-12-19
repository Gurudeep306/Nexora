// Community's People sections under Nexora Ink (docs/redesign/05 §4–§6):
// friends order, the header facts, the leaderboard's choices and empties.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('components/social/people/people.ts'))

test('online friends come first, then by name', async () => {
  const { sortFriends } = await load()
  const list = [
    { username: 'zed', status: 'online' },
    { username: 'bob' },
    { username: 'amy', display_name: 'Écrin' },
    { username: 'cat', display_name: 'anna' },
  ]
  const out = sortFriends(list, (f) => f.status === 'online').map((f) => f.username)
  assert.deepEqual(out, ['zed', 'cat', 'bob', 'amy'])
})

test('the friends fact never says "0 online"', async () => {
  const { friendsFact } = await load()
  assert.equal(friendsFact(12, 4), '12 friends · 4 online')
  assert.equal(friendsFact(1, 0), '1 friend')
})

test('the board reads its choice from the address, with safe defaults', async () => {
  const { boardQuery } = await load()
  const q = (o) => boardQuery((k) => o[k] ?? null)
  assert.deepEqual(q({}), { metric: 'solved', period: 'week', scope: 'everyone' })
  assert.deepEqual(q({ metric: 'days', period: 'all', scope: 'friends' }), { metric: 'days', period: 'all', scope: 'friends' })
  assert.deepEqual(q({ metric: 'xp', period: 'year', scope: 'x' }), { metric: 'solved', period: 'week', scope: 'everyone' }, 'XP is not offered (D26)')
})

test('your row is pinned only when you are ranked but not shown', async () => {
  const { pinYou } = await load()
  const rows = [{ username: 'a' }, { username: 'b' }]
  assert.equal(pinYou(rows, { username: 'z' }), true)
  assert.equal(pinYou(rows, { username: 'a' }), false)
  assert.equal(pinYou(rows, null), false)
})

test('the board says plainly when there is nothing to compare', async () => {
  const { boardEmpty } = await load()
  assert.equal(boardEmpty([], 'me', 'everyone', 'week'), 'No one has done this yet this week.')
  assert.equal(boardEmpty([{ username: 'me' }], 'me', 'everyone', 'month'), 'Only you so far this month.')
  assert.equal(boardEmpty([{ username: 'me' }], 'me', 'friends', 'all'), 'Add friends to compare.')
  assert.equal(boardEmpty([{ username: 'a' }, { username: 'me' }], 'me', 'friends', 'week'), null)
})

test('the Ink People sections keep the calm rules', () => {
  const files = ['FriendsTabInk.tsx', 'RoomsTabInk.tsx', 'LeaderboardTabInk.tsx', 'FindPeopleDialog.tsx'].map((f) => fs.readFileSync(src(`components/social/people/${f}`), 'utf8'))
  const all = files.join('\n')
  for (const banned of ['Crown', 'Medal', 'Flame', 'motion/react', "from 'lucide-react'", 'gold', 'podium']) {
    assert.ok(!all.includes(banned), `no ${banned}`)
  }
  const css = fs.readFileSync(src('components/social/people/people-ink.css'), 'utf8')
  for (const line of css.split('\n').filter((l) => l.includes('{') && !l.trim().startsWith('@') && !l.trim().startsWith('/*') && !l.trim().startsWith('}'))) {
    assert.match(line, /:root\[data-ui='ink'\]/, `scoped to Ink: ${line.trim().slice(0, 60)}`)
  }
  const page = fs.readFileSync(src('pages/social/SocialPageInk.tsx'), 'utf8')
  assert.ok(page.includes('FriendsTabInk') && page.includes('RoomsTabInk') && page.includes('LeaderboardTabInk'))
})
