// The programming languages course's home (docs/languages/PLAN.md §7): what
// "Your next language" says is what ran, its labels follow the plan, and every
// language has one address.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const ROOT = path.join(__dirname, '..')
const DIR = path.join(ROOT, 'client/src/pages/learn-ink/languages')
const load = (f) => import(pathToFileURL(path.join(DIR, f)).href)
const RAN = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/languages-compare.json'), 'utf8'))

test('every result on the page was run or refused by the real compiler, or is marked as told', async () => {
  const { FACTS } = await load('compare-data.ts')
  const { COMPARE_LANGS } = await load('compare.ts')
  const ids = new Set()
  for (const f of Object.values(FACTS).flat()) {
    assert.ok(!ids.has(f.id), `${f.id} is used once`)
    ids.add(f.id)
    assert.deepEqual(Object.keys(f.in).sort(), [...COMPARE_LANGS].sort(), `${f.id} has every language`)
    for (const l of COMPARE_LANGS) {
      const [code, result] = f.in[l]
      assert.ok(result, `${f.id} ${l} says something`)
      if (code === null || f.told?.includes(l)) continue
      assert.deepEqual(RAN[f.id]?.[l], [code, result], `${f.id} ${l}: run node scripts/languages/compare/verify.mjs`)
    }
  }
})

test('every compared stop is a stop of the path', async () => {
  const { FACTS } = await load('compare-data.ts')
  const dir = path.join(ROOT, 'client/src/learn/content/languages/path')
  const src = fs.readdirSync(dir).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n')
  for (const stop of Object.keys(FACTS)) assert.ok(src.includes(`'${stop}'`), stop)
})

test('the labels: same, new words, trap and not here', async () => {
  const { compareCells, changesAt, stopMark, tally } = await load('compare.ts')
  const mark = (a, b) => compareCells(a, b)
  assert.deepEqual(mark(['7 / 2', '3.5'], ['7 / 2', '3']), { mark: 'trap', differs: true })
  assert.deepEqual(mark(['x = 6', '6'], ['x = 6;', '6']), { mark: 'same', differs: false }, 'a semicolon is not a new look')
  assert.deepEqual(mark(['if x:', 'counts as false'], ['if (x)', "won't compile"]), { mark: 'trap', differs: true })
  assert.deepEqual(mark(['a and b', 'false'], ['a && b', 'false']), { mark: 'words', differs: false })
  assert.deepEqual(mark(['s[1:3]', 'el'], ['s.substr(1, 3)', 'ell']), { mark: 'words', differs: true })
  assert.equal(mark(['ok ? 1 : 0', '1'], [null, 'a plain if and else']).mark, 'not')
  assert.equal(mark([null, 'a loop'], ['a.map(x => x * 2)', '2 4 6']).mark, 'words')
  assert.equal(mark([null, 'a loop'], [null, 'a loop']).mark, 'same')

  const go = changesAt('pl-numbers', 'python', 'go')
  assert.equal(go.find((c) => c.id === 'divide').mark, 'trap')
  assert.equal(stopMark(go), 'trap')
  assert.equal(stopMark([]), undefined)
  for (const [a, b] of [['python', 'go'], ['c', 'cpp'], ['java', 'js']]) {
    const t = tally(a, b)
    assert.equal(t.same + t.words + t.trap + t.not, t.total)
    assert.equal(tally(b, a).trap, t.trap, 'a trap is a trap both ways')
  }
  const self = tally('rust', 'rust')
  assert.equal(self.same, self.total)
})

