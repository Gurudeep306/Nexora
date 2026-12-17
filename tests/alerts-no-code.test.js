// Message alerts never show code (docs/redesign/05 §10): a code block is
// described ("Sent code (C++, 24 lines)"), and one chat's burst becomes one
// card with a count.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')

const load = () => import(path.join(__dirname, '..', 'client', 'src', 'components', 'social', 'chat', 'alertText.ts'))
const msg = (body, extra = {}) => ({ body, deleted: false, attachment: null, share: null, poll: null, ...extra })

test('a code block is described, never shown', async () => {
  const { alertText } = await load()
  const code = Array.from({ length: 24 }, (_, i) => `int x${i} = ${i};`).join('\n')
  assert.equal(alertText(msg('```cpp\n' + code + '\n```')), 'Sent code (C++, 24 lines)')
  assert.equal(alertText(msg('look:\n```python\nprint(1)\n```')), 'look: · Sent code (Python, 1 line)')
  assert.equal(alertText(msg('```\nsecret()\n```')), 'Sent code (1 line)')
  assert.equal(alertText(msg('two\n```js\na()\n```\n```js\nb()\n```')), 'two · Sent 2 code blocks')
  // An unclosed fence still hides what follows it.
  assert.equal(alertText(msg('```java\nclass A {}')), 'Sent code (Java, 1 line)')
})

test('no alert line contains code text', async () => {
  const { alertText } = await load()
  const secret = 'return dp[n][k] % MOD;'
  for (const body of ['```cpp\n' + secret + '\n```', 'see ```\n' + secret + '\n``` ok', '```rust\n' + secret]) {
    const out = alertText(msg(body))
    assert.ok(!out.includes('dp[n]'), out)
    assert.ok(!out.includes('```'), out)
  }
  // A shared solution names the problem, not its code.
  const shared = alertText(msg('', { share: { type: 'submission', id: 1, title: 'Two Sum', link: '/solve/1', code: secret } }))
  assert.equal(shared, 'Shared a solution: Two Sum')
})

test('other kinds keep their plain words', async () => {
  const { alertText } = await load()
  assert.equal(alertText(msg('hi   there\nfriend')), 'hi there friend')
  assert.equal(alertText(msg('use `i < n`')), 'use i < n')
  assert.equal(alertText(msg('', { deleted: true })), 'Message deleted')
  assert.equal(alertText(msg('', { attachment: { kind: 'image', name: 'a.png' } })), 'Photo')
  assert.equal(alertText(msg('', { poll: { question: 'Which first?' } })), 'Poll: Which first?')
})

test('a burst from one chat is one card with a count; three cards at most', async () => {
  const { pushAlert, alertLine } = await load()
  let cards = []
  cards = pushAlert(cards, { key: 1, convId: 7, count: 1, text: 'a' })
  cards = pushAlert(cards, { key: 2, convId: 7, count: 1, text: 'b' })
  cards = pushAlert(cards, { key: 3, convId: 7, count: 1, text: 'c' })
  assert.equal(cards.length, 1)
  assert.equal(alertLine(cards[0]), '3 new messages · c')
  for (const id of [8, 9, 10]) cards = pushAlert(cards, { key: id, convId: id, count: 1, text: 'x' })
  assert.deepEqual(cards.map((c) => c.convId), [10, 9, 8])
  assert.equal(alertLine({ count: 1, text: 'just one' }), 'just one')
})
