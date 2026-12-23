// Community under Nexora Ink (docs/redesign/05 §2): the sections, the phone
// segments and the old notifications address.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('pages/social/sections.ts'))

test('the section row is Feed, Inbox, Messages, Friends, Rooms, Leaderboard', async () => {
  const { SECTIONS, sectionHref } = await load()
  assert.deepEqual(SECTIONS.map((s) => s.label), ['Feed', 'Inbox', 'Messages', 'Friends', 'Rooms', 'Leaderboard'])
  assert.equal(sectionHref('inbox'), '/inbox')
  assert.equal(sectionHref('rooms'), '/social?tab=rooms')
})

test('the address wins, then the remembered section, then Feed', async () => {
  const { pickSection } = await load()
  assert.equal(pickSection('friends', 'rooms'), 'friends')
  assert.equal(pickSection(null, 'rooms'), 'rooms')
  assert.equal(pickSection(null, null), 'feed')
  assert.equal(pickSection('nonsense', null), 'feed')
  // A section closed in the Site map falls back to Feed.
  assert.equal(pickSection('messages', null, (id) => id !== 'messages'), 'feed')
})

test('phone segments: People holds Friends, Rooms and the Leaderboard', async () => {
  const { phoneSegment } = await load()
  assert.equal(phoneSegment('friends'), 'people')
  assert.equal(phoneSegment('leaderboard'), 'people')
  assert.equal(phoneSegment('messages'), 'messages')
  assert.equal(phoneSegment('search'), 'feed')
})

test('?tab=notifications goes to /inbox, keeping the rest of the address', () => {
  const page = fs.readFileSync(src('pages/social/SocialPageInk.tsx'), 'utf8')
  assert.match(page, /if \(requested === 'notifications'\)/)
  assert.match(page, /<Navigate to=\{`\/inbox\$\{q \? `\?\$\{q\}` : ''\}\$\{hash\}`\} replace \/>/)
  // One look since lane P-B removed the old side: SocialPage only loads the Ink page.
  const route = fs.readFileSync(src('pages/SocialPage.tsx'), 'utf8')
  assert.match(route, /(?:lazy|pageLazy)\(\(\) => import\('@\/pages\/social\/SocialPageInk'\)[,)]/)
  assert.doesNotMatch(route, /useInk|FeedTab|FriendsTab/)
})
