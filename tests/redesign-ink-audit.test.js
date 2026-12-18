// Fixes from the site-wide Ink audit (2026-12): things a member noticed on
// real pages, held here so they don't come back.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const read = (p) => fs.readFileSync(path.join(__dirname, '..', 'client', 'src', p), 'utf8')

test('a profile under Ink keeps Posts, Message, Mute, Block and Report', () => {
  const s = read('pages/ink/ProfileInk.tsx')
  assert.match(s, /label: 'Posts', to: '\?tab=posts'/, 'Posts tab')
  assert.match(s, /\/api\/social\/users\/\$\{encodeURIComponent\(username\)\}\/posts/, 'Posts come from the member’s own list')
  assert.match(s, /tab=messages&peer=\$\{encodeURIComponent\(p\.username\)\}/, 'Message opens a chat with them')
  assert.match(s, /'Unmute' : 'Mute'/, 'Mute')
  assert.match(s, /'Unblock' : 'Block'/, 'Block')
  assert.match(s, /<ConfirmDialog[\s\S]*?title=\{`Block @\$\{p\.username\}\?`\}/, 'Block asks first')
  assert.match(s, /<ReportDialog[^\n]*contentType="profile"/, 'Report profile')
  // Errors answer inline, not in a toast (00-decisions).
  assert.doesNotMatch(s, /toast\./)
  // The edit and share sheets unmount as they close: focus goes back to the button.
  assert.match(s, /opener\.current\?\.focus\(\)/)
})

test('the phone top bar names the place only when it fits whole', () => {
  const nav = read('lib/backNav.ts')
  const body = nav.match(/export function shortPlace\(label: string\) \{([\s\S]*?)\n\}/)
  assert.ok(body, 'shortPlace exists')
  const shortPlace = new Function('label', body[1])
  assert.equal(shortPlace('Back to the DSA course'), 'DSA course')
  assert.equal(shortPlace('Back to practice'), 'Practice')
  assert.equal(shortPlace('Back to @asha'), '@asha')
  const bar = read('components/shell/PhoneTopBar.tsx')
  // Never half a word ("‹ S"): the arrow alone, named by aria-label, when the name doesn't fit.
  assert.match(bar, /showPlace && <span className="tb-back-label">/)
  assert.match(bar, /aria-label=\{back\.label\}/)
})

test('GATE past questions by subject fit a phone', () => {
  const css = read('pages/gate/ink/pyqs-ink.css')
  assert.match(css, /\.pqi-table td:first-child \{ white-space: normal; \}/)
  assert.match(css, /:nth-child\(3\), :nth-child\(4\)\) \{ display: none; \}/)
})

test('GATE home previews the question of the day as plain words', () => {
  const s = read('pages/gate/ink/GateHomeInk.tsx')
  assert.match(s, /snippet\(q\.text, 180\)/)
})

test('pages that have nothing to act on hide the action', () => {
  assert.match(read('pages/problems/ProblemsInk.tsx'), /emptyCatalogue \? undefined :/)
  assert.match(read('pages/saved/SavedPageInk.tsx'), /\(total > 0 \|\| draft\) &&/)
  // Messages hides the page header to fit the chat, but the page keeps its one h1.
  assert.match(read('pages/social/SocialPageInk.tsx'), /tab === 'messages' && <h1 className="sr-only">Messages<\/h1>/)
})
