// Contests and the workshop (lane P-B, docs/redesign/polish/research/contests.md).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const read = (p) => fs.readFileSync(path.join(__dirname, '..', 'client', 'src', p), 'utf8')

test('one contest page in Ink: the clock, three numbers, problems by letter, the top of the standings', () => {
  assert.match(read('pages/contests/HostedContestPage.tsx'), /export \{ default \} from '\.\/ContestInk'/)
  const s = read('pages/contests/ContestInk.tsx')
  assert.match(s, /role="timer"/)
  assert.match(s, /label="Your place"/)
  assert.match(s, /Solved in \{mc\.minutes\} min/)
  assert.match(s, /<TopStandings /)
  // A missing contest still has its heading (axe page-has-heading-one).
  assert.match(s, /<PageHeader title="Contest" fact=\{`Code \$\{code\.toUpperCase\(\)\}`\} \/>/)
  assert.doesNotMatch(s, /from '@\/components\/ui'/, 'no old kit')
})

test('results: the top three in words and per-problem stats; the contests list shows your record', () => {
  const r = read('pages/contests/ResultsInk.tsx')
  assert.match(r, /const place = \['First', 'Second', 'Third'\]/)
  assert.match(r, /\{s\.solved\} of \{people\} solved/)
  assert.match(read('pages/contests/ContestsInk.tsx'), /\{user && <Record username=\{user\.username\} \/>\}/)
})

test('the old look is gone from contests and the workshop', () => {
  for (const f of ['pages/ContestsPage.tsx', 'pages/WorkshopPage.tsx', 'pages/contests/HostedBuilderPage.tsx', 'pages/contests/HostedResultsPage.tsx']) {
    assert.doesNotMatch(read(f), /useInk|Classic/, f)
  }
  for (const f of ['components/contests/ContestRow.tsx', 'components/contests/hosted/HostedSection.tsx', 'components/workshop/ProblemFormModal.tsx']) {
    assert.ok(!fs.existsSync(path.join(__dirname, '..', 'client', 'src', f)), `${f} is deleted`)
  }
})
