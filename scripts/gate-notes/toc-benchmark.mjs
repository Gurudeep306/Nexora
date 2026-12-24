#!/usr/bin/env node
/*
  The part of the Theory of Computation benchmark a program can measure
  (docs/gate/toc/BENCHMARK.md). Every lesson of every chapter is held to the
  same numbers; the rest of the benchmark is read by a person. Compiler Design
  (docs/gate/cd/BENCHMARK.md) is held to them too, and Computer Networks to
  these and to docs/gate/cn/TEACHING.md.

    node scripts/gate-notes/toc-benchmark.mjs            # every toc lesson
    node scripts/gate-notes/toc-benchmark.mjs 06         # one chapter
    node scripts/gate-notes/toc-benchmark.mjs cd         # every Compiler Design lesson
    node scripts/gate-notes/toc-benchmark.mjs cd 04      # one chapter of it
*/
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')

export const LIMITS = {
  /** Words a student sees without opening anything (proofs, tricks and folded questions are not counted). */
  lesson: 1500,
  /** Words in one ## section. */
  section: 200,
  /** Words in one paragraph or list item. */
  paragraph: 45,
  /** Lines in the summary. */
  summary: 7,
  /** Characters in the title of a folded question. */
  title: 48,
  /** Tricks in one category, and words in one: in a lesson, under a past question. */
  tricks: 2,
  trick: 75,
  shortcut: 90,
  /** Folded examples in one category, how many of them hold a figure, and words in one. */
  examples: 3,
  moving: 2,
  example: 130,
  /** Practice questions in a lesson. */
  practice: 5,
}
/** A course that teaches every idea from nothing (docs/gate/cn/TEACHING.md) has more to read, and the reading comes first. */
export const TAUGHT = { ...LIMITS, lesson: 2800, section: 300 }
const TAUGHT_SUBJECTS = new Set(['cn'])
/** Words before the first category, sections before it, and words that lead to the first figure of a category. */
const OPENING = { words: 220, sections: 2, lead: 35 }
const FIGURE = /^:{3,}(machine|strings|pattern|regex|mock|viz|lab)\{/m
const BANNED = [/—/, /\bobviously\b/i, /\bclearly\b/i, /\btrivial(ly)?\b/i, /\bit is easy to see\b/i, /\bas we all know\b/i, /\bin this section\b/i]

const attr = (line, name) => new RegExp(`\\b${name}="([^"]*)"`).exec(line)?.[1]
const wordsIn = (s) => (s.replace(/\$\$?[^$]*\$\$?/g, ' x ').match(/[A-Za-z][A-Za-z’'-]*/g) ?? []).length
/** What a student reads: no block heads, of a link only its text, and not the way to the next lesson (the last line, “Next: …”). */
const prose = (s) => s.replace(/\n\nNext: (?:.|\n(?!\n))*\s*$/, '').replace(/^:{3,}.*$/gm, '').replace(/\]\([^)\s]*\)/g, ']')

/** What is wrong with the text of one trick (BENCHMARK.md §6): the move, then its labelled lines, each once and in order. */
export function trickProblems(text, labels, limit) {
  const out = []
  const found = [...text.matchAll(/^- \*\*([^*]+):\*\*/gm)].map((m) => m[1])
  if (found.join() !== labels.join()) out.push(`its lines must be ${labels.map((l) => `“${l}:”`).join(', ')}, in this order`)
  if (!text.split(/^- /m)[0].trim()) out.push('it starts with the move, before its lines')
  if (wordsIn(text) > limit) out.push(`${wordsIn(text)} words; the limit is ${limit}`)
  if (/Fails when:\*\*\s*(never|nothing|none)\b/i.test(text)) out.push('“Fails when” names a look-alike question where it gives a wrong answer')
  return out
}

/** What a lesson that must teach from nothing leaves out: the way to the idea before the first category, and the reason for each category. */
function teachingProblems(shown) {
  const out = []
  const [head, ...sections] = shown.split(/^## /m)
  const first = sections.findIndex((s) => /\*\*Spot it:\*\*/.test(s))
  const opening = [head, ...sections.slice(0, first)].join('\n')
  if (first < 0) return out
  if (first < OPENING.sections) out.push(`${first} sections before the first category; the way from the problem to the idea takes at least ${OPENING.sections}`)
  if (wordsIn(prose(opening)) < OPENING.words) out.push(`${wordsIn(prose(opening))} words before the first category; a beginner needs at least ${OPENING.words}`)
  if (!FIGURE.test(opening)) out.push('no figure before the first category: show the problem or the first simple idea')
  if (!/^\s*(?:-|\d+\.) /m.test(opening)) out.push('the way to the idea is written point by point: a list before the first category')
  if (!/^:{3,}intuition\{/m.test(shown)) out.push('no :::intuition, the one picture to keep')
  for (const s of sections.slice(first)) {
    const spot = s.search(/\*\*Spot it:\*\*/)
    if (spot < 0) continue
    const [name, ...rest] = s.split('\n')
    const start = s.search(/^:{3,}(?:machine|viz|lab|note|example|mock)\{/m)
    const lead = wordsIn(prose(rest.join('\n').slice(0, Math.max(0, start - name.length - 1))))
    if (lead < OPENING.lead) out.push(`“${name}”: ${lead} words before its first figure; say in at least ${OPENING.lead} which problem this solves and why it works`)
    if (spot < start) out.push(`“${name}”: Spot it comes after the idea, its figure and the worked example`)
  }
  return out
}

/** What is below the benchmark in one lesson ([] when nothing is). `years` gives the year of a past question, `shortcuts` the trick in its solution. */
export function lessonProblems(source, { practice = [], years = {}, shortcuts, taught = false } = {}) {
  const out = []
  const limits = taught ? TAUGHT : LIMITS
  const body = source.split(/^---$/m).slice(2).join('---')
  const deep = [...body.matchAll(/^(:{3,})proof\{(.*)\}$/gm)]
  for (const m of deep) if (!/depth="deep"/.test(m[2])) out.push('a proof must be depth="deep": the lesson must work without it')
  const all = body.replace(/^(:{3,})proof\{[^]*?^\1$/gm, '')
  const TRICK = /^(:{3,})trick\{(.*)\}\n([^]*?)^\1$/gm
  const MORE = /^(:{4,})example\{(.*\bview="row".*)\}\n([^]*?)^\1$/gm
  const plain = (s) => s.replace(TRICK, '').replace(MORE, '')
  const seen = plain(all)
  for (const [, , head, text] of all.matchAll(TRICK)) {
    const id = /#([a-z0-9-]+)/.exec(head)?.[1]
    if (!id) out.push(`the trick “${attr(head, 'title')}” needs a #id`)
    for (const p of trickProblems(text, ['Works when', 'Fails when', 'Example'], LIMITS.trick)) out.push(`the trick ${id}: ${p}`)
  }

  if (wordsIn(prose(seen)) > limits.lesson) out.push(`${wordsIn(prose(seen))} words; the limit is ${limits.lesson}`)
  if (taught) out.push(...teachingProblems(seen))
  for (const re of BANNED) if (re.test(source)) out.push(`the text uses ${re.source.replace(/\\b/g, '')}`)

  const added = new Set()
  for (const [, , head, text] of all.matchAll(MORE)) {
    const id = /#([a-z0-9-]+)/.exec(head)?.[1] ?? attr(head, 'title')
    if (wordsIn(prose(text)) > LIMITS.example) out.push(`the example ${id}: ${wordsIn(prose(text))} words; the limit is ${LIMITS.example}`)
    const adds = attr(head, 'adds')?.toLowerCase()
    if (!adds) out.push(`the example ${id}: adds="…" says what is new in it`)
    else if (added.has(adds)) out.push(`the example ${id}: another example already adds the same`)
    added.add(adds)
    if ((attr(head, 'title') ?? '').length > LIMITS.title) out.push(`the example ${id}: its title is over ${LIMITS.title} characters`)
  }

  const [, ...sections] = all.split(/^## /m)
  for (const s of sections) {
    const name = s.split('\n')[0]
    const say = (m) => out.push(`“${name}”: ${m}`)
    const tricks = s.match(/^:{3,}trick\{/gm)?.length ?? 0
    const n = wordsIn(prose(plain(s)))
    if (n > limits.section) say(`${n} words; the limit is ${limits.section}`)
    for (const p of prose(plain(s)).split(/\n\s*\n|\n(?=\s*(?:[-*]|\d+\.) )/)) if (!/^\s*\|/.test(p) && wordsIn(p) > LIMITS.paragraph) say(`a paragraph of ${wordsIn(p)} words (“${p.trim().slice(0, 40)}…”); the limit is ${LIMITS.paragraph}`)

    const pyqs = s.match(/^:{3,}pyq\{.*$/gm) ?? []
    const own = s.match(/^:{3,}practice\{.*$/gm) ?? []
    for (const q of [...pyqs, ...own]) {
      const t = attr(q, 'title')
      if (attr(q, 'view') !== 'row' || !t) say(`${attr(q, 'id')} must be folded: view="row" title="…"`)
      else if (t.length > LIMITS.title) say(`the title “${t}” is over ${LIMITS.title} characters`)
    }
    if (!pyqs.length && !own.length && !/\*\*Spot it:\*\*/.test(s)) continue // not a category
    if (!/\*\*Spot it:\*\*/.test(s)) say('a category starts with **Spot it:**, the words in a question that give it away')
    const more = [...s.matchAll(MORE)]
    const levels = more.map(([, , head]) => ['easy', 'medium', 'gate'].indexOf(attr(head, 'level')))
    if (more.length < LIMITS.examples) say(`${more.length} folded examples; a category has at least ${LIMITS.examples}`)
    else {
      if (new Set(levels).size < 3) say('its folded examples must include an easy, a medium and a GATE-level one')
      if (levels.some((l, i) => i && l < levels[i - 1])) say('its folded examples go from easy to GATE level')
      if (more.filter(([, , , text]) => FIGURE.test(text)).length < LIMITS.moving) say(`at least ${LIMITS.moving} of its folded examples hold an animated figure`)
    }
    if (!FIGURE.test(plain(s))) say('a category needs its own animated figure')
    if (!tricks || tricks > LIMITS.tricks) say(`${tricks} tricks; a category has 1 to ${LIMITS.tricks}`)
    if (!/^:{3,}example\{/m.test(plain(s))) say('a category needs a worked example')
    const recent = pyqs.some((q) => years[attr(q, 'id')] >= 2016)
    if (own.length < (recent ? 2 : 1)) say(recent ? 'a past question from 2016 or later is here, so two practice questions are needed' : 'a category needs a practice question of our own')
  }
  if (shortcuts)
    for (const q of all.match(/^:{3,}pyq\{.*$/gm) ?? []) {
      const id = attr(q, 'id')
      for (const p of shortcuts[id] ? trickProblems(shortcuts[id], ['Works when', 'Fails when'], LIMITS.shortcut) : ['its solution has no trick (the shortcut field)']) out.push(`${id}: ${p}`)
    }
  for (const e of body.matchAll(/^:{3,}step\{(.*)\}$/gm)) if (!attr(e[0], 'why')) out.push('a step of a worked example has no why="…"')
  if (/^:{3,}step\s*$/m.test(body)) out.push('a step of a worked example has no why="…"')

  const sum = /^(:{3,})summary\{.*\}\n([^]*?)^\1$/m.exec(body)?.[2]
  if (!sum) out.push('no :::summary at the end')
  else if ((sum.match(/^- /gm) ?? []).length > LIMITS.summary) out.push(`the summary has more than ${LIMITS.summary} lines`)
  if (practice.length < LIMITS.practice) out.push(`${practice.length} practice questions; at least ${LIMITS.practice} are needed`)
  for (const q of practice) if (!q.common_wrong?.length) out.push(`${q.id}: say why at least one wrong answer is wrong (common_wrong)`)
  return out
}

/** Every lesson of a subject with its problems. */
export function checkCourse(root = ROOT, only = '', subject = 'toc') {
  const bank = JSON.parse(fs.readFileSync(path.join(root, 'src/gate/questions.json'), 'utf8'))
  const years = Object.fromEntries((Array.isArray(bank) ? bank : bank.questions).map((q) => [q.id, q.year]))
  const solutions = path.join(root, 'src/gate/solutions')
  const shortcuts = Object.fromEntries(fs.readdirSync(solutions).filter((f) => f.endsWith('.json')).flatMap((f) => Object.entries(JSON.parse(fs.readFileSync(path.join(solutions, f), 'utf8')).solutions).map(([id, x]) => [id, x.shortcut])))
  const dir = path.join(root, 'content/gate-notes', subject)
  const out = []
  for (const ch of fs.readdirSync(dir).filter((d) => /^\d\d-/.test(d) && d.startsWith(only)).sort()) {
    const file = path.join(dir, ch, 'practice.json')
    const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []
    for (const f of fs.readdirSync(path.join(dir, ch)).filter((x) => /^\d\d-.*\.md$/.test(x)).sort()) {
      const practice = all.filter((q) => q.id.startsWith(`nx-${subject}-${ch.slice(0, 2)}-${f.slice(0, 2)}-`))
      out.push({ lesson: `${ch}/${f}`, problems: lessonProblems(fs.readFileSync(path.join(dir, ch, f), 'utf8'), { practice, years, shortcuts, taught: TAUGHT_SUBJECTS.has(subject) }) })
    }
  }
  return out
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [a = '', b = ''] = process.argv.slice(2)
  const rows = /^\d*$/.test(a) ? checkCourse(ROOT, a) : checkCourse(ROOT, b, a)
  for (const r of rows) {
    console.log(`${r.problems.length ? '✗' : '✓'} ${r.lesson}`)
    for (const p of r.problems) console.log(`    ${p}`)
  }
  process.exit(rows.some((r) => r.problems.length) ? 1 : 0)
}
