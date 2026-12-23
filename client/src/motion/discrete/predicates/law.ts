/*
  Nexora Motion, discrete, chapter 2: is a formula valid? Every world with the
  elements a and b is one cell of a map. The cells where the left side is true
  light up, then those where the right side fails. A law breaks no cell.
*/
import { view, type Views } from '../../compiler/view.ts'
import { motion, type Motion } from '../../record.ts'
import { holds, isTwo, predicates, readFormula, text, why, type Formula, type World } from './formula.ts'
import { decide } from './worlds.ts'
import { TF } from './worldviews.ts'

const SETS = ['–', 'a', 'b', 'a b']
const setOf = (i: number) => new Set(['a', 'b'].filter((_, k) => i & (1 << k)))
interface MapOf {
  rows: string[]
  cols: string[]
  world: (r: number, c: number) => World
  how: string
}
/** The map of the two-element worlds of a formula, when they fit one: two properties, a property and W, or one relation. */
export function mapOf(preds: Record<string, number>): MapOf | null {
  const names = Object.keys(preds)
  const dom = ['a', 'b']
  const key = names.map((n) => preds[n]).join()
  if (key === '1,1') return { rows: SETS, cols: SETS, world: (r, c) => ({ dom, is: { [names[0]]: setOf(r), [names[1]]: setOf(c) } }), how: `Row: which of a and b have ${names[0]}. Column: which have ${names[1]}.` }
  if (key === '1,0' || key === '0,1') {
    const [p, w] = preds[names[0]] ? names : [names[1], names[0]]
    return { rows: SETS, cols: ['F', 'T'], world: (r, c) => ({ dom, is: { [p]: setOf(r), [w]: new Set(c ? [''] : []) } }), how: `Row: which of a and b have ${p}. Column: the value of ${w}.` }
  }
  if (key === '1') return { rows: SETS, cols: [names[0]], world: (r) => ({ dom, is: { [names[0]]: setOf(r) } }), how: `Row: which of a and b have ${names[0]}.` }
  if (key === '2') return { rows: SETS, cols: SETS, world: (r, c) => ({ dom, is: { [names[0]]: new Set([...[...setOf(r)].map((y) => `a,${y}`), ...[...setOf(c)].map((y) => `b,${y}`)]) } }), how: `Row: the y with ${names[0]}(a,y). Column: the y with ${names[0]}(b,y).` }
  return null
}

/** A world as a small table: properties of each element, and for a relation the elements it leads to. */
export function drawWorld(m: Motion, w: World, preds: Record<string, number>, id = 'w') {
  const names = Object.keys(preds).filter((p) => preds[p])
  const T = m.table(id, ['', ...names.map((p) => (preds[p] === 1 ? p : `${p}(·,y)`))], w.dom.map((d) => [d, ...names.map((p) => (preds[p] === 1 ? TF(w.is[p].has(String(d))) : w.dom.filter((y) => w.is[p].has(`${d},${y}`)).join(' ') || '–'))]))
  T.s.tight = true
  return T
}

const law = view<{ tries: string[]; because?: Record<string, string> }>({
  controls: (d) => [{ kind: 'text', key: 'f', label: 'Your own, such as ∃x (P(x) ∧ Q(x)) → ∃x P(x)', tries: d.tries, max: 80 }],
  make(d, { f: source }) {
    const f = readFormula(source)
    const found = decide(f)
    const preds = predicates(f)
    const map = mapOf(preds)
    const pair = isTwo(f) && (f.k === '→' || f.k === '↔') ? f : null
    const m = motion({ id: 'predicates-law', eyebrow: 'Valid or not', title: 'Every small world is tried' })
    const because = d.because?.[source]
    const short = (g: Formula) => (text(g).length <= 46 ? text(g) : 'it')
    if (map) {
      const G = m.grid('map', map.rows.map(() => map.cols.map(() => '')), { rowHeads: map.rows, colHeads: map.cols })
      G.s.dense = true
      const cells = map.rows.flatMap((_, r) => map.cols.map((_, c) => ({ r, c, w: map.world(r, c) })))
      m.step(`${cells.length} worlds with the elements a and b`, `Each cell is one world. ${map.how}`)
      const breaks = cells.filter((x) => !holds(f, x.w))
      if (pair) {
        const lit = cells.filter((x) => holds(pair.a, x.w))
        lit.forEach((x) => G.set(x.r, x.c, 'T').mark(x.r, x.c, 'cat2'))
        m.step(`Left side true: ${lit.length} of ${cells.length}`, `T marks the worlds where ${short(pair.a)} is true. ${pair.k === '→' ? 'In the others the implication is true for free.' : 'The right side must be true in exactly these.'}`)
      }
      breaks.forEach((x) => G.set(x.r, x.c, '✗').mark(x.r, x.c, 'warn'))
      const what = pair?.k === '→' ? `the left side is true and ${short(pair.b)} is false` : pair ? 'the two sides have different values' : 'the formula is false'
      if (breaks.length) G.mark(breaks[0].r, breaks[0].c, 'active')
      m.step(breaks.length ? `${breaks.length} ${breaks.length === 1 ? 'world breaks' : 'worlds break'} it` : 'No cell breaks it', breaks.length ? `✗ marks a world where ${what}.` : !pair ? 'The formula is true in every cell.' : pair.k === '→' ? 'Wherever the left side is true, the right side is true as well.' : 'The two sides agree in every cell.')
    } else m.step('Start with the smallest worlds', `The formula speaks about ${Object.keys(preds).map((p) => (preds[p] ? `${p}(${['x', 'y'].slice(0, preds[p]).join(',')})` : p)).join(', ')}. One element first, then two, then three.`)
    if (found.breaks) {
      const w = found.breaks
      const T = drawWorld(m, w, preds)
      if (T.ids().length) T.mark(T.ids()[0], 'focus', 0)
      const n = w.dom.length
      const flags = Object.keys(preds).filter((p) => !preds[p]).map((p) => `${p} is ${TF(w.is[p].has(''))}. `).join('')
      m.step(`A smallest world that breaks it: ${n} ${n === 1 ? 'element' : 'elements'}`, `${flags}${pair ? (pair.k === '→' ? 'In this world the left side is true. ' : `Here the left side is ${TF(holds(pair.a, w))} and the right side is ${TF(holds(pair.b, w))}. `) : ''}${pair ? (pair.k === '→' ? `The right side is false. ${why(pair.b, w)}` : why(holds(pair.a, w) ? pair.b : pair.a, w)) : why(f, w)}`.slice(0, 255))
      m.step('Not valid', 'One world is enough. Nothing more has to be tried, and no argument can save the formula.')
    } else if (found.sure) {
      m.step('Valid', `${because ? `${because} ` : ''}Only the kinds of element matter here, and all ${found.tried} mixes of them were tried.`)
    } else m.step(because ? 'Valid' : `No world with up to ${found.upTo} elements breaks it`, because ?? `${found.tried} worlds were tried. That is strong evidence, not a proof: look for a reason that holds in every world.`)
    return m.done()
  },
})
export const lawViews: Views = { law }
