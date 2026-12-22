#!/usr/bin/env node
/*
  The part of the Theory of Computation benchmark a program can measure
  (docs/gate/toc/BENCHMARK.md). Every lesson of every chapter is held to the
  same numbers; the rest of the benchmark is read by a person.

    node scripts/gate-notes/toc-benchmark.mjs            # every toc lesson
    node scripts/gate-notes/toc-benchmark.mjs 06         # one chapter
*/
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')

export const LIMITS = {
  /** Words a student sees without opening anything (proofs and folded questions are not counted). */
  lesson: 1500,
  /** Words in one ## section. */
  section: 200,
  /** Words in one paragraph or list item. */
  paragraph: 45,
  /** Lines in the summary. */
  summary: 7,
  /** Characters in the title of a folded question. */
  title: 48,
  /** Practice questions in a lesson. */
  practice: 5,
}
const FIGURE = /^:{3,}(machine|strings|pattern|regex|mock|viz|lab)\{/m
const BANNED = [/—/, /\bobviously\b/i, /\bclearly\b/i, /\btrivial(ly)?\b/i, /\bit is easy to see\b/i, /\bas we all know\b/i, /\bin this section\b/i]

const attr = (line, name) => new RegExp(`\\b${name}="([^"]*)"`).exec(line)?.[1]
const wordsIn = (s) => (s.replace(/\$\$?[^$]*\$\$?/g, ' x ').match(/[A-Za-z][A-Za-z’'-]*/g) ?? []).length
const prose = (s) => s.replace(/^:{3,}.*$/gm, '')

/** What is below the benchmark in one lesson ([] when nothing is). `years` gives the year of a past question. */
export function lessonProblems(source, { practice = [], years = {} } = {}) {
  const out = []
  const body = source.split(/^---$/m).slice(2).join('---')
  const deep = [...body.matchAll(/^(:{3,})proof\{(.*)\}$/gm)]
  for (const m of deep) if (!/depth="deep"/.test(m[2])) out.push('a proof must be depth="deep": the lesson must work without it')
  const seen = body.replace(/^(:{3,})proof\{[^]*?^\1$/gm, '')

  if (wordsIn(prose(seen)) > LIMITS.lesson) out.push(`${wordsIn(prose(seen))} words; the limit is ${LIMITS.lesson}`)
  for (const re of BANNED) if (re.test(source)) out.push(`the text uses ${re.source.replace(/\\b/g, '')}`)

  const [, ...sections] = seen.split(/^## /m)
  for (const s of sections) {
    const name = s.split('\n')[0]
    const say = (m) => out.push(`“${name}”: ${m}`)
    const n = wordsIn(prose(s))
    if (n > LIMITS.section) say(`${n} words; the limit is ${LIMITS.section}`)
    for (const p of prose(s).split(/\n\s*\n|\n(?=\s*(?:[-*]|\d+\.) )/)) if (!/^\s*\|/.test(p) && wordsIn(p) > LIMITS.paragraph) say(`a paragraph of ${wordsIn(p)} words (“${p.trim().slice(0, 40)}…”); the limit is ${LIMITS.paragraph}`)

    const pyqs = s.match(/^:{3,}pyq\{.*$/gm) ?? []
    const own = s.match(/^:{3,}practice\{.*$/gm) ?? []
    for (const q of [...pyqs, ...own]) {
      const t = attr(q, 'title')
      if (attr(q, 'view') !== 'row' || !t) say(`${attr(q, 'id')} must be folded: view="row" title="…"`)
      else if (t.length > LIMITS.title) say(`the title “${t}” is over ${LIMITS.title} characters`)
    }
    if (!pyqs.length && !own.length && !/\*\*Spot it:\*\*/.test(s)) continue // not a category
    if (!/\*\*Spot it:\*\*/.test(s)) say('a category starts with **Spot it:**, the words in a question that give it away')
    if (!FIGURE.test(s)) say('a category needs its own animated figure')
    if (!/^:{3,}example\{/m.test(s)) say('a category needs a worked example')
    const recent = pyqs.some((q) => years[attr(q, 'id')] >= 2016)
    if (own.length < (recent ? 2 : 1)) say(recent ? 'a past question from 2016 or later is here, so two practice questions are needed' : 'a category needs a practice question of our own')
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

/** Every toc lesson with its problems. */
export function checkCourse(root = ROOT, only = '') {
  const bank = JSON.parse(fs.readFileSync(path.join(root, 'src/gate/questions.json'), 'utf8'))
  const years = Object.fromEntries((Array.isArray(bank) ? bank : bank.questions).map((q) => [q.id, q.year]))
  const dir = path.join(root, 'content/gate-notes/toc')
  const out = []
  for (const ch of fs.readdirSync(dir).filter((d) => /^\d\d-/.test(d) && d.startsWith(only)).sort()) {
    const file = path.join(dir, ch, 'practice.json')
    const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []
    for (const f of fs.readdirSync(path.join(dir, ch)).filter((x) => /^\d\d-.*\.md$/.test(x)).sort()) {
      const practice = all.filter((q) => q.id.startsWith(`nx-toc-${ch.slice(0, 2)}-${f.slice(0, 2)}-`))
      out.push({ lesson: `${ch}/${f}`, problems: lessonProblems(fs.readFileSync(path.join(dir, ch, f), 'utf8'), { practice, years }) })
    }
  }
  return out
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = checkCourse(ROOT, process.argv[2])
  for (const r of rows) {
    console.log(`${r.problems.length ? '✗' : '✓'} ${r.lesson}`)
    for (const p of r.problems) console.log(`    ${p}`)
  }
  process.exit(rows.some((r) => r.problems.length) ? 1 : 0)
}
