/* Chapter 7: laws tried on numbers, and everything read from an operation table. */
import type { View } from '../../compiler/view.ts'
import { view } from '../../compiler/view.ts'
import { clip, columnCopies, escape, identity, inverse, list, make, num, of, order, pairsOf, powers, prettyFormula, readFormula, readTable, regroup, rowCopies, swapped, type Formula, type Table } from './algebra.ts'
import { cayley, controlsOf, paintAll, say, start, structureOf, type Source } from './draw.ts'

/* ------------------------------------------------------------- a law on numbers */

interface Laws {
  /** `x + 2y`; for `spread` two formulas, `xy over x + 2y`. */
  tries: string[]
  /** Which law it opens on. */
  law?: 'swap' | 'group' | 'spread'
  /** The numbers tried, −3 to 3 when left out. */
  set?: number[]
  /** Why a law holds for all numbers, by `law:formula`. */
  proofs?: Record<string, string>
}
/** Tries in the order a person would: small and different first. */
const LIKE = [1, 2, 3, 0, 4, -1, -2, -3]
export function tuples(set: number[], n: number): number[][] {
  const v = [...set].sort((a, b) => (LIKE.indexOf(a) + 1 || 99) - (LIKE.indexOf(b) + 1 || 99))
  const all = Array.from({ length: n }).reduce<number[][]>((r) => r.flatMap((x) => v.map((y) => [...x, y])), [[]])
  const rank = (t: number[]) => Math.max(...t.map((x) => v.indexOf(x))) * 10 + (n - new Set(t).size)
  return all.map((t) => [rank(t), t] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1])
}
/** Both sides of a law for one choice of numbers, and the working in words. */
export function sides(law: string, f: Formula, g: Formula | null, t: number[]): { l: number; r: number; work: string } {
  const [a, b, c] = t
  const w = (x: number) => (x < 0 ? `(${num(x)})` : num(x))
  if (law === 'swap') return { l: f(a, b), r: f(b, a), work: `${w(a)} ∘ ${w(b)} = ${num(f(a, b))}, and ${w(b)} ∘ ${w(a)} = ${num(f(b, a))}.` }
  if (law === 'group') {
    const [p, q] = [f(a, b), f(b, c)]
    return { l: f(p, c), r: f(a, q), work: `Left: ${w(a)} ∘ ${w(b)} = ${num(p)}, then ${w(p)} ∘ ${w(c)} = ${num(f(p, c))}. Right: ${w(b)} ∘ ${w(c)} = ${num(q)}, then ${w(a)} ∘ ${w(q)} = ${num(f(a, q))}.` }
  }
  const [inner, p, q] = [g!(b, c), f(a, b), f(a, c)]
  return { l: f(a, inner), r: g!(p, q), work: `Left: ${w(b)} □ ${w(c)} = ${num(inner)}, then ${w(a)} ∘ ${w(inner)} = ${num(f(a, inner))}. Right: ${num(p)} and ${num(q)}, joined by □: ${num(g!(p, q))}.` }
}
const near = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
const LAW = {
  swap: { name: 'Swap', heads: ['a, b', 'a ∘ b', 'b ∘ a'], ask: 'Does the order of the two numbers matter?', yes: 'commutative', n: 2 },
  group: { name: 'Regroup', heads: ['a, b, c', '(a∘b)∘c', 'a∘(b∘c)'], ask: 'Three numbers, two ways to bracket', yes: 'associative', n: 3 },
  spread: { name: 'Spread', heads: ['a, b, c', 'a∘(b□c)', '(a∘b)□(a∘c)'], ask: 'a with the whole, or with each part?', yes: '∘ distributes over □', n: 3 },
} as const

