// Windows (and the desktop app built there) ignores the case of file names: ChatFind.tsx beside
// chatFind.ts made `import './ChatFind'` load the wrong file and broke the Windows build (2026-12-19).
const { test } = require('node:test')
const assert = require('node:assert')
const { execSync } = require('node:child_process')
const path = require('node:path')

test('no two source files differ only in the case of their names', () => {
  const files = execSync('git ls-files client/src src scripts tests', { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean)
  const seen = new Map()
  const clashes = []
  for (const f of files) {
    // Same folder and the same name without its script extension: an import without the extension can pick either.
    const key = f.replace(/\.(ts|tsx|js|jsx|mjs|cjs)$/, '').toLowerCase()
    const prev = seen.get(key)
    if (prev && prev.replace(/\.[^.]+$/, '') !== f.replace(/\.[^.]+$/, '')) clashes.push(`${prev} <-> ${f}`)
    if (!prev) seen.set(key, f)
  }
  assert.deepStrictEqual(clashes, [], 'rename one of each pair')
})
