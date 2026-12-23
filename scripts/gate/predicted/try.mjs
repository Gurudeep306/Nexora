// node try.mjs <file> [variants]: builds every family of a file and reports problems.
import { FAMILIES, build, hash } from './lib.mjs'
const [f, n = 12, show] = process.argv.slice(2)
await import(`./families/${f}.mjs`)
const { validateSolution } = await import('../validate-solutions.mjs')
const { verifyC } = await import('./verify-c.mjs')
const runs = []
let bad = 0
for (const x of FAMILIES) {
  const texts = new Set()
  const errs = new Map()
  for (let i = 0; i < Number(n); i++) {
    try {
      const q = build(x, hash(`${x.id}/${i}`))
      texts.add(q.text + q.options.map((o) => o.t).join())
      if (q.run) runs.push({ id: `${x.id}#${i}`, ...q.run })
      const rep = { errors: [], warnings: [] }
      validateSolution('q', q.sol, { ...q, id: 'q' }, rep)
      for (const e of rep.errors) errs.set(e.slice(0, 230), i)
      const all = JSON.stringify([q.text, q.options, q.sol])
      const m = all.match(/.{30}(undefined(?! behaviour)|NaN|\[object|Infinity).{20}/)
      if (m && !(/float|round/.test(x.id) && /NaN|Infinity/.test(m[1]))) errs.set(`junk: ${m[0]}`, i)
      if (show && x.id.includes(show) && i < 2) console.log(q.text, '\n', q.options.map((o) => `${o.l}) ${o.t}`).join('\n'), '\nKEY', q.answer, '\n', JSON.stringify(q.sol, null, 1).slice(0, 5000), '\n')
    } catch (e) { errs.set(`${e.message} ${e.stack?.split('\n')[1]?.trim()}`, i) }
  }
  if (errs.size) bad++
  if (errs.size || !show) console.log(errs.size ? '✗' : '✓', x.id, `${x.tp}/${x.m}`, `${texts.size}/${n} distinct`, ...[...errs].slice(0, 3).map(([e, i]) => `\n    #${i} ${e}`))
}
console.log(FAMILIES.length, 'families,', bad, 'with problems')

if (runs.length) { const b = verifyC(runs); console.log(runs.length, 'C programs,', b.length, 'wrong', b.slice(0, 8).join('\n')) }
