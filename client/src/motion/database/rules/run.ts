/*
  A schedule with values: what the database holds after every step, what each transaction carries with it, and what went wrong.
  The words of a step are those of schedule.ts; a write may say how it works out its value.

    script('r1(A); w1(A) = A - 1000; c1')
    run(moves, { A: 5000 })[1].store      // { A: 4000 }

  tests/database-schedule.test.js compares it with content/gate-notes/_checks/dbms/_lib_run.py.
*/
import { parse, permutations, transactions, type Step } from './schedule.ts'

export interface Move extends Step {
  /** How the value is worked out from what the transaction has read: "A - 1000". */
  expr?: string
}
export type Store = Record<string, number>
/** Steps between semicolons or on lines; "w1(A) = A - 1000" says what is written. */
export function script(text: string): Move[] {
  const parts = text.split(/[;\n]+/).map((s) => s.trim()).filter(Boolean).map((s) => s.split(/\s*=\s*/))
  const steps = parse(parts.map((p) => p[0]).join(' '))
  if (steps.length !== parts.length) throw new Error('Write one step between two semicolons.')
  return steps.map((s, i) => {
    if (parts[i].length > 1 && s.act !== 'w') throw new Error(`Only a write has a value, not ${parts[i][0]}.`)
    return { ...s, ...(parts[i][1] ? { expr: parts[i][1] } : {}) }
  })
}

/** + − * and brackets over numbers and names. No eval. */
export function value(expr: string, known: Store): number {
  const tokens = expr.match(/\d+(\.\d+)?|[A-Za-z]\w*|[-+*()]/g) ?? []
  let i = 0
  const atom = (): number => {
    const t = tokens[i++]
    if (t === '(') {
      const v = sum()
      if (tokens[i++] !== ')') throw new Error(`A bracket is open in “${expr}”.`)
      return v
    }
    if (t === '-') return -atom()
    if (t !== undefined && /^\d/.test(t)) return Number(t)
    if (t === undefined || known[t] === undefined) throw new Error(`“${expr}” uses ${t ?? 'nothing'}, which was not read before.`)
    return known[t]
  }
  const product = () => {
    let v = atom()
    while (tokens[i] === '*') { i++; v *= atom() }
    return v
  }
  const sum = (): number => {
    let v = product()
    while (tokens[i] === '+' || tokens[i] === '-') v = tokens[i++] === '+' ? v + product() : v - product()
    return v
  }
  const v = sum()
  if (i < tokens.length) throw new Error(`“${expr}” cannot be read.`)
  return Math.round(v * 1e6) / 1e6
}

/** What went wrong at a step, if anything. `by`: the place of the other transaction's step. */
export interface Trouble { kind: 'dirty read' | 'lost update' | 'unrepeatable read'; by: number }
export interface After {
  store: Store
  /** By transaction: the values it has read or written last. */
  known: Record<string, Store>
  /** What this step read or wrote. */
  value?: number
  trouble?: Trouble
}
/**
 * The state after every step. A transaction whose end is not shown counts as committed after its last step. An abort puts back what stood there before each write of the transaction.
 */
export function run(moves: Move[], start: Store): After[] {
  const store = { ...start }
  const known: Record<string, Store> = Object.fromEntries(transactions(moves).map((t) => [t, {}]))
  const before = new Map<number, number>()
  const ended = new Set<string>()
  return moves.map((m, i) => {
    let val: number | undefined
    let trouble: Trouble | undefined
    const x = m.item!
    const lastBy = (test: (o: Move, k: number) => boolean) => moves.findLastIndex((o, k) => k < i && o.item === x && test(o, k))
    if (m.act === 'r') {
      val = store[x]
      const w = lastBy((o) => o.act === 'w' && !moves.slice(0, i).some((e) => e.act === 'a' && e.t === o.t))
      const mine = lastBy((o) => o.t === m.t)
      if (w >= 0 && moves[w].t !== m.t && !ended.has(moves[w].t)) trouble = { kind: 'dirty read', by: w }
      else if (mine >= 0 && moves[mine].act === 'r' && known[m.t][x] !== val && w > mine) trouble = { kind: 'unrepeatable read', by: w }
      known[m.t][x] = val
    } else if (m.act === 'w') {
      val = m.expr ? value(m.expr, known[m.t]) : value(x, known[m.t])
      const read = lastBy((o) => o.t === m.t)
      const other = lastBy((o) => o.t !== m.t && o.act === 'w')
      if (read >= 0 && other > read) trouble = { kind: 'lost update', by: other }
      before.set(i, store[x])
      store[x] = known[m.t][x] = val
    } else {
      if (m.act === 'a') for (let k = i - 1; k >= 0; k--) if (moves[k].t === m.t && moves[k].act === 'w') store[moves[k].item!] = before.get(k)!
      ended.add(m.t)
    }
    if (!moves.slice(i + 1).some((o) => o.t === m.t)) ended.add(m.t)
    return { store: { ...store }, known: structuredClone(known), value: val, trouble }
  })
}
/** The end of every serial run, by order. Transactions that abort leave nothing. */
export function serialEnds(moves: Move[], start: Store): { order: string[]; store: Store }[] {
  const gone = new Set(moves.filter((m) => m.act === 'a').map((m) => m.t))
  const live = moves.filter((m) => !gone.has(m.t))
  return permutations(transactions(live)).map((order) => ({ order, store: run(order.flatMap((t) => live.filter((m) => m.t === t)), start).at(-1)?.store ?? start }))
}
