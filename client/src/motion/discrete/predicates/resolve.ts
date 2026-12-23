/*
  Nexora Motion, discrete, chapter 2: resolution for clauses with variables.
  Variables u to z may take any value; other small letters are constants. The
  search takes the shortest clauses first and shows only the steps that the
  empty clause needs. `resolve` is the figure.
*/
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { readFormula } from './formula.ts'

export interface Literal {
  no: boolean
  p: string
  args: string[]
}
export type Clause = Literal[]
type Sub = Record<string, string>
const isVar = (t: string) => /^[u-z]/.test(t)

export function readClause(source: string): Clause {
  return source.split(/∨|\|\||\bor\b/).map((part) => {
    const f = readFormula(part)
    const a = f.k === '¬' ? f.a : f
    if (a.k !== 'pred' || a.args.some((t) => t.t !== 'name')) throw new Error(`“${part.trim()}” is not P(x) or ¬P(x). Write a clause as ¬Q(x) ∨ P(x).`)
    return { no: f.k === '¬', p: a.name, args: a.args.map((t) => (t.t === 'name' ? t.v : '')) }
  })
}
export const litText = (l: Literal) => `${l.no ? '¬' : ''}${l.p}${l.args.length ? `(${l.args.join(',')})` : ''}`
export const clauseText = (c: Clause) => (c.length ? c.map(litText).join(' ∨ ') : '□')

const at = (t: string, s: Sub): string => (s[t] ? at(s[t], s) : t)
const give = (l: Literal, s: Sub): Literal => ({ ...l, args: l.args.map((t) => at(t, s)) })
/** Makes two atoms equal, or says it cannot be done. */
export function unify(a: Literal, b: Literal): Sub | null {
  if (a.p !== b.p || a.args.length !== b.args.length) return null
  const s: Sub = {}
  for (let i = 0; i < a.args.length; i++) {
    const [x, y] = [at(a.args[i], s), at(b.args[i], s)]
    if (x === y) continue
    if (isVar(x)) s[x] = y
    else if (isVar(y)) s[y] = x
    else return null
  }
  return s
}
interface Made {
  c: Clause
  from?: [number, number]
  /** The values given to the variables of the two clauses; side 0 or 1 of `from`. */
  set: { v: string; to: string; side: 0 | 1 }[]
  on?: Literal
}
/** New variable names, so that two clauses never share one by accident. */
const apart = (c: Clause, mark: string): Clause => c.map((l) => ({ ...l, args: l.args.map((t) => (isVar(t) ? t + mark : t)) }))
/** The variables of a clause named x, y, z, … again, in the order they appear. */
function tidy(c: Clause): Clause {
  const names: Sub = {}
  const free = ['x', 'y', 'z', 'u', 'v', 'w']
  const out: Clause = []
  for (const l of c) {
    const k = { ...l, args: l.args.map((t) => (isVar(t) ? (names[t] ??= free[Object.keys(names).length] ?? t) : t)) }
    if (!out.some((o) => litText(o) === litText(k))) out.push(k)
  }
  return out
}
/** The clauses a derivation of □ uses, in order; null when none was found. */
export function refute(given: Clause[], most = 400): Made[] | null {
  const all: Made[] = given.map((c) => ({ c, set: [] }))
  const seen = new Set(all.map((m) => clauseText(tidy(m.c))))
  const queue: number[] = all.map((_, i) => i)
  const done: number[] = []
  while (queue.length && all.length < most) {
    queue.sort((a, b) => all[a].c.length - all[b].c.length || a - b)
    const i = queue.shift()!
    done.push(i)
    for (const j of done) {
      const [a, b] = [apart(all[i].c, '1'), apart(all[j].c, '2')]
      for (const la of a)
        for (const lb of b) {
          if (la.no === lb.no) continue
          const s = unify(la, lb)
          if (!s) continue
          const c = tidy([...a.filter((l) => l !== la), ...b.filter((l) => l !== lb)].map((l) => give(l, s)))
          if (c.some((l) => c.some((k) => k.no !== l.no && litText({ ...k, no: false }) === litText({ ...l, no: false })))) continue
          const key = clauseText(c)
          if (seen.has(key)) continue
          seen.add(key)
          const set = Object.keys(s).filter((v) => !isVar(at(v, s))).map((v) => ({ v: v.slice(0, -1), to: at(v, s), side: (v.endsWith('1') ? 1 : 0) as 0 | 1 }))
          all.push({ c, from: [j, i], set, on: give({ ...la, no: false }, s) })
          if (!c.length) return cut(all)
          queue.push(all.length - 1)
        }
    }
  }
  return null
}
/** Keeps what □ needs, given clauses first. */
function cut(all: Made[]): Made[] {
  const need = new Set<number>()
  const visit = (i: number) => {
    if (need.has(i)) return
    need.add(i)
    all[i].from?.forEach(visit)
  }
  visit(all.length - 1)
  const keep = all.map((_, i) => i).filter((i) => !all[i].from || need.has(i))
  return keep.map((i) => ({ ...all[i], from: all[i].from?.map((j) => keep.indexOf(j)) as [number, number] | undefined }))
}

/** “x = a and y = b”; a letter with two values also names its clause. */
function put(p: Made): string {
  const twice = (v: string) => new Set(p.set.filter((e) => e.v === v).map((e) => e.to)).size > 1
  return [...new Set(p.set.map((e) => `${e.v} = ${e.to}${twice(e.v) ? ` in clause ${p.from![e.side] + 1}` : ''}`))].join(' and ')
}

const resolve = view<{ tries: { name: string; lines: string[] }[] }>({
  controls: (d) => [{ kind: 'lines', key: 'c', label: 'Your own clauses, one on each line', tries: d.tries, max: 220 }],
  make(_, { c }) {
    const given = c.split('\n').filter((l) => l.trim()).map(readClause)
    if (given.length < 2 || given.length > 6) throw new Error('Write 2 to 6 clauses, one on each line.')
    const proof = refute(given)
    const m = motion({ id: 'predicates-resolve', eyebrow: 'Resolution', title: 'Down to the empty clause' })
    const L = m.listing('c', given.map((x, i) => `${i + 1}  ${clauseText(x)}`))
    m.step(`${given.length} clauses, all true at once?`, 'u to z are variables, with ∀ understood. Other small letters are constants: fixed elements.')
    if (!proof) {
      m.step('No empty clause was found', 'The search ran out of new clauses, so these clauses do not contradict each other.')
      return m.done()
    }
    const id = given.map((_, i) => L.at(i))
    proof.slice(given.length).forEach((p, k) => {
      const n = given.length + k
      const [i, j] = [...p.from!].sort((a, b) => a - b)
      m.calm()
      for (const x of id) L.beside(x, null)
      m.mark([id[i], id[j]], 'focus')
      id.push(L.add(`${n + 1}  ${clauseText(p.c)}`))
      m.mark(id[n], 'active')
      L.beside(id[n], `${i + 1}, ${j + 1}`)
      m.step(p.c.length ? `${i + 1} and ${j + 1} give ${clauseText(p.c)}`.slice(0, 60) : `${i + 1} and ${j + 1} clash: the empty clause`, `${p.set.length ? `Put ${put(p)}. ` : ''}${litText(p.on!)} stands in one clause and ¬${litText(p.on!)} in the other, so they cancel.${p.c.length ? ' What is left is a new clause.' : ' Nothing is left: the clauses cannot all be true.'}`)
    })
    return m.done()
  },
})
export const resolveViews: Views = { resolve }