const laws: View<Laws> = {
  controls: (d) => [
    { kind: 'text', key: 'f', label: d.law === 'spread' ? 'Your own, such as xy over x + 2y' : 'Your own rule, such as x + y + xy', tries: d.tries, max: 40 },
    ...(d.law === 'spread' ? [] : [{ kind: 'choice' as const, key: 'law', label: 'Which law', options: [['group', 'Regroup'], ['swap', 'Swap']] as [string, string][], value: d.law ?? 'group' }]),
  ],
  make(d, i) {
    const law = (d.law === 'spread' ? 'spread' : i.law) as keyof typeof LAW
    const L = LAW[law]
    const [one, two] = i.f.split(/\s+over\s+/)
    if (law === 'spread' && !two) throw new Error('Write two rules with “over” between them, such as xy over x + 2y.')
    if (law !== 'spread' && two) throw new Error('One rule is enough here.')
    const [f, g] = [readFormula(one), two ? readFormula(two) : null]
    const set = d.set ?? [-3, -2, -1, 0, 1, 2, 3]
    const all = tuples(set, L.n).map((t) => ({ t, ...sides(law, f, g, t) }))
    if (all.some((x) => !Number.isFinite(x.l) || !Number.isFinite(x.r))) throw new Error('This rule gives no number for some of the values tried. Use + − × and powers.')
    const bad = all.findIndex((x) => !near(x.l, x.r))
    const m = start('laws', `x ∘ y = ${prettyFormula(one)}`)
    const t = m.table('t', [...L.heads], [], { title: two ? `x □ y = ${prettyFormula(two)}` : undefined })
    t.s.tight = true
    m.step(L.ask, `The rule is x ∘ y = ${prettyFormula(one)}${two ? `, and x □ y = ${prettyFormula(two)}` : ''}. For example 3 ∘ 1 = ${num(f(3, 1))}. Work out both columns and compare.`)
    const shown = bad < 0 ? all.filter((x) => new Set(x.t).size === L.n).slice(0, 3) : [...all.slice(0, bad).filter((x) => new Set(x.t).size > 1).slice(0, 2), all[bad]]
    for (const x of shown) {
      m.calm()
      const r = t.add([x.t.map(num).join(', '), num(x.l), num(x.r)])
      const same = near(x.l, x.r)
      t.mark(r, same ? 'active' : 'error', 1).mark(r, same ? 'active' : 'error', 2)
      m.step(same ? `${x.t.map(num).join(', ')}: both give ${num(x.l)}` : `${num(x.l)} is not ${num(x.r)}`, clip(x.work))
    }
    if (bad >= 0) m.step(`Not ${L.yes === LAW.spread.yes ? 'distributive' : L.yes}`, 'One case with two different results is enough. The law must hold for every choice.')
    else {
      m.calm()
      for (const r of t.ids()) t.mark(r, 'done', 1).mark(r, 'done', 2)
      m.step(L.yes === LAW.spread.yes ? 'Yes: it distributes' : `${L.yes[0].toUpperCase()}${L.yes.slice(1)}`, d.proofs?.[`${law}:${i.f}`] ?? `All ${all.length} choices from ${num(Math.min(...set))} to ${num(Math.max(...set))} agree. That is a strong hint. To be sure, open both sides with letters.`)
    }
    return m.done()
  },
}

/* ------------------------------------------------------------- the identity */


const identityView: View<Source> = {
  controls: controlsOf,
  make(d, i) {
    const t = structureOf(d, i, 6)
    const m = start('identity', 'Who copies the headings?')
    const g = cayley(m, t)
    m.step('An identity changes nothing', 'Its row must read like the headings on top, and its column like the headings at the side. Try each element.')
    let found = ''
    for (const [k, e] of t.names.entries()) {
      paintAll(g)
      const [r, c] = [rowCopies(t, e), columnCopies(t, e)]
      const at = (x: string) => t.names.indexOf(x)
      t.names.forEach((_, j) => g.mark(k, j, r === null ? 'focus' : 'active'))
      if (r !== null) {
        g.mark(k, at(r), 'error')
        m.step(`${e} is not it`, `Its row breaks: ${say(t, e, r)} = ${of(t, e, r)}, not ${r}.`)
        continue
      }
      m.step(`The row of ${e} is right`, `${e} in front changes nothing. Now its column: ${e} behind.`)
      paintAll(g)
      t.names.forEach((_, j) => g.mark(j, k, c === null ? 'focus' : 'active'))
      if (c !== null) {
        g.mark(at(c), k, 'error')
        m.step(`${e} works on one side only`, `${say(t, c, e)} = ${of(t, c, e)}, not ${c}. An identity must work on both sides.`)
        continue
      }
      found = e
      m.step(`${e} is the identity`, `Row and column of ${e} both copy the headings. There can be no second one: two identities e and f would give e = e ∘ f = f.`)
      break
    }
    if (!found) {
      paintAll(g)
      m.step('No identity', 'Every element failed, so this is not a monoid, and not a group.')
    }
    return m.done()
  },
}

