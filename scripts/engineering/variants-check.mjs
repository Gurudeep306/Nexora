#!/usr/bin/env node
/*
  Seeded variants, checked deeply (phase P33; docs/engineering/VALUE.md V2,
  LESSON-SPEC.md §6 rule 16). The same checks as `npm run engineering:check`
  (every lesson with variants and every daily incident), with as many seeds as
  you ask for: the checker draws 100, the tests 1,000.

    node scripts/engineering/variants-check.mjs              1,000 seeds
    node scripts/engineering/variants-check.mjs --seeds 5000
    node scripts/engineering/variants-check.mjs --content tests/fixtures/engineering/content
*/
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { checkDailies, checkVariants, lessonDirs } from './check.mjs'

const arg = (k) => {
  const i = process.argv.indexOf(k)
  return i > 0 ? process.argv[i + 1] : undefined
}
const seeds = Number(arg('--seeds') ?? 1000)
if (!Number.isInteger(seeds) || seeds < 1) {
  console.error('--seeds takes a whole number from 1')
  process.exit(2)
}
const contentDir = arg('--content') ? join(process.cwd(), arg('--content')) : join(import.meta.dirname, '../../content/engineering')
if (!existsSync(contentDir)) {
  console.error(`no content folder at ${contentDir}`)
  process.exit(2)
}
const problems = []
for (const d of lessonDirs(contentDir)) problems.push(...(await checkVariants(d, { seeds })))
problems.push(...(await checkDailies(contentDir, { seeds })))
for (const p of problems) console.error(`${p.file}  [rule ${p.rule}] ${p.message}`)
if (problems.length) {
  console.error(`\n${problems.length} problem(s).`)
  process.exit(1)
}
console.log(`Variants OK: ${seeds} seeds for every lesson with variants and every daily incident.`)
