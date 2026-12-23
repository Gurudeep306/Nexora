/* Nexora Motion, discrete: lesson 3 of chapter 6: joins, meets, and what a lattice needs. */
import { view, type Control, type Views } from '../../compiler/view.ts'
import { levels } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import { drawn, few, orderControl, orderOf, start, type Source } from './draw.ts'
import { choices, holds, lawText, pieces, readLaw, termText, value } from './law.ts'
import { above, apart, below, comparable, covers, highest, join, le, list, lowest, maximal, meet, minimal, noLattice, read, type Order } from './order.ts'

/** Edges as the Hasse diagram of an order that has just changed. */
function redraw(n: Net, o: Order) {
  const now = covers(o)
  for (const e of [...n.edges.values()]) if (!now.some(([a, b]) => n.edgeId(a, b) === e.id)) n.cut(e.a, e.b)
  for (const [a, b] of now) if (!n.has(a, b)) n.join(a, b, { tone: 'now' })
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

export const bounds: Views = {
  /** All common upper bounds, then the lowest of them; the same below. */
  bounds: view<Source & { sets: string[] }>({
    controls: (d) => [...(d.tries.length > 1 ? [orderControl(d)] : []), { kind: 'text', key: 's', label: 'Your own two or three elements', tries: d.sets, max: 14 }],
    make(d, i) {
      const o = orderOf(d, { o: i.o ?? d.tries[0] }, 10)
      const s = i.s.trim().split(/[\s,]+/)
      const odd = s.find((x) => !o.names.includes(x))
      if (odd !== undefined || new Set(s).size !== s.length || s.length > 4) throw new Error(odd ? `${odd} is not in the drawing. Choose from ${o.names.join(', ')}.` : 'Write up to four different elements.')
      const n = drawn(start('bounds', 'Lattices', 'Bounds first, then the closest one'), o, d.at)
      n.mark(s, 'on')
      n.step(`The elements ${list(s)}`, 'An upper bound is above all of them. An element counts as above itself.')
      const side = (up: boolean) => {
        const all = up ? above(o, s) : below(o, s)
        const best = up ? lowest(o, s) : highest(o, s)
        const [bound, name, word] = up ? ['upper', 'join', 'lowest'] : ['lower', 'meet', 'highest']
        n.calm(true).mark(s, 'on').mark(all, 'now')
        n.step(all.length ? `Common ${bound} bounds: ${few(all)}` : `No common ${bound} bound`, all.length ? `Each of them is ${up ? 'above' : 'below'} ${list(s)}.` : `Nothing is ${up ? 'above' : 'below'} ${list(s)} together, so there is no ${name}.`)
        if (!all.length) return
        n.calm(true).mark(s, 'on').mark(all, 'seen').mark(best, best.length === 1 ? 'ok' : 'bad')
        n.step(best.length === 1 ? `The ${name} is ${best[0]}` : `No ${name}: ${list(best)}`, best.length === 1 ? `It is ${all.length === 1 ? 'the only bound' : `${up ? 'below' : 'above'} all the other bounds`}, so it is the ${up ? 'least upper' : 'greatest lower'} bound.` : `They are the ${word} bounds, and they cannot be compared. None of them is ${up ? 'below' : 'above'} all the others.`)
      }
      side(true)
      side(false)
      return n.done()
    },
  }),

  /** Only pairs that cannot be compared can fail. */
  pairs: view<Source>({
    controls: (d) => [orderControl(d)],
    make(d, i) {
      const o = orderOf(d, i)
      const n = drawn(start('pairs', 'Lattices', 'Look for a pair without a join or a meet'), o, d.at)
      const [todo, bad] = [apart(o), noLattice(o)]
      n.step(todo.length ? `${todo.length} ${todo.length === 1 ? 'pair' : 'pairs'} to test` : 'Any two elements can be compared', todo.length ? 'If a is below b, the join is b and the meet is a. So only pairs that cannot be compared need a look.' : 'The larger one is the join, the smaller one the meet. Every total order is a lattice.')
      const ok = todo.filter(([a, b]) => join(o, a, b) !== undefined && meet(o, a, b) !== undefined)
      for (const [a, b] of ok.slice(0, bad ? 2 : 5)) {
        const [j, k] = [join(o, a, b)!, meet(o, a, b)!]
        n.calm(true).mark([a, b], 'now').mark([j, k], 'ok')
        n.step(`${a} and ${b}: join ${j}, meet ${k}`, `${j} is the lowest element above both, and ${k} the highest below both.`)
      }
      n.calm(true)
      if (bad) {
        const [a, b] = bad
        const up = join(o, a, b) === undefined
        const best = up ? lowest(o, bad) : highest(o, bad)
        n.mark([a, b], 'now').mark(best, 'bad')
        n.step(`${a} and ${b} have no ${up ? 'join' : 'meet'}`, `${best.length ? `${list(best)} are both ${up ? 'above' : 'below'} them, and neither is ${up ? 'below' : 'above'} the other.` : `Nothing is ${up ? 'above' : 'below'} both.`} One such pair is enough: not a lattice.`)
      } else n.step('A lattice', `${ok.length > 5 ? `The other ${ok.length - 5} pairs go the same way. ` : ''}Every pair has a join and a meet.`)
      return n.done()
    },
  }),

  /** The fewest new elements that make a lattice: a top, then one meet for each pair that lacks it. */
  complete: view<Source>({
    controls: (d) => [orderControl({ kind: 'subset', ...d })],
    make(d, i) {
      const kind = d.kind ?? 'subset'
      if (kind !== 'subset' && kind !== 'divides') throw new Error('This figure needs sets or numbers.')
      const first = orderOf({ ...d, kind }, i, 7)
      const bag = (x: string) => (x === '∅' ? [] : [...x])
      const all = (xs: string[], up: boolean): string => {
        if (kind === 'divides') return String(xs.map(Number).reduce((a, b) => (up ? (a * b) / gcd(a, b) : gcd(a, b))))
        const got = up ? xs.flatMap(bag) : bag(xs[0]).filter((c) => xs.every((x) => bag(x).includes(c)))
        return [...new Set(got)].sort().join('') || '∅'
      }
      type Add = { x: string; why: [string, string]; pair: string[]; o: Order }
      const adds: Add[] = []
      let o = first
      const put = (x: string, pair: string[], why: [string, string]) => {
        o = read(kind, [...o.names, x].join(' '), 12)
        adds.push({ x, pair, why, o })
      }
      const tops = maximal(o)
      if (tops.length > 1) put(all(tops, true), tops, ['is added as the top', `${list(tops)} have nothing above them all.`])
      for (;;) {
        const pair = apart(o).find(([a, b]) => meet(o, a, b) === undefined)
        if (!pair) break
        const low = below(o, pair)
        put(all(above(o, low), false), pair, ['is added', low.length ? `${list(pair)} have the lower bounds ${list(maximal(o, low))}, and none is the highest. The new element fits right above ${maximal(o, low).length > 2 ? 'them' : 'those two'}.` : `${list(pair)} have no common lower bound. The new element is a bottom.`])
        if (adds.length > 5) throw new Error('This one needs more than five new elements. Start with fewer.')
      }
      const at = levels(o.names, covers(o))
      const n = new Net(start('complete', 'Lattices', 'Add only what a pair asks for'), Object.fromEntries(first.names.map((x) => [x, at[x]])), covers(first))
      n.step(`${first.names.length} elements to begin with`, 'In a finite order it is enough to have a top and a meet for every pair. Then the joins are there as well.')
      for (const a of adds) {
        n.calm().mark(a.pair, 'now')
        n.step(`${list(a.pair)} ${a.why[0] === 'is added' ? 'have no meet' : 'have no join'}`, a.why[1])
        n.calm().add(a.x, at[a.x], { tone: 'on' })
        redraw(n, a.o)
        n.step(`${a.x} ${a.why[0]}`, 'Any smaller choice would leave this pair without its bound.')
        for (const e of n.edges.values()) e.tone = undefined
      }
      n.calm()
      n.step(adds.length ? `A lattice after ${adds.length} new ${adds.length === 1 ? 'element' : 'elements'}` : 'Nothing is missing', adds.length ? `Added: ${list(adds.map((a) => a.x))}. Every pair now has a join and a meet.` : 'Every pair has a join and a meet already.')
      return n.done()
    },
  }),

  /** A law with ∨ and ∧, tried on every choice of elements of one lattice. */
  law: view<{ laws: string[]; lattices: { name: string; order: string; kind?: Source['kind']; at?: Places }[]; pick?: string }>({
    controls: (d) => [
      { kind: 'text', key: 'w', label: 'Your own law in x, y, z, such as x + (x * y) = x', tries: d.laws, max: 48 },
      ...(d.lattices.length > 1 ? [{ kind: 'choice', key: 'l', label: 'Lattice', options: d.lattices.map((l): [string, string] => [l.name, l.name]) } satisfies Control] : []),
    ],
    problems: (d) => d.lattices.filter((l) => noLattice(read(l.kind ?? 'pairs', l.order))).map((l) => `${l.name} is not a lattice`),
    make(d, i) {
      const l = d.lattices.find((x) => x.name === i.l) ?? d.lattices[0]
      const [o, law] = [read(l.kind ?? 'pairs', l.order), readLaw(i.w)]
      const all = choices(o, law.letters)
      const wrong = all.filter((v) => !holds(o, law, v))
      const mid = o.names.filter((x) => minimal(o)[0] !== x && maximal(o)[0] !== x)
      const nice = (v: Record<string, string>) => (d.pick && Object.values(v).join(' ') === d.pick ? 10 : 0) + new Set(Object.values(v)).size + Object.values(v).filter((x) => mid.includes(x)).length
      const v = (wrong.length ? wrong : all).reduce((a, b) => (nice(b) > nice(a) ? b : a))
      const n = drawn(start('law', 'Lattices', 'Work out both sides'), o, l.at)
      for (const x of new Set(Object.values(v))) n.tag(x, law.letters.filter((c) => v[c] === x).join(' '))
      n.step(lawText(law), `We take ${list(law.letters.map((c) => `${c} = ${v[c]}`))} and work out each side. ∨ goes up to the join, ∧ goes down to the meet.`)
      const say = (t: (typeof law)['left']) => {
        const seen = new Set<string>()
        for (const p of pieces(t)) {
          if (seen.has(termText(p))) continue
          seen.add(termText(p))
          const [a, b, r] = [value(o, p.a, v), value(o, p.b, v), value(o, p, v)]
          n.calm(true).mark([a, b], 'seen').mark(r, 'now')
          n.step(`${termText(p)} = ${r}`, a === b ? `Both parts are ${a}.` : comparable(o, a, b) ? `${a} and ${b} can be compared, so take the ${p.op === '∨' ? 'upper' : 'lower'} one: ${r}.` : `The ${p.op === '∨' ? 'lowest element above' : 'highest element below'} ${a} and ${b} is ${r}.`)
        }
      }
      say(law.left)
      say(law.right)
      const [p, q] = [value(o, law.left, v), value(o, law.right, v)]
      n.calm(true).mark([p, q], wrong.length ? 'bad' : 'ok')
      const rel = law.sign === '=' ? 'are the same' : `are in order: ${p} ≤ ${q}`
      if (wrong.length) n.step(`${p} ${law.sign === '=' ? '≠' : 'is not below'} ${q}: the law fails`, `One choice is enough to refute it. In this lattice ${wrong.length} of ${all.length} choices fail.`)
      else n.step(`${p === q ? `Both sides are ${p}` : `${p} ≤ ${q}`}: it holds here`, `The two sides ${p === q && law.sign === '≤' ? 'are equal here' : rel}. All ${all.length} choices were tried in this lattice, and none fails.${le(o, p, q) ? ' Another lattice may still break it.' : ''}`)
      return n.done()
    },
  }),
}