/** max or min on more and more integers: the candidate moves each time. */
const windowView: View<{ op?: string }> = {
  controls: () => [
    { kind: 'choice', key: 'op', label: 'The rule', options: [['max', 'max'], ['min', 'min']] },
    { kind: 'choice', key: 'set', label: 'The set', options: [['Z', 'all integers'], ['N', 'from 0 up']] },
  ],
  make(_, { op, set }) {
    const max = op === 'max'
    const m = start('window', `${op} on ${set === 'Z' ? 'all integers' : '0, 1, 2, …'}`)
    const a = m.array('w', [0, 1, 2, 3].map(num), { title: 'A part of the set', index: false })
    a.s.dense = true
    let e = max ? 0 : 3
    const vals = [0, 1, 2, 3]
    const light = () => {
      m.calm(false)
      a.mark(vals.indexOf(e), 'active')
    }
    light()
    m.step(`On 0 to 3, ${num(e)} is the identity`, `${op}(${num(e)}, x) = x for each of them, because ${num(e)} is the ${max ? 'smallest' : 'largest'}.`)
    if (max && set === 'N') {
      m.calm(false)
      a.mark(0, 'active')
      m.step('Nothing is smaller than 0', 'However far the set goes up, 0 stays the smallest. So 0 is the identity of max on 0, 1, 2, …')
      return m.done()
    }
    for (let k = 0; k < 3; k++) {
      const x = max ? e - 1 : e + 1
      vals[max ? 'unshift' : 'push'](x)
      a.s.order![max ? 'unshift' : 'push'](a.make(num(x)))
      m.calm(false)
      a.mark(vals.indexOf(x), 'error').mark(vals.indexOf(e), 'active')
      m.step(`${num(x)} comes in, and ${num(e)} fails`, `${op}(${num(e)}, ${num(x)}) = ${num(e)}, not ${num(x)}. The new number would have to be the identity.`)
      e = x
    }
    light()
    m.step('It never ends', `There is always a ${max ? 'smaller' : 'larger'} integer. No single element works for all, so there is no identity.`)
    return m.done()
  },
}

/* ------------------------------------------------------------- the four gates */

