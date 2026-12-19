// A <table> ignores the 1px size of .sr-only, so a hidden table stretches the page
// and phones scroll sideways (found on Home at 360 px). Hide tables inside a box instead.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../client/src', import.meta.url).pathname
const files = []
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.tsx$/.test(n)) files.push(p)
  }
}
walk(root)

test('no table is hidden with sr-only on itself', () => {
  const bad = files.filter((f) => /<table[^>]*className=["{`][^>]*\bsr-only\b/.test(readFileSync(f, 'utf8')))
  assert.deepEqual(bad, [])
})
