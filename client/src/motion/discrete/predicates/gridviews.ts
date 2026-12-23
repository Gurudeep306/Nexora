/*
  Nexora Motion, discrete, chapter 2: figures about a relation R(x, y) drawn as
  a grid, x down the side and y along the top. `grid`: one pattern of two
  quantifiers. `order`: ∀x ∃y against ∃y ∀x on the same grid. `exact`: exactly
  one, as two tests. `imply`: what follows from a sentence, and the grid that
  refuses what does not.
*/
import { view, type Views } from '../../compiler/view.ts'
import { motion, type GridApi, type Motion } from '../../record.ts'
import { free, holds, predicates, readFormula, text, why, type World } from './formula.ts'
import { howMany, NAMES, readPairs, size, worlds } from './worlds.ts'
import { list, TF } from './worldviews.ts'

interface Rel {
  rows: string[]
  /** Left out: the same elements along the top. */
  cols?: string[]
  /** What a mark means, such as "x likes y". */
  mark: string
  grids: string[]
}
type Pattern = '∀x ∃y' | '∃y ∀x' | '∀y ∃x' | '∃x ∀y' | '∀x ∀y' | '∃x ∃y'
/** What a pattern asks for: lines of which side, how many of them, and how much of each. */
const WANTS: Record<Pattern, { by: 'row' | 'col'; all: boolean; full: boolean; ask: string }> = {
  '∀x ∃y': { by: 'row', all: true, full: false, ask: 'a mark in every row' },
  '∃y ∀x': { by: 'col', all: false, full: true, ask: 'one full column' },
  '∀y ∃x': { by: 'col', all: true, full: false, ask: 'a mark in every column' },
  '∃x ∀y': { by: 'row', all: false, full: true, ask: 'one full row' },
  '∀x ∀y': { by: 'row', all: true, full: true, ask: 'every cell marked' },
  '∃x ∃y': { by: 'row', all: false, full: false, ask: 'one mark anywhere' },
}
const DOT = '●'
const gridControl = (d: Rel) => ({ kind: 'text' as const, key: 'g', label: `Your own marks, such as ${d.grids[0]}`, tries: d.grids, max: 60 })

function draw(m: Motion, rows: string[], cols: string[], on: Set<string>, id = 'r', title?: string) {
  const G = m.grid(id, rows.map((r) => cols.map((c) => (on.has(`${r},${c}`) ? DOT : ''))), { rowHeads: rows, colHeads: cols, title })
  G.s.dense = true
  return G
}
const clear = (G: GridApi) => ['line'].forEach((r) => G.unregion(r))

/** Runs one pattern over a grid, a line at a time. Returns its value, the line that decided and the marks used. */
function run(m: Motion, G: GridApi, rows: string[], cols: string[], on: Set<string>, p: Pattern) {
  const { by, all, full } = WANTS[p]
  const [lines, across] = by === 'row' ? [rows, cols] : [cols, rows]
  const has = (l: string, k: string) => on.has(by === 'row' ? `${l},${k}` : `${k},${l}`)
  const cell = (i: number, j: number) => (by === 'row' ? ([i, j] as const) : ([j, i] as const))
  const picks: number[] = []
  let v = all
  let at = -1
  for (const [i, l] of lines.entries()) {
    const found = across.map((k, j) => (has(l, k) ? j : -1)).filter((j) => j >= 0)
    const miss = across.findIndex((k) => !has(l, k))
    const ok = full ? miss < 0 : found.length > 0
    m.calm()
    clear(G)
    if (by === 'row') G.region('line', i, 0, i, cols.length - 1, ok ? 'done' : 'active')
    else G.region('line', 0, i, rows.length - 1, i, ok ? 'done' : 'active')
    const witness = full ? miss : found[0]
    if (witness >= 0 && witness !== undefined) G.mark(...cell(i, witness), 'named')
    if (!full && ok) picks.push(found[0])
    const kind = by === 'row' ? 'Row' : 'Column'
    const reason = full ? (ok ? 'Every cell is marked.' : `The cell for ${across[miss]} is empty.`) : ok ? `A mark at ${across[found[0]]} is enough for it.` : 'It has no mark at all.'
    const end = all !== ok
    m.step(`${kind} ${l} ${ok ? 'passes' : 'fails'}`, `${reason}${end ? (all ? ' ∀ wanted every line to pass, so the answer is F.' : ' ∃ wanted one such line, so the answer is T.') : ''}`)
    if (end) {
      v = ok
      at = i
      break
    }
  }
  m.calm()
  if (at < 0) clear(G)
  return { v, at, picks }
}

