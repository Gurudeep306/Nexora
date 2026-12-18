// Every number the site shows about itself comes from one generated file, naming its scope.
const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const root = path.join(__dirname, '..')

test('client/src/lib/site-counts.json is up to date', async () => {
  const { computeCounts, render, OUT } = await import(pathToFileURL(path.join(root, 'scripts/site/counts.mjs')).href)
  const c = computeCounts()
  assert.strictEqual(fs.readFileSync(OUT, 'utf8'), render(c), 'stale: run node scripts/site/counts.mjs')
  assert.strictEqual(c.gate.all.questions, c.gate.cseIt.questions + c.gate.da.questions)
  assert.ok(c.judge.languages > 30, 'pages say the judge runs "more than 30" languages')
})

test('pages never type a count by hand', () => {
  const files = ['client/src/pages/LandingPage.tsx', 'client/src/components/auth/AuthShell.tsx', 'client/src/pages/HubPage.tsx', 'client/index.html', 'client/src/components/auth/ink/AuthFrame.tsx', 'client/src/pages/auth/AuthInk.tsx', 'client/src/pages/auth/ResetInk.tsx', 'client/src/pages/landing/LandingInk.tsx', 'client/src/components/landing/faq.ts']
  const counts = JSON.parse(fs.readFileSync(path.join(root, 'client/src/lib/site-counts.json'), 'utf8'))
  const g = Object.values(counts.gate)
  const c = counts.courses
  // big numbers as typed ("3,987"), small ones with their noun ("54 papers")
  const typed = [...g.map((x) => x.questions), c.lessons].filter((n) => n >= 1000).map((n) => n.toLocaleString('en-US'))
  typed.push(...g.map((x) => `${x.papers} papers`), `${c.subjects} subjects`, `${c.chapters} chapters`)
  for (const f of files) {
    const text = fs.readFileSync(path.join(root, f), 'utf8')
    for (const n of [...typed, '1,394', '331 chapters', '65 subjects', '69 subject']) {
      assert.ok(!text.includes(n), `${f} types "${n}" by hand; use lib/siteCounts`)
    }
  }
})