test('every language the site runs has one address, and none can be a topic', async () => {
  const { ATLAS_LANGS, LANGUAGE_SLUGS, fullLangOf, languageHref, subjectLanguageHref } = await load('slugs.ts')
  assert.equal(new Set(LANGUAGE_SLUGS).size, LANGUAGE_SLUGS.length)
  assert.ok(LANGUAGE_SLUGS.every((s) => !s.startsWith('pl-')))
  const judge = fs.readFileSync(path.join(ROOT, 'src/judge.js'), 'utf8')
  const runs = [...judge.matchAll(/^ {2}([a-z]+):\s+\{ ext:/gm)].map((m) => m[1]).sort()
  assert.deepEqual([...LANGUAGE_SLUGS].sort(), runs, 'the full languages and the atlas are the judge’s languages')
  assert.equal(languageHref('js'), '/learn/languages/javascript')
  assert.equal(fullLangOf('javascript'), 'js')
  assert.equal(fullLangOf('ruby'), null)
  assert.ok(ATLAS_LANGS.ruby)
  assert.equal(subjectLanguageHref('javascript'), '/learn/languages/javascript')
  assert.equal(subjectLanguageHref('os'), null)
  const { crumbs } = await import(pathToFileURL(path.join(ROOT, 'client/src/components/shell/nav.ts')).href)
  assert.equal(crumbs('/learn/languages/cpp', '').at(-1).label, 'C++', 'the trail names the language, not its address')
})

test('a stop\'s line is read whole: short, and never cut inside a thought', async () => {
  const { brief } = await load('brief.ts')
  assert.equal(brief('A loop inside a loop: rows and columns.'), 'A loop inside a loop: rows and columns.')
  assert.equal(brief('Numbers as rows of bits: and, or, xor, not, shifts, and the masks built from them.'), 'Numbers as rows of bits.')
  assert.equal(brief('Fixed arrays and growable lists (vector, ArrayList, list, slice, Vec), indexing, bounds and how they grow.'), 'Fixed arrays and growable lists, indexing.')
  const root = path.join(ROOT, 'client/src/learn/content/languages')
  for (const dir of ['path', 'tracks'])
    for (const f of fs.readdirSync(path.join(root, dir)))
      for (const [, , line] of fs.readFileSync(path.join(root, dir, f), 'utf8').matchAll(/blurb: (['"])(.*?)\1[,} ]/g)) {
        const short = brief(line)
        assert.ok(short.length <= 66 && short.length > 10, `${f}: ${short}`)
        assert.match(short, /[^.…]\.$|\?$/, `${f}: ${short}`)
      }
})

test('a language on one page: every syntax card once, under the page that teaches it, on two sides', async () => {
  const { sheetRows, sheetSize, sheetHeight } = await load('sheetData.ts')
  const pages = [
    { id: 'a', title: 'While', blocks: [{ t: 'syntax', id: 'w' }, { t: 'h', text: 'x' }] },
    { id: 'b', title: 'Not here', blocks: [{ t: 'syntax', id: 'none' }] },
    { id: 'c', title: 'Again', blocks: [{ t: 'syntax', id: 'same' }, { t: 'syntax', id: 'f' }] },
  ]
  const syntax = { w: [['while', 'go round'], ' x:'], none: { none: true, instead: 'use a flag' }, same: ['while x:'], f: ['for i in r:\n', ['    f(i)', 'the body']] }
  const rows = sheetRows(pages, syntax)
  assert.deepEqual(rows, [
    { page: 'a', title: 'While', code: ['while x:'] },
    { page: 'c', title: 'Again', code: ['for i in r:\n    f(i)'] },
  ])
  const many = (n) => Array.from({ length: n }, (_, i) => ({ id: `s${i}`, title: 'Stop', rows: Array(5).fill(rows[1]) }))
  assert.equal(sheetSize(many(3)), 8.5)
  assert.ok(sheetSize(many(29)) < 8.5, 'a full sheet is set smaller')
  assert.ok(sheetHeight(many(29), sheetSize(many(29))) <= 6 * 255)
  assert.equal(sheetSize(many(200)), null)
})

test('a page is listed by the name it gave itself; a lesson by its stop', async () => {
  const { listName } = await import(pathToFileURL(path.join(ROOT, 'client/src/components/shell/pageNames.ts')).href)
  assert.equal(listName('/learn/languages/pl-functions/call', [{ label: 'Defining and calling functions' }, { label: 'Calling' }]), 'Defining and calling functions')
  assert.equal(listName('/courses/dsa/arrays/two', [{ label: 'Arrays' }, { label: 'Two pointers' }]), 'Two pointers')
  assert.equal(listName('/x', []), undefined)
})

test('Continue goes to the first page not read yet', async () => {
  const { firstUnread } = await import(pathToFileURL(path.join(ROOT, 'client/src/pages/learn-ink/topicProgress.ts')).href)
  const pages = ['a', 'b', 'c'].map((id) => ({ id }))
  assert.equal(firstUnread(['page:t/a', 'page:t/c', 'page:other/b'], 't', pages), 'b')
  assert.equal(firstUnread(['page:t/old'], 't', pages), 'a')
  assert.equal(firstUnread(pages.map((p) => `page:t/${p.id}`), 't', pages), 'a')
})
