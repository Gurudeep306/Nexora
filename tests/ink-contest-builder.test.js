// Contest builder under Nexora Ink (docs/redesign/04-practice-gate.md §2.5.2):
// sections and their marks from the server's "still needed" list, the Publish
// reason, h:mm durations, the start time in Indian format, the save line, list
// moves, the freeze hint, and styles under the switch with no dashed lines.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const dir = path.join(__dirname, '..', 'client', 'src', 'pages', 'contests')
const load = () => import(pathToFileURL(path.join(dir, 'builderLogic.ts')).href)

test('sections: the URL picks one; unknown ones fall back to questions', async () => {
  const { pickSection, SECTIONS } = await load()
  assert.deepEqual([...SECTIONS], ['questions', 'timing', 'scoring', 'join', 'publish'])
  assert.equal(pickSection('join'), 'join')
  assert.equal(pickSection('nope'), 'questions')
  assert.equal(pickSection(null), 'questions')
})

test('each "still needed" line marks the section that fixes it', async () => {
  const { sectionChecks, sectionOf, publishBlocker } = await load()
  assert.equal(sectionOf('a title'), 'publish')
  assert.equal(sectionOf('the time the window closes'), 'timing')
  assert.equal(sectionOf('a password'), 'join')
  assert.equal(sectionOf('tests for “Double it”'), 'questions')
  const c = sectionChecks(['a password', 'the time the window closes'], 2, false)
  assert.deepEqual(c.join, { state: 'bad', why: 'Needs a password' })
  assert.equal(c.timing.state, 'bad')
  assert.equal(c.questions.state, 'ok')
  assert.equal(c.publish.state, 'none')
  assert.deepEqual(sectionChecks([], 0, false).questions, { state: 'bad', why: 'Add at least one question' })
  assert.equal(sectionChecks([], 1, true).publish.state, 'ok')
  assert.equal(publishBlocker([], 0), 'Add at least one question')
  assert.equal(publishBlocker(['a password'], 1), 'Still needed: a password')
  assert.equal(publishBlocker([], 1), null)
})

test('durations are typed as h:mm (or plain minutes) within the server\'s limits', async () => {
  const { hmm, parseHmm, durationError } = await load()
  assert.equal(hmm(150), '2:30')
  assert.equal(hmm(45), '0:45')
  assert.equal(parseHmm('2:30'), 150)
  assert.equal(parseHmm(' 90 '), 90)
  assert.equal(parseHmm('2:75'), null)
  assert.equal(parseHmm('two hours'), null)
  assert.equal(durationError('0:04'), 'At least 5 minutes')
  assert.equal(durationError('200:00'), 'At most 7 days')
  assert.equal(durationError('x'), 'Write it as h:mm, like 2:30')
  assert.equal(durationError('1:00'), null)
})

test('the start reads "Sun 22 Dec 2026, 5:30 pm"; the publish lines name the code', async () => {
  const { startWords, publishLines } = await load()
  assert.equal(startWords('2026-12-22T12:00:00Z', 'Asia/Kolkata'), 'Tue 22 Dec 2026, 5:30 pm')
  assert.equal(startWords(null), '')
  assert.equal(
    publishLines({ startTime: '2026-12-22T12:00:00Z', code: 'NX-CAUJL8', settings: { mode: 'fixed', endTime: null } }, 'Asia/Kolkata'),
    'Starts Tue 22 Dec 2026, 5:30 pm. People join with the code NX-CAUJL8. The questions stay hidden until it starts.',
  )
})

test('save line, moves and the freeze hint', async () => {
  const { savedText, moveItem, moveLine, freezeLine } = await load()
  assert.equal(savedText(null, 0), '')
  assert.equal(savedText(1000, 1500), 'Saved just now')
  assert.equal(savedText(0, 3000), 'Saved 3 s ago')
  assert.equal(savedText(0, 125000), 'Saved 2 min ago')
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a'])
  assert.deepEqual(moveItem(['a', 'b'], 0, 5), ['a', 'b'])
  assert.equal(moveLine('Two Sum', 2, 5), 'Two Sum moved to 3 of 5')
  assert.equal(freezeLine(0, 120).error, null)
  assert.match(freezeLine(30, 120).hint, /^From minute 90/)
  assert.equal(freezeLine(120, 120).error, 'Shorter than the contest, please')
})

test('styles live under the Ink switch, with tokens and no dashed lines', () => {
  const css = fs.readFileSync(path.join(dir, 'builder-ink.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const rule of css.split('}').map((r) => r.trim()).filter(Boolean)) {
    const sel = rule.split('{')[0].trim()
    if (sel.startsWith('@media') || !sel) continue
    for (const s of sel.replace(/^@media[^{]*\{/, '').split(',')) assert.match(s.trim(), /^:root\[data-ui='ink'\] \.ibd-/, s)
  }
  assert.doesNotMatch(css, /dashed|#[0-9a-f]{3,6}\b|gradient|letter-spacing|uppercase/i)
  const tsx = fs.readFileSync(path.join(dir, 'BuilderInk.tsx'), 'utf8')
  assert.match(tsx, /aria-current=\{[^}]*'step'/, 'the outline marks the visible section as the current step')
})