const GATES = ['closed', 'associative', 'identity', 'inverses'] as const
const gates: View<Source> = {
  controls: controlsOf,
  make(d, i) {
    const t = structureOf(d, i, 7)
    const m = start('gates', 'Four gates to a group')
    const g = cayley(m, t, { title: d.tables ? undefined : t.title })
    const v = m.table('v', ['Gate', ''], GATES.map((x) => [x, '']))
    v.s.tight = true
    const row = (k: number) => v.ids()[k]
    const at = (x: string) => t.names.indexOf(x)
    const stop = (k: number, title: string, why: string) => {
      v.set(row(k), 1, 'no').mark(row(k), 'error')
      m.step(title, clip(why))
      const name = ['', 'only an algebraic structure', 'a semigroup', 'a monoid'][k]
      m.step(k ? `Not a group: ${name}` : 'Not a group', k ? `It passed ${k} gate${k > 1 ? 's' : ''}. Later gates are not asked any more.` : 'The first gate decides: results must stay in the set before anything else is asked.')
      return m.done()
    }
    const pass = (k: number, title: string, why: string) => {
      v.set(row(k), 1, 'yes').mark(row(k), 'done')
      m.step(title, clip(why))
      v.mark(row(k), null)
      paintAll(g)
    }
    m.step('The whole operation in one table', `The cell in row a and column b holds ${say(t, 'a', 'b')}. Now it must pass four gates, one after the other.`)
    const out = escape(t)
    if (out) {
      g.mark(at(out[0]), at(out[1]), 'error')
      return stop(0, 'Stopped: not closed', `${say(t, ...out)} = ${of(t, ...out)}, and that is not in the set.`)
    }
    paintAll(g, 'active')
    pass(0, 'Closed', 'Every cell holds an element of the set.')
    const three = regroup(t)
    if (three) {
      const [a, b, c] = three
      g.mark(at(a), at(b), 'active').mark(at(b), at(c), 'active')
      return stop(1, 'Stopped: not associative', `(${say(t, a, b)}) then ${c} gives ${of(t, of(t, a, b), c)}, but ${a} with (${say(t, b, c)}) gives ${of(t, a, of(t, b, c))}.`)
    }
    pass(1, 'Associative', `All ${t.names.length ** 3} triples agree. For + and × of numbers, also mod n, and for matrices and functions you may say this at once.`)
    const e = identity(t)
    if (e === null) return stop(2, 'Stopped: no identity', 'No row and column copy the headings. Without an identity we cannot even ask for inverses.')
    t.names.forEach((_, k) => g.mark(at(e), k, 'active').mark(k, at(e), 'active'))
    pass(2, `The identity is ${e}`, `Row ${e} and column ${e} copy the headings.`)
    const lonely = t.names.filter((a) => inverse(t, a, e) === null)
    t.names.forEach((a) => t.names.forEach((b) => of(t, a, b) === e && g.mark(at(a), at(b), 'active')))
    if (lonely.length) {
      t.names.forEach((_, k) => g.mark(at(lonely[0]), k, 'error'))
      return stop(3, `Stopped: ${lonely[0]} has no inverse`, `The row of ${lonely[0]} never reaches ${e}. One such element is enough.`)
    }
    pass(3, 'Every element has an inverse', `Each row holds ${e} once: ${list(t.names.slice(0, 4).map((a) => `${a} with ${inverse(t, a, e)}`))}${t.names.length > 4 ? ' and so on' : ''}.`)
    paintAll(g)
    const s = swapped(t)
    m.step(s ? 'A group, not abelian' : 'An abelian group', s ? `All four gates passed, but ${say(t, ...s)} = ${of(t, ...s)} and ${say(t, s[1], s[0])} = ${of(t, s[1], s[0])}.` : 'All four gates passed, and the table is the same on both sides of its diagonal.')
    return m.done()
  },
}

/* ------------------------------------------------------------- a table with gaps */

