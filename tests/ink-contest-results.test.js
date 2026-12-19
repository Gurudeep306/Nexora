// Contest results under Nexora Ink (docs/redesign/04-practice-gate.md §2.5.4):
// DOMjudge's five cell states, each cell's text and spoken name, column
// letters, the friends filter, the scoring caption, and styles under the
// switch with no colour but --err on wrong tries.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const dir = path.join(__dirname, '..', 'client', 'src', 'pages', 'contests')
const load = () => import(pathToFileURL(path.join(dir, 'resultsLogic.ts')).href)

test('five coding states by shape, and paper cells by marks', async () => {
  const { cellState, cellText } = await load()
  const cases = [
    [{ idx: 0, kind: 'problem', solved: true, first: true, tries: 2, minutes: 12 }, 'first', '12 +1'],
    [{ idx: 0, kind: 'problem', solved: true, tries: 1, minutes: 38 }, 'solved', '38'],
    [{ idx: 0, kind: 'problem', solved: false, tries: 2, minutes: null }, 'wrong', '−2'],
    [{ idx: 0, kind: 'workshop', solved: false, tries: 1, pending: 2, minutes: null }, 'pending', '? 3'],
    [{ idx: 0, kind: 'problem', solved: false, tries: 0, minutes: null }, 'untried', ''],
    [undefined, 'untried', ''],
    [{ idx: 1, kind: 'gate', attempted: true, marks: -0.67 }, 'marks', '−0.67'],
    [{ idx: 1, kind: 'question', attempted: true }, 'answered', '•'],
    [{ idx: 1, kind: 'gate', attempted: false, marks: 0 }, 'untried', ''],
  ]
  for (const [c, state, text] of cases) {
    assert.equal(cellState(c), state, JSON.stringify(c))
    assert.equal(cellText(c), text, JSON.stringify(c))
  }
  // A solve before the freeze stays solved even with later runs pending.
  assert.equal(cellState({ idx: 0, kind: 'problem', solved: true, tries: 1, minutes: 5, pending: 1 }), 'solved')
})

test('each cell says what it shows', async () => {
  const { cellName } = await load()
  assert.equal(cellName('B', { idx: 1, kind: 'problem', solved: true, first: true, tries: 2, minutes: 38 }), 'Problem B: solved at minute 38 after 1 wrong try, first to solve')
  assert.equal(cellName('C', { idx: 2, kind: 'problem', solved: false, tries: 3 }), 'Problem C: 3 wrong tries')
  assert.equal(cellName('D', { idx: 3, kind: 'problem', solved: false, tries: 0, pending: 1 }), 'Problem D: 1 try, result hidden while the scoreboard is frozen')
  assert.equal(cellName('E', undefined), 'Problem E: not tried')
  assert.equal(cellName('F', { idx: 5, kind: 'gate', attempted: true, marks: 1 }), 'Question F: 1 mark')
  assert.equal(cellName('G', { idx: 6, kind: 'gate', attempted: true }), 'Question G: answered, marks show after review')
})

test('letters, the friends filter, the caption and the freeze line', async () => {
  const { letterOf, filterRows, scoringCaption, frozenLine, itemTitle } = await load()
  assert.deepEqual([0, 1, 25, 26, 27, 51, 52].map(letterOf), ['A', 'B', 'Z', 'AA', 'AB', 'AZ', 'BA'])
  const rows = ['ann', 'bob', 'cat'].map((u, i) => ({ username: u, rank: i + 1 }))
  assert.deepEqual(filterRows(rows, 'friends', new Set(['cat']), 'ann').map((r) => r.username), ['ann', 'cat'])
  assert.equal(filterRows(rows, 'everyone', new Set(), null).length, 3)
  assert.equal(scoringCaption([{ idx: 0, kind: 'problem', marks: 100 }], 20), 'Ranked by marks, then penalty: minutes to each solve plus 20 for each wrong try before it.')
  assert.equal(scoringCaption([{ idx: 0, kind: 'gate', marks: 2 }], 20), 'Ranked by marks.')
  assert.match(scoringCaption([{ idx: 0, kind: 'problem', marks: 100 }], 20, 'icpc'), /^Ranked by problems solved, then penalty/)
  assert.match(frozenLine(90), /^Results froze at minute 90\. Others/)
  assert.match(frozenLine(90, true), /as the host you see every result/)
  assert.equal(itemTitle('B', { idx: 1, kind: 'gate', marks: 2 }), 'B · Question · 2 marks')
})

test('styles under the switch; colour only for state: solved green, the winners gold, --err only on wrong tries', () => {
  const css = fs.readFileSync(path.join(dir, 'results-ink.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const r of css.split('}').map((x) => x.trim()).filter((x) => x.includes('{'))) {
    const sel = r.slice(0, r.indexOf('{')).trim()
    for (const s of sel.split(',')) assert.match(s.trim(), /^:root\[data-ui='ink'\]/, s)
  }
  // The premium polish (owner's brief 2026-12-18, docs/redesign/polish/PROMPTS.md) allows colour that
  // means a state: --ok marks solved cells and --warn the winners' places; never raw colours.
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|gradient|letter-spacing|text-transform|background:/)
  assert.match(css, /\.irs-cell\[data-state='solved'\][^}]*var\(--ok\)/, 'solved cells are green')
  assert.match(css, /\.irs-podium-card\[data-place='1'\][^}]*var\(--warn\)/, 'the winner is gold')
  // The link colour only draws focus rings.
  assert.doesNotMatch(css.replace(/outline: 2px solid var\(--link\)/g, ''), /--link/)
  assert.deepEqual(css.match(/var\(--err\)/g), ['var(--err)'])
})
