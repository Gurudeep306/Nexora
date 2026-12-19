// Messages under Nexora Ink (docs/redesign/05 §8): the chat list's tabs and
// filters, row previews, moving between chats from the keyboard, and the
// details panel's Shared tabs matching the server's kinds.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('components/social/chat/chatList.ts'))

const conv = (id, extra = {}) => ({ id, kind: 'dm', title: null, description: '', role: 'member', lastReadId: 0, muted: false, request: false, members: [], unread: 0, ...extra })
const title = (c) => c.title ?? `chat ${c.id}`

test('Drafts and Archived tabs show only while there are some', async () => {
  const { filterTabs } = await load()
  const list = [conv(1, { unread: 2 }), conv(2, { request: true }), conv(3, { kind: 'group', title: 'DSA' })]
  assert.deepEqual(filterTabs(list, {}).map((t) => t.id), ['all', 'unread', 'groups', 'requests'])
  const more = filterTabs([...list, conv(4, { archived: true, unread: 5 })], { 3: 'half a thought', 1: '   ' })
  assert.deepEqual(more.map((t) => t.id), ['all', 'unread', 'groups', 'requests', 'drafts', 'archived'])
  assert.equal(more.find((t) => t.id === 'unread').n, 1, 'archived chats do not count as unread')
  assert.equal(more.find((t) => t.id === 'drafts').n, 1, 'a blank draft is no draft')
})

test('each tab holds the right chats; archived ones leave All', async () => {
  const { filterChats } = await load()
  const list = [conv(1, { unread: 2 }), conv(2, { request: true }), conv(3, { kind: 'group', title: 'DSA group' }), conv(4, { archived: true })]
  const ids = (f, q = '', d = {}) => filterChats(list, f, q, title, d).map((c) => c.id)
  assert.deepEqual(ids('all'), [1, 3])
  assert.deepEqual(ids('unread'), [1])
  assert.deepEqual(ids('groups'), [3])
  assert.deepEqual(ids('requests'), [2])
  assert.deepEqual(ids('archived'), [4])
  assert.deepEqual(ids('drafts', '', { 2: 'hi', 3: 'ok' }), [2, 3], 'a draft to a request still shows under Drafts')
  assert.deepEqual(ids('all', 'dsa'), [3])
})

test('a row says who is typing, then my draft, then a request, then the last message', async () => {
  const { rowPreview } = await load()
  const base = { me: 'me', typing: [], last: 'You: see you', name: (u) => u.toUpperCase() }
  assert.deepEqual(rowPreview({ ...base, c: conv(1), typing: ['me', 'asha'], draft: 'x' }), { tone: 'typing', text: 'typing…' })
  assert.deepEqual(rowPreview({ ...base, c: conv(1, { kind: 'group' }), typing: ['asha'] }), { tone: 'typing', text: 'ASHA is typing…' })
  assert.deepEqual(rowPreview({ ...base, c: conv(1), draft: '  two\n lines ' }), { tone: 'draft', text: 'Draft: two lines' })
  assert.deepEqual(rowPreview({ ...base, c: conv(1, { request: true }) }), { tone: 'request', text: 'Wants to message you' })
  assert.deepEqual(rowPreview({ ...base, c: conv(1) }), { tone: 'plain', text: 'You: see you' })
})

test('Alt+arrows walk the list and Alt+Shift+Down finds the next unread chat', async () => {
  const { stepChat, nextUnread } = await load()
  const list = [conv(1), conv(2, { unread: 1 }), conv(3), conv(4, { unread: 3 })]
  assert.equal(stepChat(list, null, 1), 1)
  assert.equal(stepChat(list, null, -1), 4)
  assert.equal(stepChat(list, 2, 1), 3)
  assert.equal(stepChat(list, 4, 1), null)
  assert.equal(stepChat([], null, 1), null)
  assert.equal(nextUnread(list, 2), 4)
  assert.equal(nextUnread(list, 4), 2, 'wraps round')
  assert.equal(nextUnread([conv(1)], 1), null)
})

test('the Shared tabs are the kinds the server answers', async () => {
  const { SHARED_TABS } = await load()
  const server = fs.readFileSync(path.join(__dirname, '..', 'src', 'chat.js'), 'utf8')
  const kinds = JSON.parse(/const SHARED_KINDS = (\[[^\]]*\])/.exec(server)[1].replace(/'/g, '"'))
  assert.deepEqual(SHARED_TABS.map((t) => t.id), kinds)
})

test('the Ink Messages view has no page header and no second "New" button', () => {
  const page = fs.readFileSync(src('pages/social/SocialPageInk.tsx'), 'utf8')
  assert.match(page, /tab !== 'messages' && \(\s*<PageHeader/)
  assert.doesNotMatch(page, /MessageTools/)
  const tab = fs.readFileSync(src('components/social/MessagesTab.tsx'), 'utf8')
  // No chat open: an illustrated panel; its "New message" shows only while there are no chats (the list has its own).
  assert.match(tab, /ink \? \(\s*<div className="chat-ink-none">\s*<Illustrated/, 'Ink shows an illustrated panel when no chat is open')
  assert.match(tab, /\{!conversations\.length && \(\s*<Button variant="primary" onClick=\{\(\) => setDialog\('new'\)\}>/)
})
