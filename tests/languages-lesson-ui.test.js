// The lesson screens of the programming languages course (client/src/learn/ui/pl).
const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const css = readFileSync(join(__dirname, '../client/src/learn/ui/pl/pl-ink.css'), 'utf8')

test('the "leave the editor" hint keeps its space, so the first click on Run lands', () => {
  // Pressing the mouse on Run takes focus from the editor. If the hint then left the layout,
  // the button moved up before the mouse came up, and the click hit nothing.
  const rules = [...css.matchAll(/[^{}]*\.plb-leave[^{}]*\{([^}]*)\}/g)].map((m) => m[1])
  assert.ok(rules.length >= 2, 'the hint has a hidden and a shown state')
  for (const r of rules) assert.doesNotMatch(r, /(^|[;\s])display\s*:/)
})
