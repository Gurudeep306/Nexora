#!/usr/bin/env node
/*
  The Engineering course's plan, as the hub and module pages read it
  (phase P30, PRESENTATION.md §3 and §5).

  docs/engineering/CURRICULUM.md is the one source: every module in study
  order (Module 15 first, then 0 to 11, then 16, then 12 to 14), its purpose
  and every planned lesson with its question, how it is shown (Live,
  Recorded, Model) and its interview topics. This script writes
  content/engineering/curriculum.json from it, so the site never parses
  Markdown. Which lessons are published, and how far a learner is, are not
  in the plan: the page joins the plan with the published lesson.json files
  and the learner's progress (client/src/pages/engineering/hub/curriculum.ts).

  It also checks the plan against the content: every content module folder
  has the address part listed here, and every lesson.json has a row in the
  curriculum, in its own module.

    node scripts/engineering/build-curriculum.mjs          # write the file
    node scripts/engineering/build-curriculum.mjs --check  # fail if it is stale or the content disagrees

  tests/engineering-curriculum.test.js runs --check.
*/
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SOURCE = 'docs/engineering/CURRICULUM.md'
const OUT = 'content/engineering/curriculum.json'

/*
  Each module's address part (/engineering/<nn>-<slug>, BLUEPRINT.md §5) and
  its content folder (content/engineering/<nn>-<slug>/). The ones with
  content or a phase file are fixed there (00-whole-path, 02-http,
  15-from-zero in P42, 16-distributed in P45); the rest follow the approved
  design prototype (prototype/data.ts) and become fixed when their first
  lesson is written.
*/
export const SLUGS = {
  0: 'whole-path',
  1: 'networks',
  2: 'http',
  3: 'apis',
  4: 'server',
  5: 'security',
  6: 'data',
  7: 'scale',
  8: 'browser',
  9: 'shipping',
  10: 'devices',
  11: 'design',
  12: 'ai',
  13: 'code',
  14: 'build',
  15: 'from-zero',
  16: 'distributed',
}

/** Modules whose passed placement check skips them in the path (CURRICULUM.md: pass Module 15's check and start at Module 0). */
const SKIPPABLE = new Set([15])

const pad = (n) => String(n).padStart(2, '0')
const plain = (s) =>
  s
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()

/** "… (Live and Model)" → ['live', 'model']: only the last bracket counts, and only these three words. */
function labelsOf(seen) {
  const m = seen.match(/\(([^()]*)\)\s*$/)
  if (!m) return []
  const out = []
  for (const w of ['Live', 'Recorded', 'Model']) if (new RegExp(`\\b${w}\\b`).test(m[1])) out.push(w.toLowerCase())
  return out
}

const cells = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim())

