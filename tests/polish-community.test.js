// Community and messages (lane P-B, docs/redesign/polish/research/community.md).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const read = (p) => fs.readFileSync(path.join(__dirname, '..', 'client', 'src', p), 'utf8')

test('empty Friends, Rooms and Leaderboard are illustrated with a first step, and suggest people', () => {
  const friends = read('components/social/people/FriendsTabInk.tsx')
  assert.match(friends, /<Illustrated scene="people" title="Study with friends"/)
  assert.match(friends, /<SuggestedPeople \/>/)
  assert.match(read('components/social/people/RoomsTabInk.tsx'), /onClick=\{\(\) => onCreating\(true\)\}>\s*New room/)
  const board = read('components/social/people/LeaderboardTabInk.tsx')
  assert.match(board, /Solve a problem/)
  assert.match(board, /<SuggestedPeople title="People to compete with" \/>/)
  assert.match(read('components/social/people/SuggestedPeople.tsx'), /\/api\/social\/suggestions/)
})

test('tabs with counts read their visible words (axe label-content-name-mismatch)', () => {
  const page = read('pages/social/SocialPageInk.tsx')
  assert.doesNotMatch(page, /aria-label=\{n \? `\$\{/)
  assert.match(page, /<span className="sr-only"> unread<\/span>/)
})

test('the old Community look is gone', () => {
  for (const f of ['components/social/FeedTab.tsx', 'components/social/FriendsTab.tsx', 'components/social/LeaderboardTab.tsx'])
    assert.ok(!fs.existsSync(path.join(__dirname, '..', 'client', 'src', f)), `${f} is deleted`)
})
