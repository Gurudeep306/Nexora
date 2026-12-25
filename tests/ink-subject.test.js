// Nexora Ink 7d: the subject page's and skill page's rules (docs/redesign/03-learn.md §D, §F)
// and the calendar file of the plan tab (lib/ics.ts).
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const load = (rel) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', rel)).href)

test('tabs: aliases, fallbacks and the remembered tab', async () => {
  const { tabFrom, tabsFor, tabSearch } = await load('pages/subject/subjectData.ts')
  const book = { lessons: true, questions: true }
  const bare = { lessons: false, questions: false }
  // One ladder (owner, 2026-12-18): a subject without written lessons shows its topic pages as its one Lessons tab (id 'skills').
  assert.deepEqual(tabsFor(bare), ['skills', 'plan', 'leaderboard'])
  assert.deepEqual(tabsFor(book), ['lessons', 'questions', 'plan', 'leaderboard'], 'written lessons: no second list of the same topics')
  assert.equal(tabFrom(null, book), 'lessons')
  assert.equal(tabFrom(null, bare), 'skills')
  assert.equal(tabFrom('contents', book), 'lessons', 'the old topic list opens the lessons')
  assert.equal(tabFrom('lessons', bare), 'skills', 'Lessons opens the topic list where nothing is written yet')
  assert.equal(tabFrom('board', book), 'leaderboard')
  assert.equal(tabFrom('ranks', book), 'leaderboard')
  assert.equal(tabFrom('tree', book), 'lessons')
  assert.equal(tabFrom('tree', bare), 'skills')
  assert.equal(tabFrom('questions', bare), 'skills', 'a tab the subject does not offer falls back')
  assert.equal(tabFrom(null, book, 'plan'), 'plan', 'remembered only without ?view=')
  assert.equal(tabFrom('skills', book, 'plan'), 'lessons')
  assert.equal(tabSearch('lessons', '?view=plan&scope=gate'), '?view=lessons&scope=gate')
  assert.equal(tabSearch('plan', ''), '?view=plan')
  // Every tab's own address opens that tab, whichever tab is remembered (Lessons once led back to the Map).
  for (const offered of [book, bare, { ...book, map: true }])
    for (const t of tabsFor(offered))
      for (const remembered of tabsFor(offered))
        assert.equal(tabFrom(new URLSearchParams(tabSearch(t, '?view=map')).get('view'), offered, remembered), t)
  // The chapter web: a Map tab right after Lessons, only when the subject has one.
  const webbed = { lessons: true, questions: true, map: true }
  assert.deepEqual(tabsFor(webbed), ['lessons', 'map', 'questions', 'plan', 'leaderboard'])
  assert.equal(tabFrom('map', webbed), 'map')
  assert.equal(tabFrom('map', book), 'lessons', 'no web, no Map tab')
  assert.equal(tabSearch('map', ''), '?view=map')
})

