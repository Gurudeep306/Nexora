// Premium polish P-A 2: the subject page's hero (progress ring, next lesson, GATE weight)
// and chapter cards (docs/redesign/polish/research/subject-pages.md).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const src = (rel) => path.join(__dirname, '..', 'client', 'src', rel)
const load = (rel) => import(pathToFileURL(src(rel)).href)
const read = (rel) => fs.readFileSync(src(rel), 'utf8')

const L = (id, o = {}) => ({ id, title: id, href: `/courses/os/${id}`, minutes: 60, done: false, started: false, ...o })
const book = () => [
  { id: 'c1', n: 1, title: 'Processes', lessons: [L('a', { done: true, started: true }), L('b', { started: true }), L('c')] },
  { id: 'c2', n: 2, title: 'Scheduling', lessons: [L('d'), L('e', { minutes: 90 })] },
  { id: 'c3', n: 3, title: 'Being written', lessons: [{ id: 'f', title: 'f', href: null, done: false, started: false }] },
]

test('hero numbers: lessons, chapters and hours left count only lessons you can open', async () => {
  const { heroNumbers, nextPlace, percentText } = await load('pages/subject/subjectData.ts')
  const h = heroNumbers(book())
  assert.deepEqual(h, { done: 1, total: 5, share: 0.2, chaptersDone: 0, chapters: 2, hoursLeft: 5 })
  const n = nextPlace(book())
  assert.equal(n.lesson.id, 'b', 'the started, unfinished lesson comes first')
  assert.equal(n.n, '1.2')
  assert.equal(n.chapter.title, 'Processes')
  // A finished chapter counts; no minutes on a lesson means no hours.
  const done = book()
  done[0].lessons.forEach((l) => (l.done = true))
  done[1].lessons[1].minutes = undefined
  const h2 = heroNumbers(done)
  assert.equal(h2.chaptersDone, 1)
  assert.equal(h2.hoursLeft, undefined)
  assert.equal(nextPlace(done).n, '2.1')
  // Every lesson done: nothing next, 0 h left.
  const all = book()
  all.slice(0, 2).forEach((c) => c.lessons.forEach((l) => (l.done = true)))
  assert.equal(nextPlace(all), null)
  assert.equal(heroNumbers(all).hoursLeft, 0)
  // The ring's words: never 100% early, never 0% once a lesson is done.
  assert.equal(percentText(0, 36), '0%')
  assert.equal(percentText(1, 300), '1%')
  assert.equal(percentText(35, 36), '97%')
  assert.equal(percentText(299, 300), '99%')
  assert.equal(percentText(36, 36), '100%')
  assert.equal(percentText(0, 0), '0%')
})

test('GATE weight: the last five papers averaged, years with no question count as 0', async () => {
  const { gateWeight, marksText } = await load('pages/subject/subjectData.ts')
  const years = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
  const marks = { 2015: 6.33, 2016: 5, 2017: 7, 2018: 6, 2019: 7, 2020: 6, 2021: 6.5, 2022: 5, 2023: 8, 2024: 6, 2025: 8.5, 2026: 7.5 }
  const w = gateWeight(marks, years)
  assert.equal(w.avg, 7, '(5 + 8 + 6 + 8.5 + 7.5) / 5 = 7')
  assert.equal(w.from, 2022)
  assert.equal(w.to, 2026)
  assert.equal(w.series.length, 10)
  assert.equal(w.seriesFrom, 2017)
  // A missing year is 0, and the average rounds to half a mark.
  const gap = gateWeight({ 2022: 4, 2023: 5, 2025: 4 }, years)
  assert.equal(gap.avg, 2.5, '13 / 5 = 2.6 → 2.5')
  assert.equal(gateWeight({}, years), null, 'never asked: no weight')
  assert.equal(gateWeight(undefined, years), null)
  assert.equal(gateWeight(marks, []), null)
  assert.equal(marksText(7), '7 marks')
  assert.equal(marksText(8.5), '8.5 marks')
  assert.equal(marksText(1), '1 mark')
})

test('chapter cards: lessons and time, or pages for DSA; nothing while being written', async () => {
  const { chapterFacts } = await load('pages/subject/subjectData.ts')
  const [c1, c2, c3] = book()
  assert.equal(chapterFacts(c1), '3 lessons · about 3 h')
  assert.equal(chapterFacts(c2), '2 lessons · about 3 h')
  assert.equal(chapterFacts({ ...c2, lessons: [L('x', { minutes: 45 })] }), '1 lesson · 45 min')
  assert.equal(chapterFacts({ ...c1, lessons: [L('p', { minutes: undefined, pages: 24 }), L('q', { minutes: undefined, pages: 23 })] }), '2 lessons · 47 pages')
  assert.equal(chapterFacts(c3), undefined)
})

test('the subject page draws the hero, the rail and chapter cards; the old page is gone', () => {
  const page = read('pages/subject/InkSubject.tsx')
  assert.match(page, /<SubjectHero chapters=\{book\.chapters\} signedIn=\{data\.signedIn\} \/>/)
  assert.match(page, /rail=\{rail\}/)
  assert.match(page, /<div className="sj-rail-inline">\{rail\}<\/div>/, 'below 1360px the rail is drawn under the progress card')
  assert.match(page, /facts=\{chapterFacts\(c\)\} meter/)
  assert.match(page, /tab !== 'lessons' && reading/, 'the reading line stays on the other tabs')
  const hero = read('pages/subject/SubjectHero.tsx')
  assert.match(hero, /useGateTrends\(exam\)/, 'GATE weight from our own bank of past papers')
  assert.match(hero, /cacheKey: 'gate:me:summary', skip: !signedIn/, 'your accuracy only when signed in')
  assert.match(hero, /variant="primary"/, 'one primary: Continue or Start')
  assert.equal((hero.match(/variant="primary"/g) || []).length, 1)
  const entry = read('pages/SubjectPage.tsx')
  assert.doesNotMatch(entry, /useInk|ClassicSubject/)
  for (const gone of ['SubjectBook.tsx', 'SubjectContents.tsx', 'SubjectExtras.tsx', 'NexusPalette.tsx', 'CourseLesson.tsx', 'extras.tsx', 'subject-contents.css'])
    assert.equal(fs.existsSync(src(`components/nexus/${gone}`)), false, `${gone} was only the old page's`)
  const css = read('pages/subject/subject.css')
  for (const rule of css.split('}').map((r) => r.trim()).filter((r) => r && !r.startsWith('@') && !r.startsWith('/*')))
    assert.match(rule.split('{')[0].trim(), /^(:root\[data-ui='ink'\]|\/\*)/, `every rule is under Ink: ${rule.slice(0, 60)}`)
})

test('the progress ring is Tremor-style SVG: a track and an arc set by the dash offset', async () => {
  const ring = read('components/learn-kit/ProgressRing.tsx')
  assert.match(ring, /Apache-2\.0/)
  assert.match(ring, /strokeDasharray=\{`\$\{c\} \$\{c\}`\}/)
  assert.match(ring, /strokeDashoffset=\{c - v \* c\}/)
  assert.match(ring, /role="img" aria-label=\{label\}/)
  assert.match(read('components/learn-kit/index.ts'), /ProgressRing/)
})