const grid = view<Rel & { patterns: Pattern[]; sayings?: Partial<Record<Pattern, string>> }>({
  problems: (d) => d.patterns.filter((p) => !WANTS[p]).map((p) => `no pattern “${p}”; there are ${Object.keys(WANTS).join(', ')}`),
  controls: (d) => [gridControl(d), ...(d.patterns.length > 1 ? [{ kind: 'choice' as const, key: 'p', label: 'Order of the quantifiers', options: d.patterns.map((p): [string, string] => [p, p]) }] : [])],
  make(d, { g, p = d.patterns[0] }) {
    const cols = d.cols ?? d.rows
    const on = readPairs(g, d.rows, cols)
    const k = p as Pattern
    const m = motion({ id: 'predicates-grid', eyebrow: 'Two quantifiers', title: `${k} R(x, y)` })
    const G = draw(m, d.rows, cols, on)
    const said = d.sayings?.[k]
    m.step(`${k} R(x,y): ${WANTS[k].ask}`, `A mark in row x and column y says: ${d.mark}.${said ? ` The sentence is “${said}”.` : ''}`)
    const { v } = run(m, G, d.rows, cols, on, k)
    m.step(`${k} R(x,y) is ${TF(v)}`, `${v ? 'The grid has' : 'The grid does not have'} ${WANTS[k].ask}.${said ? ` “${said}” is ${v ? 'true' : 'false'} here.` : ''}`)
    return m.done()
  },
})

const order = view<Rel>({
  controls: (d) => [gridControl(d)],
  make(d, { g }) {
    const cols = d.cols ?? d.rows
    const on = readPairs(g, d.rows, cols)
    const m = motion({ id: 'predicates-order', eyebrow: 'Two quantifiers', title: '∀x ∃y against ∃y ∀x' })
    const G = draw(m, d.rows, cols, on)
    m.step('Same marks, two orders', `A mark says: ${d.mark}. ∀x ∃y wants a mark in every row. ∃y ∀x wants one column that serves every row.`)
    const a = run(m, G, d.rows, cols, on, '∀x ∃y')
    clear(G)
    a.picks.forEach((c, r) => G.mark(r, c, 'cat2'))
    m.step(`∀x ∃y R(x,y) is ${TF(a.v)}`, a.v ? (new Set(a.picks).size > 1 ? `Every row chose its own y: ${list([...new Set(a.picks)].map((c) => cols[c]))}. The y may change with x.` : `Every row could choose the same y: ${cols[a.picks[0]]}.`) : 'One row without a mark ends it.')
    const b = run(m, G, d.rows, cols, on, '∃y ∀x')
    if (b.v || !a.v) {
      m.step(`∃y ∀x R(x,y) is ${TF(b.v)}`, b.v ? `Column ${cols[b.at]} serves every row. Then each row has a mark, so ∀x ∃y had to be true as well.` : 'No column is full. A row without a mark spoils every column at once.')
      return m.done()
    }
    m.step('∃y ∀x R(x,y) is F', 'No single y serves every x. So ∀x ∃y is true and ∃y ∀x is false: the order matters.')
    const c = a.picks[0]
    d.rows.forEach((_, r) => cols.forEach((_, k) => G.set(r, k, k === c ? DOT : '')))
    G.region('line', 0, c, d.rows.length - 1, c, 'done')
    m.step(`Move one mark of each row into column ${cols[c]}`, 'Now one y serves all, and ∃y ∀x is true. Every row still has a mark: ∃y ∀x gives ∀x ∃y, never the other way round.')
    return m.done()
  },
})

