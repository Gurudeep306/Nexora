// A page prints itself (client/src/styles/): the shortcuts sheet hides the
// page behind it when printed, and must do so only while it is open.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

test('no print rule hides the whole page unless a sheet over it is open', () => {
  const dir = path.join(__dirname, '../client/src/styles')
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.css'))) {
    const css = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    for (const [rule, selector] of css.matchAll(/([^{}]*\bbody[^{}]*>\s*:not\([^{}]*)\{[^{}]*display:\s*none/g))
      assert.match(selector, /body:has\(/, `${f}: ${rule.trim().slice(0, 120)}`)
  }
})