export function parseCurriculum(md) {
  const modules = []
  const heads = [...md.matchAll(/^## Module (\d+) — (.+)$/gm)]
  heads.forEach((h, i) => {
    const n = Number(h[1])
    const full = h[2].trim()
    const note = full.match(/\(([^)]*)\)\s*$/)?.[1]
    const title = full.replace(/\s*\([^)]*\)\s*$/, '').trim()
    const end = i + 1 < heads.length ? heads[i + 1].index : md.indexOf('\n## ', h.index + h[0].length)
    const body = md.slice(h.index + h[0].length, end === -1 ? undefined : end)
    const purpose = body.match(/\*\*Purpose:\*\*([\s\S]*?)(?:\n\s*\n|$)/)?.[1]
    if (!purpose) throw new Error(`Module ${n}: no **Purpose:** paragraph`)
    const lines = body.split('\n')
    const headAt = lines.findIndex((l) => /^\|\s*Id\s*\|/.test(l))
    if (headAt === -1) throw new Error(`Module ${n}: no lesson table`)
    const cols = cells(lines[headAt]).map((c) => c.toLowerCase())
    // Module 11's capstones are "Design" and "What is tested"; Module 12 lists questions only.
    const col = (...names) => names.map((x) => cols.indexOf(x)).find((x) => x >= 0) ?? -1
    const lessons = []
    for (const line of lines.slice(headAt + 2)) {
      if (!line.startsWith('|')) break
      const c = cells(line)
      const id = c[col('id')]
      if (!/^\d{2}-\d{2}$/.test(id)) throw new Error(`Module ${n}: bad lesson id "${id}"`)
      if (Number(id.slice(0, 2)) !== n) throw new Error(`Lesson ${id} is listed under Module ${n}`)
      const seen = col('you see') >= 0 ? c[col('you see')] : ''
      const interview = col('interview', 'what is tested') >= 0 ? plain(c[col('interview', 'what is tested')]) : ''
      lessons.push({
        id,
        // "**Why …?** (the pilot)": the bracket is the curriculum's own note, not the question
        question: plain(c[col('question', 'design')].replace(/^(\*\*[^*]+\*\*)\s*\([^)]*\)$/, '$1')),
        labels: labelsOf(seen),
        interview: interview && interview !== '—' ? interview : null,
      })
    }
    if (!lessons.length) throw new Error(`Module ${n}: the lesson table is empty`)
    if (!SLUGS[n]) throw new Error(`Module ${n} has no address part in SLUGS (scripts/engineering/build-curriculum.mjs)`)
    modules.push({
      n,
      id: `${pad(n)}-${SLUGS[n]}`,
      title,
      ...(note ? { note } : {}),
      // the curriculum writes "**Purpose:** for someone…"; on its own the sentence starts with a capital
      purpose: plain(purpose).replace(/^./, (c) => c.toUpperCase()),
      ...(SKIPPABLE.has(n) ? { skippable: true } : {}),
      lessons,
    })
  })
  const seen = new Set()
  for (const m of modules) {
    if (seen.has(m.n)) throw new Error(`Module ${m.n} appears twice`)
    seen.add(m.n)
  }
  return { source: SOURCE, modules }
}

/** Disagreements between the plan and content/engineering (empty when they agree). */
export function contentProblems(plan, contentDir = join(ROOT, 'content/engineering')) {
  const problems = []
  const byN = new Map(plan.modules.map((m) => [m.n, m]))
  const folders = existsSync(contentDir) ? readdirSync(contentDir).filter((f) => /^\d{2}-/.test(f) && statSync(join(contentDir, f)).isDirectory()) : []
  for (const folder of folders) {
    const m = byN.get(Number(folder.slice(0, 2)))
    if (!m) {
      problems.push(`content/engineering/${folder}: no such module in ${SOURCE}`)
      continue
    }
    if (m.id !== folder) problems.push(`content/engineering/${folder}: Module ${m.n}'s address part is ${m.id} (SLUGS in build-curriculum.mjs)`)
    for (const l of readdirSync(join(contentDir, folder))) {
      const file = join(contentDir, folder, l, 'lesson.json')
      if (!existsSync(file)) continue
      const lesson = JSON.parse(readFileSync(file, 'utf8'))
      if (!m.lessons.some((x) => x.id === lesson.id)) problems.push(`${folder}/${l}: lesson ${lesson.id} has no row in Module ${m.n} of ${SOURCE}`)
      if (lesson.module !== m.id) problems.push(`${folder}/${l}: lesson.json says module "${lesson.module}", the folder is ${m.id}`)
    }
  }
  return problems
}

export const render = (plan) => `${JSON.stringify(plan, null, 2)}\n`

function main() {
  const check = process.argv.includes('--check')
  const plan = parseCurriculum(readFileSync(join(ROOT, SOURCE), 'utf8'))
  const problems = contentProblems(plan)
  const text = render(plan)
  const outFile = join(ROOT, OUT)
  if (check) {
    const old = existsSync(outFile) ? readFileSync(outFile, 'utf8') : ''
    if (old !== text) problems.push(`${OUT} is stale: run node scripts/engineering/build-curriculum.mjs`)
    if (problems.length) {
      for (const p of problems) console.error(`✗ ${p}`)
      process.exit(1)
    }
    console.log(`✓ ${OUT}: ${plan.modules.length} modules, ${plan.modules.reduce((n, m) => n + m.lessons.length, 0)} lessons`)
    return
  }
  if (problems.length) {
    for (const p of problems) console.error(`✗ ${p}`)
    process.exit(1)
  }
  writeFileSync(outFile, text)
  console.log(`wrote ${OUT}: ${plan.modules.length} modules, ${plan.modules.reduce((n, m) => n + m.lessons.length, 0)} lessons`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
