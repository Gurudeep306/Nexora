// The quick chat under Nexora Ink (docs/redesign/05 §9): "Send this page"
// rides in the composer as a chip and goes with the next message; private
// device pages are never offered; the panel docks or floats by width.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')
const src = read('client/src/components/social/chat/quickPage.ts')
// quickPage.ts imports React, so its two rules are rebuilt here from the source text.
const PRIVATE_PAGE = new RegExp(src.match(/PRIVATE_PAGE = \/(.+)\/\n/)[1])
const withPage = new Function('body', 'page', 'origin', src.match(/export function withPage\([^)]*\): string \{([\s\S]*?)\n\}/)[1].replace(/: \{[^}]*\}/g, ''))

test('the page goes after the words, or alone', () => {
  const page = { title: 'Binary search', path: '/courses/dsa/search/binary' }
  assert.equal(withPage('look at this', page, 'https://nexoraguru.in'), 'look at this\nBinary search\nhttps://nexoraguru.in/courses/dsa/search/binary')
  assert.equal(withPage('', page, 'https://nexoraguru.in'), 'Binary search\nhttps://nexoraguru.in/courses/dsa/search/binary')
})

test('device and one-time pages are never offered', () => {
  for (const p of ['/pad/abc', '/snap/x', '/reset/tok', '/live/d/t', '/explain/pad/t', '/auth']) assert.ok(PRIVATE_PAGE.test(p), p)
  for (const p of ['/courses/dsa', '/gate/pyqs', '/padding-guide', '/live']) assert.ok(!PRIVATE_PAGE.test(p), p)
})

test('the composer sends the chip and can remove it', () => {
  const c = read('client/src/components/social/chat/Composer.tsx')
  assert.match(c, /withPage\(body, page, window\.location\.origin\)/)
  assert.match(c, /aria-label="Don't send this page"/)
})

test('Ink picks the new panel; it docks at 1280 px and the page reflows', () => {
  assert.match(read('client/src/App.tsx'), /ink \? <QuickChatInk \/> : <QuickChat \/>/)
  const css = read('client/src/components/social/chat/quick-ink.css')
  assert.match(css, /\[data-quick-chat='dock'\]:not\(:has\(\.rp\[data-mode='dock'\]\)\) \.ink-shell \{ padding-inline-end: 400px; \}/)
  const tsx = read('client/src/components/social/chat/QuickChatInk.tsx')
  assert.match(tsx, /min-width: 1280px/)
  assert.match(tsx, /role: 'complementary'/)
  assert.doesNotMatch(tsx, /from 'lucide-react'/)
})