const exact = view<Rel>({
  controls: (d) => [gridControl(d)],
  make(d, { g }) {
    const cols = d.cols ?? d.rows
    const on = readPairs(g, d.rows, cols)
    const m = motion({ id: 'predicates-exact', eyebrow: 'Exactly one', title: 'Two tests for every row' })
    const G = draw(m, d.rows, cols, on)
    const T = m.table('t', ['', '≥ 1', '≤ 1'], d.rows.map((r) => [r, '', '']))
    T.s.tight = true
    const ids = T.ids()
    m.step('Exactly one = at least one and at most one', `A mark says: ${d.mark}. Each row must pass both tests.`)
    let bad: string | undefined
    d.rows.forEach((r, i) => {
      const here = cols.filter((c) => on.has(`${r},${c}`))
      m.calm()
      G.region('line', i, 0, i, cols.length - 1, here.length === 1 ? 'done' : 'active')
      T.set(ids[i], 1, here.length ? '✓' : '✗').set(ids[i], 2, here.length < 2 ? '✓' : '✗')
      if (here.length !== 1) {
        T.mark(ids[i], 'active', here.length ? 2 : 1)
        bad ??= r
      }
      here.slice(0, 2).forEach((c) => G.mark(i, cols.indexOf(c), 'focus'))
      m.step(`${r} has ${here.length} ${here.length === 1 ? 'mark' : 'marks'}`, here.length === 1 ? `${here[0]} is there, and no other: both tests pass.` : here.length ? `${here[0]} is there, so “at least one” holds. ${here[1]} is a second one, and ${here[1]} ≠ ${here[0]}: “at most one” fails.` : 'No mark: “at least one” fails. “At most one” still holds, so it is not enough by itself.')
    })
    m.calm()
    clear(G)
    m.step(`∀x ∃!y R(x,y) is ${TF(!bad)}`, bad ? `${bad} fails one of the two tests, and one failing row is enough.` : 'Every row passes both tests. A column may still hold several marks: nothing was said about columns.')
    return m.done()
  },
})

const imply = view<{ given: string; say?: string; tries: string[]; because?: Record<string, string> }>({
  controls: (d) => [{ kind: 'text', key: 'c', label: 'Your own conclusion, such as ∃x R(x,x)', tries: d.tries, max: 44 }],
  make(d, { c }) {
    const g = readFormula(d.given)
    const f = readFormula(c)
    if (free(f).length) throw new Error(`${list(free(f))} has no quantifier.`)
    const preds = predicates(f)
    if (Object.keys(preds).some((p) => p !== 'R') || (preds.R ?? 2) !== 2) throw new Error('Use only R(x,y) here.')
    const names = NAMES.slice(0, 3)
    const m = motion({ id: 'predicates-imply', eyebrow: 'What follows?', title: 'What follows?' })
    let left = 0
    let small: World | undefined
    let bad: World | undefined
    for (const n of [1, 2, 3])
      for (const w of worlds({ R: 2 }, names.slice(0, n))) {
        if (!holds(g, w)) continue
        left++
        if (n === 3 && (!small || size(w) < size(small))) small = w
        if (!holds(f, w) && (!bad || (w.dom.length === bad.dom.length && size(w) < size(bad)))) bad = w
      }
    const all = [1, 2, 3].reduce((s, n) => s + howMany({ R: 2 }, n), 0)
    const w = bad ?? small!
    const dom = w.dom as string[]
    const G = draw(m, dom, dom, w.is.R)
    const given = d.say ?? text(g)
    m.step(`Given: ${given}`, bad ? `This grid satisfies it. Now ask the conclusion of the same grid.` : `Of the ${all} grids with up to 3 elements, ${left} satisfy it. Here is one.`)
    if (bad) {
      m.step(`Is ${text(f)} true here?`, why(f, w))
      const miss = (f.k === '∀' || f.k === '∃') && f.a.k !== 'rel'
      dom.forEach((r, i) => dom.forEach((k, j) => miss && !w.is.R.has(`${r},${k}`) && G.mark(i, j, 'muted')))
      m.step('Not implied', `One grid is enough to refuse it: what is given holds in it, and ${text(f)} is false.`)
    } else {
      m.step(`Is ${text(f)} true here?`, why(f, w))
      m.step(`True in all ${left} of them`, `None of these grids refuses it. ${d.because?.[c] ?? 'That is strong evidence. For a proof, start from the given sentence and build the conclusion.'}`)
    }
    return m.done()
  },
})

export const gridViews: Views = { grid, order, exact, imply }
