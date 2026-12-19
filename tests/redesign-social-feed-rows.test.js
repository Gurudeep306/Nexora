// The Feed's post rows under Nexora Ink (docs/redesign/05 §3.1): the
// single keys, moving between posts, the hover card's one line, and the
// row's action order and "Show fewer like this" wiring.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('components/social/feed/feedInk.ts'))

test('feed keys: j k l s r o Enter n, nothing while typing or with modifiers', async () => {
  const { feedKey } = await load()
  const want = { j: 'next', k: 'prev', l: 'like', s: 'save', r: 'reply', o: 'open', Enter: 'open', n: 'new' }
  for (const [key, act] of Object.entries(want)) assert.equal(feedKey({ key }, false), act, key)
  assert.equal(feedKey({ key: 'j' }, true), null)
  assert.equal(feedKey({ key: 'l', metaKey: true }, false), null)
  assert.equal(feedKey({ key: 's', ctrlKey: true }, false), null)
  assert.equal(feedKey({ key: 'J', shiftKey: true }, false), null)
  assert.equal(feedKey({ key: 'x' }, false), null)
})

test('moving between posts stops at the ends', async () => {
  const { stepPost } = await load()
  assert.equal(stepPost(-1, 5, 1), 0)
  assert.equal(stepPost(-1, 5, -1), -1)
  assert.equal(stepPost(0, 5, -1), 0)
  assert.equal(stepPost(3, 5, 1), 4)
  assert.equal(stepPost(4, 5, 1), 4)
  assert.equal(stepPost(-1, 0, 1), -1)
})

test('the hover card line: the first bio line, cut at 80, never presence', async () => {
  const { cardLine } = await load()
  assert.equal(cardLine({ status: 'online', bio: 'Solving: Two pointers' }), 'Solving: Two pointers')
  assert.equal(cardLine({ status: 'online' }), '')
  assert.equal(cardLine({ bio: 'GATE 2027\nIIT dreams' }), 'GATE 2027')
  assert.equal(cardLine({}), '')
  const long = cardLine({ bio: 'a'.repeat(120) })
  assert.equal(long.length, 80)
  assert.ok(long.endsWith('…'))
})

test('the Ink row: Reply, Like, Repost, Save, Share; no repost count; less only on Explore', () => {
  const card = fs.readFileSync(src('components/social/feed/PostCard.tsx'), 'utf8')
  const at = card.indexOf('so-acts-ink')
  const inkFooter = card.slice(at, card.indexOf(') : (', at))
  const order = ['reply', 'like', 'repost', 'save', 'share'].map((a) => inkFooter.indexOf(`data-act="${a}"`))
  assert.ok(order.every((i) => i > 0), 'every action is in the Ink row')
  assert.deepEqual([...order].sort((a, b) => a - b), order, 'in the spec order')
  const repost = inkFooter.slice(inkFooter.lastIndexOf('<Action', order[2]), order[2])
  assert.ok(!repost.includes('count='), 'no repost count')
  assert.match(card, /ink && explore && \(\s*<MenuItem icon=\{<EyeOff \/>\} onSelect=\{\(\) => void less\(\)\}>\s*Show fewer like this/)
  assert.match(card, /api\.post\(`\/api\/social\/posts\/\$\{post\.id\}\/less`\)/)
  const feed = fs.readFileSync(src('components/social/FeedTabInk.tsx'), 'utf8')
  assert.match(feed, /explore=\{view === 'explore'\}/)
  assert.match(feed, /getShell\(\)\.account\.singleKeys/)
})
