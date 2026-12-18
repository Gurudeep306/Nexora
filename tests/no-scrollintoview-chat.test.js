// Messages must never call scrollIntoView: it scrolls the page around the
// chat, which has to stay still (docs/redesign/05 §8.5; scroll the list itself).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..', 'client', 'src', 'components', 'social')
const files = [path.join(root, 'MessagesTab.tsx'), ...fs.readdirSync(path.join(root, 'chat')).filter((f) => /\.(tsx?|css)$/.test(f)).map((f) => path.join(root, 'chat', f))]

test('no scrollIntoView anywhere in Messages', () => {
  assert.ok(files.length > 10, 'found the chat files')
  const offenders = files.filter((f) => /scrollIntoView\s*\(/.test(fs.readFileSync(f, 'utf8')))
  assert.deepEqual(offenders.map((f) => path.relative(root, f)), [])
})
