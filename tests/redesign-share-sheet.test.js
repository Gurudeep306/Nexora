// The share sheet under Nexora Ink (docs/redesign/05 §11): one component for
// every caller, targets named for screen readers, brand glyphs in ink (no
// brand colours), a black-on-white QR, and the phone's own sheet first.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const dir = path.join(__dirname, '..', 'client', 'src', 'components', 'share')
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8')

test('ShareSheet keeps its props and draws the Ink sheet under the switch', () => {
  const s = read('ShareSheet.tsx')
  assert.match(s, /useInk\(\) \? <ShareSheetInk \{\.\.\.props\} \/>/)
})

test('every target has a spoken name', () => {
  const s = read('ShareSheetInk.tsx')
  for (const name of ['Share on WhatsApp', 'Share on Telegram', 'Share by email', 'Show a QR code']) assert.ok(s.includes(`aria-label="${name}"`), name)
})

test('brand glyphs stay in ink: no brand colours in the Ink sheet', () => {
  const css = read('share-ink.css') + read('ShareSheetInk.tsx')
  for (const brand of ['25D366', '25d366', '229ED9', '229ed9', '0088cc', '0088CC']) assert.ok(!css.includes(brand), brand)
})

test('the QR is black on white in both modes', () => {
  const s = read('share.ts')
  assert.match(s, /ink: '#000000', paper: '#FFFFFF'/)
  assert.match(read('share-ink.css'), /\.shi-qr-code \{[^}]*background-color: #fff/)
})

test('a phone opens its own share sheet first; closing it opens nothing else', () => {
  const s = read('share.ts')
  assert.match(s, /\(pointer: coarse\)/)
  assert.match(s, /AbortError/)
  assert.match(fs.readFileSync(path.join(dir, '..', 'page', 'PageHeader.tsx'), 'utf8'), /shareFirst\(\{ title, url \}\)/)
})
