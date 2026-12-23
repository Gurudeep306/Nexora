/* Checks one predicted paper file before it goes on the site.
   node scripts/gate/predicted/check-paper.mjs <paper.json> [--sample 65]
   Structure, marks, keys against solutions, figures, and the site's own
   solution rules (schema, KaTeX, wording). */
import fs from 'node:fs'
import path from 'node:path'
import { validateSolution, checkMarkdown } from '../validate-solutions.mjs'

export function checkPaper(P, dir) {
  const rep = { errors: [], warnings: [] }
  const err = (id, m) => rep.errors.push(`${id}: ${m}`)
  const pid = P.paper?.id
  if (!/^pred-2027-[a-z0-9]+(-\d+)?$/.test(pid ?? '')) err('paper', `bad paper id ${pid}`)
  const seen = new Set()
  const texts = new Map()
  for (const q of P.questions) {
    if (q.id !== `${pid}-${q.section}-${q.number}`) err(q.id, 'id must be <paper>-<section>-<number>')
    if (seen.has(q.id)) err(q.id, 'repeated id')
    seen.add(q.id)
    if (typeof q.number !== 'string') err(q.id, 'number must be a string')
    const key = JSON.stringify([q.text, q.options, q.figures?.map((f) => f.alt)])
    if (texts.has(key)) err(q.id, `same question as ${texts.get(key)}`)
    texts.set(key, q.id)
    for (const f of ['paper', 'exam', 'year', 'section', 'marks', 'type', 'text', 'options', 'figures', 'subject', 'topic', 'tags', 'answer', 'basis']) if (q[f] === undefined) err(q.id, `missing ${f}`)
    if (![1, 2].includes(q.marks)) err(q.id, 'marks must be 1 or 2')
    const L = q.options.map((o) => o.l).join('')
    if (q.type === 'NAT') {
      const m = /^(-?\d+(?:\.\d+)?) to (-?\d+(?:\.\d+)?)$/.exec(q.answer)
      if (!m || Number(m[1]) > Number(m[2])) err(q.id, `NAT key must be "low to high", got ${q.answer}`)
      if (L) err(q.id, 'NAT has no options')
    } else {
      if (L !== 'ABCD') err(q.id, 'options must be A, B, C, D')
      if (new Set(q.options.map((o) => o.t)).size !== 4) err(q.id, 'repeated option text')
      if (!(q.type === 'MCQ' ? /^[A-D]$/ : /^[A-D](; [A-D])*$/).test(q.answer)) err(q.id, `bad key ${q.answer}`)
    }
    for (const [md, at] of [[q.text, 'text'], ...q.options.map((o) => [o.t, `option ${o.l}`])]) checkMarkdown(md, at, (a, m) => err(q.id, `${a}: ${m}`), (a, m) => rep.warnings.push(`${q.id} › ${a}: ${m}`))
    for (const f of q.figures) if (!f.alt || !fs.existsSync(path.join(dir, f.svg))) err(q.id, `figure ${f.svg} is missing or has no alt text`)
    const sol = P.solutions[q.id]
    if (!sol) { err(q.id, 'no solution'); continue }
    validateSolution(q.id, sol, q, rep)
  }
  for (const id of Object.keys(P.solutions)) if (!seen.has(id)) err(id, 'solution without a question')
  return rep
}

if (process.argv[1]?.endsWith('check-paper.mjs')) {
  const file = path.resolve(process.argv[2])
  const P = JSON.parse(fs.readFileSync(file, 'utf8'))
  const rep = checkPaper(P, path.join(path.dirname(file), 'figures'))
  const qs = P.questions
  const n = (f) => qs.filter(f).length
  console.log(`${qs.length} questions, ${qs.reduce((a, q) => a + q.marks, 0)} marks; MCQ ${n((q) => q.type === 'MCQ')}, MSQ ${n((q) => q.type === 'MSQ')}, NAT ${n((q) => q.type === 'NAT')}`)
  if (qs.length === 65) for (const [sec, a, b] of [['ga', 5, 5], ['cs', 25, 30]]) if (n((q) => q.section === sec && q.marks === 1) !== a || n((q) => q.section === sec && q.marks === 2) !== b) rep.errors.push(`section ${sec}: must have ${a} one-mark and ${b} two-mark questions`)
  for (const w of rep.warnings) console.log('warning', w)
  for (const e of rep.errors) console.log('ERROR', e)
  console.log(rep.errors.length ? `${rep.errors.length} errors` : 'All checks pass')
  process.exit(rep.errors.length ? 1 : 0)
}
