// The site sweep after the crawl's Ink findings (2026-12-19): one primary per screen on
// GATE Tests and Workshop, no code lettering on Community's post actions, animation labels
// measured in the face they are drawn in, and the crawl not counting visually hidden inputs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

test('GATE Tests: an open sitting is secondary, so "Build a test" stays the one primary', () => {
  const s = read('client/src/pages/gate/ink/GateTestsInk.tsx')
  assert.match(s, /variant="secondary" data-open render=/)
})

test('Workshop: the empty state is quiet beside the header\'s "New problem"', () => {
  assert.match(read('client/src/pages/workshop/WorkshopInk.tsx'), /<Illustrated\s+quiet/)
  assert.match(read('client/src/components/page/Illustrated.tsx'), /variant=\{quiet \? 'secondary' : undefined\}/)
})

test('Community post actions use the interface face', () => {
  assert.match(read('client/src/components/social/feed/feed-ink.css'), /\.so-acts-ink \.so-act \{ font-family: var\(--font-ui\)/)
})

test('animation labels are measured in Inter, the face they are drawn in', () => {
  const s = read('client/src/motion/layout.ts')
  assert.match(s, /'Inter Variable', system-ui, sans-serif/)
  assert.doesNotMatch(s, /'Geist Variable'/)
})

test('the crawl does not count visually hidden inputs as floating', () => {
  assert.match(read('scripts/site/crawl.cjs'), /inset\\\(50%\\\)/)
})
