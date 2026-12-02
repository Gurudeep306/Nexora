#!/usr/bin/env node
/*
  Finds GATE questions that would not display cleanly: raw LaTeX shown as
  text, a stray $, or maths KaTeX cannot render. It follows the same rules as
  the question renderer (client/src/learn/md.tsx): $…$ on one line is inline
  maths, a line starting with $$ opens display maths, `code` and ``` fences
  are left alone, \_ \$ and other backslash escapes show the character. The
  inline rules are imported from the renderer (client/src/learn/mdInline.ts).

    node scripts/gate/audit-render.mjs              # summary + every problem
    node scripts/gate/audit-render.mjs cse-2012     # only these papers
    node scripts/gate/audit-render.mjs --solutions  # also the worked solutions
    node scripts/gate/audit-render.mjs --json       # machine-readable list

  Exit code 1 when anything is found. tests/gate-render.test.js keeps the
  whole bank, solutions included, at zero.
*/
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const require = createRequire(path.join(ROOT, 'client', 'package.json'))
const katex = require('katex')
// The renderer's own inline rules (Node runs the .ts file directly).
const { displayBlock, inlineTokens } = await import(new URL('../../client/src/learn/mdInline.ts', import.meta.url).href)

/** The Markdown fields of a worked solution (src/gate/solutions/<paper>.json), as [label, text]. */
function solutionFields(sol) {
  const out = []
  const add = (label, v) => typeof v === 'string' && out.push([label, v])
  add('solution approach', sol.approach)
  add('solution given', sol.given)
  add('solution shortcut', sol.shortcut)
  add('solution verification', sol.verification)
  add('solution answer', sol.answer?.value)
  add('solution key note', sol.answer?.keyNote)
  ;(sol.concepts || []).forEach((v, i) => add(`solution concept ${i + 1}`, v))
  ;(sol.pitfalls || []).forEach((v, i) => add(`solution pitfall ${i + 1}`, v))
  ;(sol.steps || []).forEach((st, i) => {
    add(`solution step ${i + 1} title`, st.title)
    add(`solution step ${i + 1}`, st.body)
  })
  ;(sol.optionAnalysis || []).forEach((o) => add(`solution option ${o.option}`, o.reason))
  return out
}
/** Every worked solution, by question id. */
function loadSolutions() {
  const dir = path.join(ROOT, 'src', 'gate', 'solutions')
  const out = new Map()
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    for (const [id, sol] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).solutions || {})) out.set(id, sol)
  }
  return out
}

/**
 * Every display problem in the bank: [{ id, paper, field, problem }].
 * `papers` limits it to some papers; `solutions` also checks the worked solutions.
 */
export function auditBank({ papers = [], solutions = false } = {}) {
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'gate', 'questions.json'), 'utf8'))
  const only = new Set(papers)
  const sols = solutions ? loadSolutions() : new Map()
  const found = []
  for (const q of bank.questions) {
    if (only.size && !only.has(q.paper)) continue
    const fields = [['text', q.text], ...(q.options || []).map((o) => [`option ${o.l}`, o.t]), ['answer', q.answer]]
    if (sols.has(q.id)) fields.push(...solutionFields(sols.get(q.id)))
    for (const [field, value] of fields) for (const p of auditText(value)) found.push({ id: q.id, paper: q.paper, field, problem: p })
  }
  return found
}

