/* Copies the three best-guess papers into the site.
     node scripts/gate/predicted/best.mjs <folder with paper-1, paper-2, paper-3>
   Each was written and solved by hand; build.mjs never changes them. */
import fs from 'node:fs'
import path from 'node:path'
import { checkPaper } from './check-paper.mjs'

const root = path.resolve(import.meta.dirname, '../../..')
// Topic names the papers used for topics the site calls something else.
const TOPIC = { 'prob/bayes': 'basic', 'toc/turing': 'tm' }
const from = path.resolve(process.argv[2] ?? '.')
for (const n of [1, 2, 3]) {
  const id = `pred-2027-${n}`
  const P = JSON.parse(fs.readFileSync(path.join(from, `paper-${n}/paper.json`), 'utf8'))
  if (P.paper.id !== id) throw new Error(`paper-${n} has the id ${P.paper.id}`)
  P.paper = { ...P.paper, title: `Best prediction ${n}`, minutes: 180, kind: 'best', number: n }
  for (const q of P.questions) q.level ??= q.section === 'ga' ? (q.marks === 2 ? 3 : 1) : q.marks === 2 ? 4 : 2
  for (const q of P.questions) q.topic = TOPIC[`${q.subject}/${q.topic}`] ?? q.topic
  // Two values set apart by spaces run together on the page.
  for (const q of P.questions) q.text = q.text.replace(/` {3,}(?=[A-Z]:)/g, '`, ')
  const figs = path.join(from, `paper-${n}/figures/${id}`)
  if (fs.existsSync(figs)) fs.cpSync(figs, path.join(root, 'public/gate-fig', id), { recursive: true })
  const { errors } = checkPaper(P, path.join(root, 'public/gate-fig'))
  if (errors.length) throw new Error(errors.join('\n'))
  fs.writeFileSync(path.join(root, `src/gate/mocks/${id}.json`), JSON.stringify(P) + '\n')
}