test('the subject page shows its chapter web in the Map tab', () => {
  const fs = require('node:fs')
  const s = fs.readFileSync(path.join(__dirname, '..', 'client', 'src', 'pages', 'subject', 'InkSubject.tsx'), 'utf8')
  assert.match(s, /map: webChapters >= 2/)
  assert.match(s, /tab === 'map' \? \([\s\S]*?<SubjectWeb subjectId=\{subject\} \/>/)
  assert.match(s, /offered\.map \? go\('map'\)/, 'Show map opens the Map tab')
})

test('book: next lesson, the reading line and row facts', async () => {
  const { bookLine, nextLesson, lessonState, lessonFacts } = await load('pages/subject/subjectData.ts')
  const ch = [
    { id: 'a', n: 1, title: 'A', lessons: [
      { id: 'a1', title: 'One', href: '/c/s/a1', minutes: 12, checks: 5, done: true, started: true },
      { id: 'a2', title: 'Two', href: '/c/s/a2', minutes: 22, checks: 5, done: false, started: false },
      { id: 'a3', title: 'Three', href: '/c/s/a3', minutes: 30, checks: 3, done: false, started: true },
    ] },
    { id: 'b', n: 2, title: 'B', lessons: [{ id: 'b1', title: 'Soon', href: null, done: false, started: false }] },
  ]
  assert.equal(nextLesson(ch).id, 'a3', 'a started lesson comes before an unstarted one')
  const line = bookLine(ch)
  assert.deepEqual({ done: line.done, total: line.total, next: line.next, to: line.to, hours: line.hours }, { done: 1, total: 3, next: 'Three', to: '/c/s/a3', hours: 1 })
  assert.equal(lessonState(ch[0].lessons[2], nextLesson(ch)), 'current')
  assert.equal(lessonState(ch[0].lessons[0], nextLesson(ch)), 'done')
  assert.equal(lessonState(ch[0].lessons[1], nextLesson(ch)), 'none')
  assert.equal(lessonFacts(ch[0].lessons[0]), '12 min · 5 checks')
  assert.equal(lessonFacts(ch[1].lessons[0]), 'Being written')
  assert.equal(lessonFacts({ id: 'd', title: 'D', href: '/x', pages: 9, read: 4, done: false, started: true }), '4 of 9 pages')
  // Hours only when every lesson has minutes.
  ch[0].lessons[1].minutes = undefined
  assert.equal(bookLine(ch).hours, undefined)
})

test('levels in words, the GATE line and what moves a skill', async () => {
  const { levelOf, gateLine, movesLine } = await load('pages/subject/subjectData.ts')
  assert.deepEqual(levelOf({ progress: 0, completed: false }), { word: 'Not started', filled: 0, next: 'Attempted' })
  assert.equal(levelOf({ progress: 10, completed: false }).word, 'Attempted')
  assert.equal(levelOf({ progress: 40, completed: false }).word, 'Familiar')
  assert.equal(levelOf({ progress: 80, completed: false }).word, 'Proficient')
  assert.deepEqual(levelOf({ progress: 80, completed: true }), { word: 'Mastered', filled: 4, next: null })
  assert.equal(gateLine(18, 24), '18 of 24 lessons are on the GATE syllabus')
  assert.equal(movesLine({ dsa: true, target: 5, solved: 2, lessonsLeft: 0, completed: false }), 'What moves it: solve 3 more problems in this lesson.')
  assert.equal(movesLine({ dsa: false, target: 0, solved: 0, lessonsLeft: 1, completed: false }), 'What moves it: finish 1 lesson that teaches it.')
  assert.equal(movesLine({ dsa: false, target: 0, solved: 0, lessonsLeft: 2, completed: true }), null)
})

test('plan headings and the exam line', async () => {
  const { dayHeading, examLine, daysUntil } = await load('pages/subject/subjectData.ts')
  assert.equal(dayHeading('2026-12-15', 60), 'Tue 15 Dec · 60 min')
  assert.equal(daysUntil('2026-12-17', '2027-02-07'), 52)
  assert.equal(examLine('2027-02-06', '2027-02-07'), 'Planned for GATE on 7 Feb · 1 day')
  assert.equal(daysUntil('2027-03-01', '2027-02-07'), 0)
})

test('ics: all-day events, escaped text, CRLF and folded lines', async () => {
  const { icsCalendar, foldLine } = await load('lib/ics.ts')
  const text = icsCalendar('OS, plan', [{ id: 'os-2026-12-31', date: '2026-12-31', title: 'Operating Systems: Paging; TLB, and more', description: 'line one\nline two' }], new Date('2026-12-17T10:20:30.000Z'))
  assert.ok(text.endsWith('\r\n'))
  assert.ok(!/[^\r]\n/.test(text), 'every line ends in CRLF')
  assert.match(text, /DTSTART;VALUE=DATE:20261231\r\n/)
  assert.match(text, /DTEND;VALUE=DATE:20270101\r\n/, 'the end day rolls over the year')
  assert.match(text, /DTSTAMP:20261217T102030Z/)
  assert.match(text, /SUMMARY:Operating Systems: Paging\\; TLB\\, and more/)
  assert.match(text, /DESCRIPTION:line one\\nline two/)
  assert.match(text, /X-WR-CALNAME:OS\\, plan/)
  const long = foldLine('SUMMARY:' + 'ए'.repeat(60))
  for (const part of long.split('\r\n')) assert.ok(Buffer.byteLength(part) <= 75, `line too long: ${Buffer.byteLength(part)}`)
  assert.equal(long.split('\r\n').slice(1).every((l) => l.startsWith(' ')), true)
  assert.equal(long.replace(/\r\n /g, ''), 'SUMMARY:' + 'ए'.repeat(60), 'unfolding gives the line back')
})

test('past question titles read as papers, not ids', async () => {
  const { pyqTitle } = await load('pages/subject/subjectData.ts')
  assert.equal(pyqTitle('cse-2026-1-cs-53', 'cse-2026-1', 2026), 'GATE CSE 2026 set 1 · Q53')
  assert.equal(pyqTitle('cse-2023-cs-07', 'cse-2023', 2023), 'GATE CSE 2023 · Q7')
  assert.equal(pyqTitle('odd', 'weird', null), 'GATE WEIRD')
})