const EMPTY = '?'
/** Every way to fill the gaps that gives a group (each row and column holds each element once). */
export function completions(t: Table, most = 2): Table[] {
  const n = t.names.length
  const cells = t.cells.map((r) => [...r])
  const out: Table[] = []
  const go = (k: number) => {
    if (out.length >= most) return
    while (k < n * n && cells[Math.floor(k / n)][k % n] !== EMPTY) k++
    if (k === n * n) {
      const full = { ...t, cells: cells.map((r) => [...r]) }
      const e = identity(full)
      if (!escape(full) && regroup(full) === null && e !== null && t.names.every((a) => inverse(full, a, e) !== null)) out.push(full)
      return
    }
    const [r, c] = [Math.floor(k / n), k % n]
    for (const x of t.names) {
      if (cells[r].includes(x) || cells.some((row) => row[c] === x)) continue
      cells[r][c] = x
      go(k + 1)
      cells[r][c] = EMPTY
    }
  }
  go(0)
  return out
}
const complete: View<Source> = {
  controls: controlsOf,
  make(d, i) {
    const t = structureOf(d, i, 5)
    if (!t.cells.flat().includes(EMPTY)) throw new Error('Leave some cells open: write ? there.')
    const [goal, second] = completions(t)
    if (!goal) throw new Error('No group has this table. Look for an element that stands twice in a row or column.')
    if (second) throw new Error('More than one group fits. Fill in one more cell.')
    const n = t.names.length
    const now: Table = { ...t, cells: t.cells.map((r) => [...r]) }
    const m = start('complete', 'Each row and column holds every element once')
    const g = m.grid('table', t.cells.map((r) => r.map((v) => (v === EMPTY ? '' : v))), { rowHeads: t.names, colHeads: t.names })
    g.s.dense = true
    m.step('Fill it like a sudoku', 'If a ∘ x = a ∘ y, cancel a: x = y. So no element stands twice in a row or in a column.')
    const left = (r: number, c: number) => t.names.filter((x) => !now.cells[r].includes(x) && !now.cells.some((row) => row[c] === x))
    const put = (r: number, c: number) => {
      now.cells[r][c] = goal.cells[r][c]
      g.set(r, c, goal.cells[r][c])
    }
    for (;;) {
      const open = t.names.flatMap((_, r) => t.names.map((__, c) => [r, c])).filter(([r, c]) => now.cells[r][c] === EMPTY)
      if (!open.length) break
      paintAll(g)
      const [r, c] = open.find(([p, q]) => left(p, q).length === 1) ?? open[0]
      const can = left(r, c)
      put(r, c)
      const [a, b, x] = [t.names[r], t.names[c], goal.cells[r][c]]
      for (let k = 0; k < n; k++) {
        if (now.cells[r][k] !== EMPTY) g.mark(r, k, 'focus')
        if (now.cells[k][c] !== EMPTY) g.mark(k, c, 'focus')
      }
      g.mark(r, c, 'active')
      if (can.length === 1) m.step(`${a} ∘ ${b} = ${x}`, `Row ${a} and column ${b} already hold the other ${n - 1} elements.`)
      else m.step(`${a} ∘ ${b} = ${x}`, `Row and column still allow ${list(can, 'or')}. Only ${x} lets the rest be filled so that brackets do not matter.`)
    }
    paintAll(g)
    const e = identity(goal)!
    m.step('Complete', `${e} is the identity. The orders are ${t.names.map((a) => `${a}: ${order(goal, a)}`).join(', ')}.`)
    return m.done()
  },
}

/* ------------------------------------------------------------- abelian: a mirror */

const mirror: View<Source> = {
  controls: controlsOf,
  make(d, i) {
    const t = structureOf(d, i, 6)
    const n = t.names.length
    const m = start('mirror', 'Fold the table along its diagonal')
    const g = cayley(m, t)
    t.names.forEach((_, k) => g.mark(k, k, 'focus'))
    m.step('The diagonal is the fold', 'a ∘ b and b ∘ a stand on opposite sides of it, at the same distance.')
    for (let r = 0; r < n - 1; r++) {
      paintAll(g)
      t.names.forEach((_, k) => g.mark(k, k, 'focus'))
      const b = t.names.findIndex((_, c) => c > r && t.cells[r][c] !== t.cells[c][r])
      if (b >= 0) {
        g.mark(r, b, 'error').mark(b, r, 'error')
        m.step(`${t.names[r]} and ${t.names[b]} do not commute`, `${say(t, t.names[r], t.names[b])} = ${t.cells[r][b]}, but ${say(t, t.names[b], t.names[r])} = ${t.cells[b][r]}. One such pair is enough: not commutative.`)
        return m.done()
      }
      for (let c = r + 1; c < n; c++) g.mark(r, c, 'active').mark(c, r, 'active')
      m.step(`${t.names[r]} commutes with all`, `Its row and its column read the same: ${t.cells[r].join(' ')}.`)
    }
    paintAll(g)
    m.step('Commutative', 'The two halves are mirror images.')
    return m.done()
  },
}

/* ------------------------------------------------------------- orders of the elements */

