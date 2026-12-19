// Underscores inside a word are never italics (snake_case names in chats and posts broke into
// italics, 2026-12-19); _word_ at word edges still is. Reads the rule from both renderers.
const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')

const ruleOf = (file) => {
  const src = fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
  const m = src.match(/const INLINE =\s*(\/.*\/g)\n/)
  assert.ok(m, `INLINE rule found in ${file}`)
  return new Function(`return ${m[1]}`)()
}
const italics = (re, text) => [...text.matchAll(re)].map((m) => m[0]).filter((t) => /^[_*][^*]/.test(t) && !t.startsWith('**'))

for (const file of ['client/src/components/social/chat/RichText.tsx', 'client/src/components/social/feed/RichText.tsx']) {
  test(`${path.basename(path.dirname(file))}: snake_case stays plain, _word_ is italic`, () => {
    const re = ruleOf(file)
    assert.deepStrictEqual(italics(re, 'values_with_a_rather_long_name and some_more_text'), [])
    assert.deepStrictEqual(italics(re, 'this is _really_ nice'), ['_really_'])
    assert.deepStrictEqual(italics(re, 'this is *really* nice'), ['*really*'])
  })
}
