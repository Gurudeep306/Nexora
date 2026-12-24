#!/usr/bin/env node
/*
  The part of the teaching flow (docs/teaching/FLOW.md) a program can measure,
  for the notes subjects. A chapter opts in with "flow": true in its _meta.json
  once its lessons are done; tests/teaching-flow.test.js then holds it there.

    node scripts/gate-notes/flow-check.mjs               # every chapter that opted in
    node scripts/gate-notes/flow-check.mjs cd            # every chapter of a subject, opted in or not
    node scripts/gate-notes/flow-check.mjs cd 02         # one chapter
*/
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')

export const LIMITS = {
  /** Words in why, terms and world together, and in one row of them. */
  opening: 380, row: 60,
  /** Rows of each. */
  why: [4, 5], terms: [2, 8], world: [2, 5],
  /** Words in one paragraph or list item outside proofs. */
  paragraph: 60,
}

const wordsIn = (s) => (s.replace(/\$\$?[^$]*\$\$?/g, ' x ').match(/[A-Za-z][A-Za-z’'-]*/g) ?? []).length
const block = (name) => new RegExp(`^(:{3,})${name}\\{.*\\}\\n([^]*?)^\\1\\s*$`, 'm')
/** What may only come after the reader knows why: definitions, rules, formulas and questions. */
const FORMAL = /^:{3,}(definition|theorem|derivation|trick|example|pyq|practice)\{|^\*\*(Rule|Spot it):\*\*|^\$\$/m

/** What a lesson lacks of the flow ([] when nothing). */
export function flowProblems(source) {
  const out = []
  const body = source.split(/^---$/m).slice(2).join('---')
  const found = {}
  let opening = 0
  for (const name of ['why', 'terms', 'world']) {
    const m = block(name).exec(body)
    if (!m) {
      out.push(`no :::${name} block`)
      continue
    }
    found[name] = m.index
    opening += wordsIn(m[2])
    const rows = m[2].split(/^- /m).slice(1)
    const [lo, hi] = LIMITS[name]
    if (rows.length < lo || rows.length > hi) out.push(`:::${name} has ${rows.length} rows (${lo} to ${hi})`)
    for (const r of rows) {
      if (!/^\*\*[^*]+\*\*/.test(r)) out.push(`:::${name}: every row starts with a bold label (“${r.slice(0, 30).trim()}…”)`)
      if (wordsIn(r) > LIMITS.row) out.push(`:::${name}: a row of ${wordsIn(r)} words; the limit is ${LIMITS.row}`)
    }
  }
  if (opening > LIMITS.opening) out.push(`the opening blocks have ${opening} words; the limit is ${LIMITS.opening}`)
  const formal = FORMAL.exec(body)?.index ?? Infinity
  if (found.why > formal) out.push(':::why comes before the first definition, rule, formula or question')
  if (found.terms > formal) out.push(':::terms comes before the first definition, rule, formula or question')
  // Every category that says how to spot a question first gives its picture.
  for (const s of body.split(/^## /m).slice(1)) {
    const spot = s.indexOf('**Spot it:**')
    if (spot < 0) continue
    const pic = s.indexOf('**Picture it:**')
    if (pic < 0 || pic > spot) out.push(`“${s.split('\n')[0]}”: **Picture it:** comes before **Spot it:**`)
  }
  if (!/^:{3,}(viz|machine|strings|pattern|regex|lab)\{/m.test(body)) out.push('no figure')
  if (!/^:{3,}example\{/m.test(body)) out.push('no worked example')
  const plain = body.replace(/^(:{3,})(proof|why|terms|world)\{.*\}\n[^]*?^\1\s*$/gm, '').replace(/^(`{3,})[^]*?^\1\s*$/gm, '').replace(/^\$\$[^]*?\$\$\s*$/gm, '').replace(/^:{3,}.*$/gm, '\n').replace(/\]\([^)\s]*\)/g, ']')
  for (const p of plain.split(/\n\s*\n|\n(?=\s*(?:[-*]|\d+\.) )/))
    if (!/^\s*\|/.test(p) && wordsIn(p) > LIMITS.paragraph) out.push(`a paragraph of ${wordsIn(p)} words (“${p.trim().slice(0, 40)}…”); the limit is ${LIMITS.paragraph}`)
  return out
}

/** The lessons to check: a subject's (or one chapter's), or every chapter with "flow": true. */
export function checkFlow(subject = '', only = '', root = ROOT) {
  const base = path.join(root, 'content/gate-notes')
  const out = []
  for (const s of fs.readdirSync(base).filter((d) => (subject ? d === subject : fs.existsSync(path.join(base, d, '_meta.json'))))) {
    for (const ch of fs.readdirSync(path.join(base, s)).filter((d) => /^\d\d-/.test(d) && d.startsWith(only)).sort()) {
      const dir = path.join(base, s, ch)
      const meta = path.join(dir, '_meta.json')
      const flow = fs.existsSync(meta) && JSON.parse(fs.readFileSync(meta, 'utf8')).flow === true
      if (!subject && !flow) continue
      for (const f of fs.readdirSync(dir).filter((x) => /^\d\d-.*\.md$/.test(x)).sort()) out.push({ lesson: `${s}/${ch}/${f}`, problems: flowProblems(fs.readFileSync(path.join(dir, f), 'utf8')) })
    }
  }
  return out
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = checkFlow(...process.argv.slice(2))
  for (const r of rows) {
    console.log(`${r.problems.length ? '✗' : '✓'} ${r.lesson}`)
    for (const p of r.problems) console.log(`    ${p}`)
  }
  process.exit(rows.some((r) => r.problems.length) ? 1 : 0)
}