const orders: View<Source> = {
  controls: controlsOf,
  make(d, i) {
    const t = structureOf(d, i, 8)
    const e = identity(t)
    if (e === null) throw new Error('This has no identity, so it is not a group.')
    const n = t.names.length
    const m = start('orders', 'The order of every element')
    const T = m.table('o', ['', 'its powers', 'order'], [])
    T.s.tight = true
    T.s.textMode = 'wrap'
    T.s.wrapMax = 120
    m.step(`Repeat until ${e} comes`, `${e} is the identity. The order of a is how many copies of a give ${e} for the first time.`)
    for (const a of t.names) {
      const p = powers(t, a)
      m.calm()
      const r = T.add([a, p.join(' '), p.length])
      T.mark(r, 'active')
      m.step(`${a} has order ${p.length}`, p.length === n ? `It meets all ${n} elements before it is back: ${a} is a generator.` : p.length === 1 ? 'The identity is there at once.' : `It is back at ${e} after ${p.length} steps and has met only ${p.length} of ${n} elements.`)
    }
    const gens = t.names.filter((a) => order(t, a) === n)
    m.calm()
    for (const [k, r] of T.ids().entries()) if (gens.includes(t.names[k])) T.mark(r, 'active')
    m.step(gens.length ? `Cyclic: ${list(gens)} generate${gens.length === 1 ? 's' : ''} it` : 'Not cyclic', gens.length ? 'One element that reaches everything is enough. It has as many powers as the group has elements.' : `No element has order ${n}, so no single element reaches everything.`)
    return m.done()
  },
}

/* ------------------------------------------------------------- two tables, two equations */

interface Two {
  plus: string[]
  times: string[]
  /** `(a × x) + (a × y)`: brackets round every pair. */
  first: string
  second: string
  want: [string, string]
}
/** The value of a bracketed term for one x and y. */
export function term(text: string, plus: Table, times: Table, x: string, y: string): string {
  const toks = text.replace(/\s/g, '').split('')
  let i = 0
  const atom = (): string => {
    const t = toks[i++]
    if (t !== '(') return t === 'x' ? x : t === 'y' ? y : t
    const v = pair()
    i++
    return v
  }
  const pair = (): string => {
    let l = atom()
    while (toks[i] === '+' || toks[i] === '×') {
      const op = toks[i++] === '+' ? plus : times
      l = of(op, l, atom())
    }
    return l
  }
  return pair()
}
const equations: View<Two> = {
  controls: (d) => {
    const names = readTable(d.plus.join('\n')).names.map((n) => [n, n] as [string, string])
    return [
      { kind: 'choice', key: 'p', label: 'The first must give', options: names, value: d.want[0] },
      { kind: 'choice', key: 'q', label: 'The second must give', options: names, value: d.want[1] },
    ]
  },
  make(d, i) {
    const [plus, times] = [readTable(d.plus.join('\n')), readTable(d.times.join('\n'))]
    const m = start('equations', 'Put in every x and y')
    const T = m.table('t', ['x, y', `= ${i.p}?`, `= ${i.q}? `], [])
    T.s.tight = true
    const ids = pairsOf(plus).map(([x, y]) => [x, y, T.add([`${x}, ${y}`, '', ''])])
    m.step(`${ids.length} pairs, no algebra`, `First: ${d.first} = ${i.p}. Second: ${d.second} = ${i.q}. The usual laws need not hold in a made-up table, so do not multiply out.`)
    for (const v of plus.names) {
      m.calm()
      const got = ids.filter(([x]) => x === v).map(([x, y, r]) => {
        const z = term(d.first, plus, times, x, y)
        T.set(r, 1, z).mark(r, z === i.p ? 'active' : 'muted', 1)
        return `y = ${y} gives ${z}`
      })
      m.step(`First equation, x = ${v}`, `${list(got)}.`)
    }
    const on = ids.filter(([x, y]) => term(d.first, plus, times, x, y) === i.p)
    m.calm(false)
    const won = on.filter(([x, y, r]) => {
      const z = term(d.second, plus, times, x, y)
      T.set(r, 2, z).mark(r, z === i.q ? 'focus' : 'error', 2).mark(r, 'active', 1)
      return z === i.q
    })
    m.step(`Second equation: only ${on.length} pair${on.length === 1 ? '' : 's'} left`, on.length ? `A pair that failed the first equation is out already. ${list(on.map(([x, y]) => `(${x}, ${y}) gives ${term(d.second, plus, times, x, y)}`))}.` : 'No pair passed the first equation, so there is nothing to test.')
    m.calm(false)
    for (const [, , r] of won) T.mark(r, 'active')
    m.step(`${won.length} solution${won.length === 1 ? '' : 's'}`, won.length ? `(x, y) = ${list(won.map(([x, y]) => `(${x}, ${y})`))}.` : 'No pair passes both equations.')
    return m.done()
  },
}