/** Problems in one piece of question text (empty when it renders cleanly). */
export function auditText(src) {
  const problems = []
  if (typeof src !== 'string' || !src) return problems
  const lines = src.split('\n').map((l) => l.replace(/^\s+/, ''))
  const rest = [] // text left once maths and code are taken out
  const tex = []
  const para = []
  const flush = () => {
    if (para.length) rest.push(plainOf(para.splice(0).join(' '), tex))
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^\s*```/.test(line)) {
      flush()
      i++
      while (i < lines.length && !/^\s*```/.test(lines[i])) i++
      continue
    }
    if (/^\s*\$\$/.test(line)) {
      flush()
      const block = displayBlock(lines, i)
      if (!block) {
        problems.push('display maths $$ is never closed')
        break
      }
      tex.push({ s: block.tex, display: true })
      if (block.rest) {
        lines[block.end] = block.rest
        i = block.end - 1
      } else i = block.end
      continue
    }
    // A paragraph's lines are joined before inline parsing (md.tsx); tables,
    // headings, lists and quotes are read line by line.
    if (!line.trim() || /^(#{2,4}\s|\||>|[-*]\s|\d+\.\s|---)/.test(line)) {
      flush()
      if (line.trim()) rest.push(plainOf(line, tex))
    } else para.push(line.trim())
  }
  flush()
  for (const t of tex) {
    try {
      katex.renderToString(t.s, { displayMode: t.display, throwOnError: true, strict: false })
      // \\alpha is a line break and then the word "alpha": a doubled escape.
      const dbl = !/\\begin\{/.test(t.s) && /\\\\[a-zA-Z]/.exec(t.s)
      if (dbl) problems.push(`doubled backslash in maths (shows a line break and the letters) near ${JSON.stringify(around(t.s, dbl.index))}`)
    } catch (e) {
      problems.push(`KaTeX cannot render ${JSON.stringify(t.s.slice(0, 60))}: ${String(e.message).replace(/^KaTeX parse error: /, '').slice(0, 90)}`)
    }
  }
  const plain = rest.join('\n')
  if (/\$/.test(plain)) problems.push(`stray $ shown as text near ${JSON.stringify(around(plain, plain.indexOf('$')))}`)
  const cmd = /\\(frac|sqrt|sum|prod|int|log|lim|le|ge|leq|geq|neq|times|cdot|ldots|cdots|dots|infty|alpha|beta|gamma|delta|theta|lambda|mu|pi|sigma|omega|Omega|Theta|in|notin|subset|subseteq|cup|cap|emptyset|forall|exists|neg|land|lor|oplus|rightarrow|leftarrow|Rightarrow|to|mid|lfloor|rfloor|lceil|rceil|overline|bar|hat|text|mathrm|mathbf|mathit|operatorname|left|right|begin|end|binom|pmod|bmod|mod|equiv|approx|sim|pm|max|min|lg|ln|sin|cos|vee|wedge|langle|rangle|\{|\})(?![a-zA-Z])/
  const m = cmd.exec(plain)
  if (m) problems.push(`raw LaTeX \\${m[1]} shown as text near ${JSON.stringify(around(plain, m.index))}`)
  else if (/\\[a-zA-Z]{2,}/.test(plain)) problems.push(`raw LaTeX shown as text near ${JSON.stringify(around(plain, plain.search(/\\[a-zA-Z]{2,}/)))}`)
  else if (/[_^]\{/.test(plain)) problems.push(`raw sub/superscript shown as text near ${JSON.stringify(around(plain, plain.search(/[_^]\{/)))}`)
  return problems
}

/** The text a line shows as-is (its maths collected into `tex`). */
function plainOf(line, tex) {
  return inlineTokens(line)
    .map((t) => {
      if (t.k === 'text') return t.s
      if (t.k === 'math') tex.push({ s: t.tex, display: !!t.display })
      if (t.k === 'bold' || t.k === 'italic' || t.k === 'underline') return plainOf(t.inner, tex)
      return ' '
    })
    .join('')
}

function around(s, i) {
  return s.slice(Math.max(0, i - 25), i + 35).replace(/\s+/g, ' ').trim()
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const args = process.argv.slice(2)
  const found = auditBank({ papers: args.filter((a) => !a.startsWith('--')), solutions: args.includes('--solutions') })
  if (args.includes('--json')) console.log(JSON.stringify(found, null, 2))
  else {
    for (const f of found) console.log(`${f.id}  [${f.field}]  ${f.problem}`)
    const qs = new Set(found.map((f) => f.id))
    console.log(`\n${found.length} problem(s) in ${qs.size} question(s), ${new Set(found.map((f) => f.paper)).size} paper(s).`)
  }
  process.exitCode = found.length ? 1 : 0
}