/* ------------------------------------------------------------- tasks */

interface Climb {
  ask: string
  rungs: string[]
  /** `stops` is the highest name that fits; `why` is said when the answer is another one. */
  items: { name: string; stops: string; why: string }[]
}
const climb: View<Climb> = {
  task: (d) => ({
    ask: d.ask,
    gaps: d.items.map((x, k) => ({ key: `g${k}`, label: x.name, options: d.rungs })),
    answer: Object.fromEntries(d.items.map((x, k) => [`g${k}`, x.stops])),
    check(given) {
      const k = d.items.findIndex((x, j) => given[`g${j}`] !== x.stops)
      return k < 0 ? { ok: true, say: `Right. ${d.items.map((x) => x.why).join(' ')}` } : { ok: false, say: given[`g${k}`] ? `Look again at ${d.items[k].name}. ${d.items[k].why}` : `Choose a name for ${d.items[k].name} too.` }
    },
  }),
}

const finish: View<{ table: string[]; clue?: string }> = {
  task(d) {
    const t = readTable(d.table.join('\n'))
    const [goal, second] = completions(t)
    if (!goal || second) throw new Error('the table must have exactly one completion')
    const gaps = pairsOf(t).filter(([a, b]) => of(t, a, b) === EMPTY)
    const key = ([a, b]: [string, string]) => `${a}${b}`
    return {
      ask: 'This is the table of a group. Fill the empty cells.',
      lines: d.table.map((r) => r.replace(/\?/g, '_')),
      clue: d.clue,
      gaps: gaps.map((p) => ({ key: key(p), label: `${p[0]} ∘ ${p[1]}`, options: t.names })),
      answer: Object.fromEntries(gaps.map((p) => [key(p), of(goal, ...p)])),
      check(given) {
        const open = gaps.find((p) => !given[key(p)])
        if (open) return { ok: false, say: `The cell ${open[0]} ∘ ${open[1]} is still empty.` }
        const now = make(t.names, (r, c) => given[`${t.names[r]}${t.names[c]}`] ?? t.cells[r][c], '∘', '')
        for (const a of t.names)
          for (const x of t.names) {
            const row = t.names.filter((b) => of(now, a, b) === x)
            if (row.length > 1) return { ok: false, say: `Row ${a} holds ${x} twice, under ${row[0]} and ${row[1]}. Cancelling would make ${row[0]} = ${row[1]}.` }
            const col = t.names.filter((b) => of(now, b, a) === x)
            if (col.length > 1) return { ok: false, say: `Column ${a} holds ${x} twice, in the rows ${col[0]} and ${col[1]}.` }
          }
        const three = regroup(now)
        if (three) return { ok: false, say: `Each row is fine, but the brackets matter now: try ${three.join(', ')}.` }
        return { ok: true, say: `Right. The orders are ${t.names.map((a) => `${a}: ${order(goal, a)}`).join(', ')}.` }
      },
    }
  },
}

export const tableViews = {
  laws: view(laws), identity: view(identityView), window: view(windowView), gates: view(gates), complete: view(complete), mirror: view(mirror),
  orders: view(orders), equations: view(equations), climb: view(climb), finish: view(finish),
}
