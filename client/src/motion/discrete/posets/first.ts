/* Nexora Motion, discrete: lesson 1 of chapter 6: what a partial order is, and its Hasse diagram. */
import { view, type Views } from '../../compiler/view.ts'
import { circle, levels } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { drawn, orderControl, orderOf, SAY, shortcut, start, type Source } from './draw.ts'
import { between, covers, fromTest, le, list, lt, read, readRelation, strict, type Order } from './order.ts'

export const first: Views = {
  /** The three tests, in the order in which they fail fastest; the first missing thing stops them. */
  test: view<{ named?: [string, string][]; tries?: string[]; labels?: Record<string, string> }>({
    controls: (d) => [d.named ? { kind: 'choice', key: 'r', label: 'Relation', options: d.named.map(([name, r]) => [r, name]) } : { kind: 'text', key: 'r', label: 'Your own pairs: aa ab is (a, a) and (a, b)', tries: d.tries ?? [], max: 48 }],
    make(d, { r }) {
      const g = readRelation(r)
      const has = (a: string, b: string) => g.edges.some(([x, y]) => x === a && y === b)
      const say = (x: string) => d.labels?.[x] ?? x
      const pair = (a: string, b: string) => `(${say(a)}, ${say(b)})`
      const n = new Net(start('test', 'Partial orders', 'Three tests for a partial order'), circle(g.names), g.edges, { directed: true })
      for (const x of g.names) if (d.labels?.[x]) n.label(x, d.labels[x])
      n.step(`${g.edges.length} pairs, drawn as arrows`, 'An arrow from a to b is the pair (a, b). We look for loops, then for arrows that go both ways, then for missing shortcuts.')
      const bare = g.names.filter((x) => !has(x, x))
      if (bare.length) {
        n.mark(bare[0], 'bad')
        n.step(`Not reflexive: ${pair(bare[0], bare[0])} is missing`, `${bare.length === g.names.length ? 'No element has a loop.' : `${list(bare.map(say))} ${bare.length === 1 ? 'has' : 'have'} no loop.`} One missing loop is enough, so this is not a partial order.`)
        return n.done()
      }
      for (const x of g.names) n.markEdge(x, x, 'on')
      n.step('Every element has its loop', 'The relation is reflexive. Next: does any pair stand both ways?')
      const both = g.edges.find(([a, b]) => a !== b && has(b, a))
      n.calm(true)
      if (both) {
        n.markEdge(both[0], both[1], 'bad').markEdge(both[1], both[0], 'bad')
        n.step(`Not antisymmetric: ${say(both[0])} and ${say(both[1])}`, `${pair(both[0], both[1])} and ${pair(both[1], both[0])} are both there, but these are two different elements. Neither can stand below the other, so this is not a partial order.`)
        return n.done()
      }
      const steps = g.edges.flatMap(([a, b]) => g.edges.filter(([c, e]) => c === b && a !== b && b !== e).map(([, e]) => [a, b, e]))
      n.step('No pair stands both ways', `The relation is antisymmetric. Next: ${steps.length ? 'every two arrows in a row need a shortcut.' : 'no two arrows follow each other, so no shortcut can be missing.'}`)
      const lost = steps.find(([a, , c]) => !has(a, c))
      for (const [a, b, c] of lost ? [lost] : steps.slice(0, 3)) {
        n.calm(true).markEdge(a, b, 'now').markEdge(b, c, 'now')
        if (lost) {
          n.join(a, c, { tone: 'bad', dash: true, bend: 0.16 })
          n.step(`Not transitive: ${pair(a, c)} is missing`, `${pair(a, b)} and ${pair(b, c)} are there, so ${pair(a, c)} has to be there too. It is not, so this is not a partial order.`)
          return n.done()
        }
        n.markEdge(a, c, 'on')
        n.step(`${say(a)} to ${say(b)} to ${say(c)}: the shortcut is there`, `${pair(a, b)} and ${pair(b, c)} need ${pair(a, c)}, and it is in the relation.`)
      }
      const o = fromTest(g.names, has)
      n.calm(true)
      for (const x of g.names) n.cut(x, x)
      for (const [a, b] of strict(o)) if (between(o, a, b) !== undefined) n.cut(a, b)
      n.move(levels(g.names, covers(o)))
      n.step('A partial order: now it can stand up', `All three tests are passed${steps.length > 3 ? ' (the other shortcuts are there too)' : ''}. Loops and shortcuts are always there, so we stop drawing them and let every arrow point upwards.`)
      return n.done()
    },
  }),

  /** Every pair first, then the edges a path already tells are taken away. */
  hasse: view<Source>({
    controls: (d) => [orderControl({ kind: 'divides', ...d })],
    make(d, i) {
      const kind = d.kind ?? 'divides'
      const o = orderOf({ ...d, kind }, i)
      const [all, keep] = [strict(o), covers(o)]
      const at = d.at && o.names.every((x) => d.at![x]) ? d.at : levels(o.names, keep)
      const n = new Net(start('hasse', 'Partial orders', 'From every pair to the Hasse diagram'), at)
      n.step('Smaller elements stand lower', `x stands below y when ${SAY[kind]('x', 'y')}. Every element is related to itself; that is always so, and is not drawn.`)
      for (const [a, b] of all) n.join(a, b, between(o, a, b) === undefined ? {} : { bend: shortcut(at, a, b) })
      n.step(`${all.length} pairs of two different elements`, all.length > keep.length ? 'All of them are drawn. Many say something that a path of shorter edges already says.' : 'All of them are drawn, and no path tells any of them twice.')
      const drop = all.filter(([a, b]) => between(o, a, b) !== undefined)
      drop.forEach(([a, b], k) => {
        const c = between(o, a, b)!
        if (k < 6) n.calm(true)
        n.markEdge(a, b, 'gone')
        if (k > 6) return
        if (k < 6) {
          if (n.has(a, c)) n.markEdge(a, c, 'now')
          if (n.has(c, b)) n.markEdge(c, b, 'now')
          n.step(`${a} to ${b} is not needed`, `${SAY[kind](a, c)} and ${SAY[kind](c, b)}, so ${SAY[kind](a, b)} by transitivity.`)
          n.cut(a, b)
        }
      })
      if (drop.length > 6) {
        n.calm(true)
        for (const [a, b] of drop.slice(6)) n.markEdge(a, b, 'gone')
        n.step(`${drop.length - 6} more shortcuts go`, 'Each of them jumps over an element that stands between its two ends.')
        for (const [a, b] of drop.slice(6)) n.cut(a, b)
      }
      n.calm(true)
      n.step(`The Hasse diagram: ${keep.length} edges`, `Read upwards: ${SAY[kind]('x', 'y')} exactly when a rising path leads from x to y.`)
      return n.done()
    },
  }),

  /** A reflexive and transitive relation with circles: each circle becomes one class, and the classes are ordered. */
  collapse: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'r', label: 'Your own arrows, such as ab ba bc', tries: d.tries, max: 30 }],
    make(_, { r }) {
      const g = readRelation(r)
      const up = Object.fromEntries(g.names.map((a) => [a, new Set([a])]))
      for (let k = 0; k < g.names.length; k++) for (const [a, b] of g.edges) for (const c of up[b]) up[a].add(c)
      const classes = g.names.filter((a) => !g.names.some((b) => b < a && up[a].has(b) && up[b].has(a))).map((a) => g.names.filter((b) => up[a].has(b) && up[b].has(a)))
      const n = new Net(start('collapse', 'Partial orders', 'Circles shrink to one point'), circle(g.names), g.edges.filter(([a, b]) => a !== b), { directed: true })
      n.step('a is below b when arrows lead from a to b', 'This is reflexive (stay where you are) and transitive (walk on). But elements on a circle are below each other, so it is no partial order yet.')
      const big = classes.filter((c) => c.length > 1)
      for (const c of big) {
        n.groups = [...n.groups, { id: c.join(''), nodes: c }]
        n.calm(true).mark(c, 'now')
        n.step(`${list(c)} reach each other`, `They are in one class of E. Whatever is above one of them is above all of them, so the choice of a member does not matter.`)
      }
      if (!big.length) n.step('No two elements reach each other', 'Every class has one member only.')
      const name = (c: string[]) => c.join('')
      const o = fromTest(classes.map(name), (a, b) => up[a[0]].has(b[0]))
      const at = levels(o.names, covers(o))
      n.groups = []
      n.calm(true)
      for (const c of classes) {
        if (c.length === 1) n.move({ [c[0]]: at[c[0]] })
        else {
          for (const x of c) n.remove(x)
          n.add(name(c), at[name(c)])
        }
      }
      for (const e of [...n.edges.values()]) n.cut(e.a, e.b)
      for (const [a, b] of covers(o)) n.join(a, b)
      n.step(`${classes.length} ${classes.length === 1 ? 'class' : 'classes'}, and no circle is left`, 'If two classes were below each other, their members would lie on one circle and be one class. So the classes are partially ordered.')
      return n.done()
    },
  }),

  /** Is there a rising path? That is all a Hasse diagram says. */
  path: view<Source & { pairs: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'p', label: 'Your own two elements', tries: d.pairs, max: 7 }],
    make(d, { p }) {
      const kind = d.kind ?? 'divides'
      const o = read(kind, d.tries[0], 10)
      const [a, b, more] = p.trim().split(/[\s,]+/)
      if (more || !o.names.includes(a) || !o.names.includes(b) || a === b) throw new Error(`Write two different elements of ${o.names.join(', ')}.`)
      const n = drawn(start('path', 'Partial orders', 'Read the diagram by its rising paths'), o, d.at)
      n.mark([a, b], 'on')
      n.step(`Compare ${a} and ${b}`, `Smaller stands lower. Here x is below y when ${SAY[kind]('x', 'y')}. We walk along edges, upwards only.`)
      for (const [x, y] of [[a, b], [b, a]]) {
        const up = o.names.filter((v) => lt(o, x, v))
        n.calm(true).mark([a, b], 'on').mark(up.filter((v) => v !== y), 'seen')
        for (const [u, v] of covers(o)) if (le(o, x, u)) n.markEdge(u, v, 'now')
        if (lt(o, x, y)) {
          n.calm(true).mark([a, b], 'ok')
          const walk = [x]
          while (walk[walk.length - 1] !== y) walk.push(covers(o).find(([u, v]) => u === walk[walk.length - 1] && le(o, v, y))![1])
          walk.slice(1).forEach((v, k) => n.markEdge(walk[k], v, 'on'))
          n.step(`A rising path: ${walk.join(' to ')}`, `So ${SAY[kind](x, y)}. ${walk.length > 2 ? 'No edge joins the two; the path is enough.' : 'One edge does it.'}`)
          return n.done()
        }
        n.step(`From ${x} you reach ${up.length ? list(up) : 'nothing'}`, `${y} is not among them, so ${x} is not below ${y}.`)
      }
      n.calm(true).mark([a, b], 'bad')
      n.step(`${a} and ${b} cannot be compared`, 'No rising path leads from one to the other. That is allowed: the order is only partial.')
      return n.done()
    },
  }),

  /** Pairs (x, y) with 0 ≤ x, y ≤ 2, compared in both parts or like words. */
  product: view<{ tries: string[]; by?: 'both' | 'first' }>({
    controls: (d) => [
      { kind: 'choice', key: 'by', label: 'Compare', options: [['both', 'Both parts'], ['first', 'First part first']], value: d.by ?? 'both' },
      { kind: 'text', key: 'p', label: 'A pair to stand on, such as 11', tries: d.tries, max: 2 },
    ],
    make(_, { by, p }) {
      const names = [0, 1, 2].flatMap((x) => [0, 1, 2].map((y) => `${x}${y}`))
      if (!names.includes(p)) throw new Error('Write two digits from 0 to 2, such as 11 for the pair (1, 1).')
      const both = fromTest(names, (a, b) => a[0] <= b[0] && a[1] <= b[1])
      const words = fromTest(names, (a, b) => a <= b)
      const at: Places = Object.fromEntries(names.map((v) => [v, [(+v[1] - +v[0]) * 0.62, -(+v[0] + +v[1]) * 0.72]]))
      const n = new Net(start('product', 'Partial orders', 'Two ways to compare pairs'), at, covers(both))
      const o = by === 'both' ? both : words
      n.step('Nine pairs: 12 stands for (1, 2)', 'Drawn for the rule “both parts”: one step up adds 1 to one of the two parts.')
      if (by === 'first') {
        for (const e of [...n.edges.values()]) n.cut(e.a, e.b)
        n.move(Object.fromEntries(names.map((v, i) => [v, [0, -i * 0.44]])))
        for (const [a, b] of covers(words)) n.join(a, b)
        n.step('Like words in a dictionary: one line', 'The first part decides. The second part is asked only when the first parts are equal. Any two pairs can now be compared.')
      }
      const up = names.filter((v) => lt(o, p, v))
      const down = names.filter((v) => lt(o, v, p))
      const none = names.filter((v) => !le(o, p, v) && !le(o, v, p))
      n.mark(p, 'on').mark(up, 'now')
      n.step(`Above ${p}: ${up.length || 'none'}`, by === 'both' ? `Both parts must be at least as large. ${up.length ? `That leaves ${list(up)}.` : 'No other pair has that.'}` : `A larger first part, or the same first part and a larger second part${up.length ? `: ${list(up)}` : '; there is none'}.`)
      n.mark(up, null).mark(down, 'now')
      n.step(`Below ${p}: ${down.length || 'none'}`, down.length ? `${list(down)}.` : 'Nothing is smaller.')
      n.mark(down, null).mark(none, 'gone')
      n.step(none.length ? `${none.length} pairs cannot be compared with ${p}` : 'Nothing is left over: a total order', none.length ? `${list(none)}: one part is larger, the other smaller. So this order is partial, not total.` : 'Every other pair is above or below. So the dictionary order is total.')
      return n.done()
    },
  }),

  /** Two rows of digits, compared at every place, or at the first place where they differ. */
  places: view<{ by: 'all' | 'first'; tries: string[]; heads?: [string, string]; low?: string; why?: string }>({
    controls: (d) => [{ kind: 'text', key: 'w', label: `Your own two ${d.by === 'all' ? 'numbers' : 'words'}, such as ${d.tries[0]}`, tries: d.tries, max: 13 }],
    make(d, { w }) {
      const p = w.trim().split(/[\s,]+/)
      if (p.length !== 2 || p.some((x) => !/^[0-9]{1,5}$/.test(x))) throw new Error('Write two numbers of at most 5 digits, with a space between them.')
      const len = Math.max(p[0].length, p[1].length)
      const [a, b] = p.map((x) => x.padStart(len, '0'))
      const m = start('places', 'Partial orders', 'Place by place')
      const g = m.grid('g', [[...a], [...b]], { rowHeads: d.heads ?? ['a', 'b'] })
      m.step(`${a} against ${b}`, d.by === 'all' ? 'The numbers stand right under each other, with zeros in front of the shorter one. a is below b when no digit of a is larger.' : (d.why ?? 'The first place where the two differ decides; everything after it is ignored.'))
      if (d.by === 'all') {
        let bad = false
        for (let i = len - 1; i >= 0 && !bad; i--) {
          bad = a[i] > b[i]
          g.mark(0, i, bad ? 'error' : 'done').mark(1, i, bad ? 'error' : 'done')
          m.step(bad ? `${a[i]} > ${b[i]}: stop` : `${a[i]} ≤ ${b[i]}`, bad ? 'One place is enough to fail. The pair is not in the relation.' : i ? 'Fine here. Go on with the next place.' : 'This was the last place.')
        }
        m.step(bad ? `(${p[0]}, ${p[1]}) is not in the order` : `(${p[0]}, ${p[1]}) is in the order`, bad ? (Number(p[0]) <= Number(p[1]) ? `${p[0]} is the smaller number, but that does not matter here.` : `And ${[...b].some((x, i) => x > a[i]) ? `(${p[1]}, ${p[0]}) fails at another place, so the two cannot be compared` : 'the pair turned round is in the order'}.`) : 'Every digit is small enough.')
        return m.done()
      }
      const i = [...a].findIndex((x, k) => x !== b[k])
      for (let k = 0; k < (i < 0 ? len : i); k++) {
        g.mark(0, k, 'muted').mark(1, k, 'muted')
        m.step(`Place ${k + 1}: both have ${a[k]}`, 'Equal here, so this place says nothing.')
      }
      if (i < 0) return m.step('The two are equal', 'No place differs.').done()
      g.mark(0, i, 'current').mark(1, i, 'current')
      const under = d.low ? (a[i] === d.low ? 0 : 1) : a[i] < b[i] ? 0 : 1
      m.step(`Place ${i + 1} decides`, `${a[i]} against ${b[i]}: ${(d.heads ?? ['a', 'b'])[under]} is the smaller one. ${i < len - 1 ? 'The places after it do not count.' : ''}`)
      return m.done()
    },
  }),

  /** The reader keeps the edges of the Hasse diagram. */
  keep: view<{ kind?: Source['kind']; order: string; at?: Places; clue?: string }>({
    task(d) {
      const kind = d.kind ?? 'divides'
      const o: Order = read(kind, d.order)
      const at = d.at ?? levels(o.names, covers(o))
      const n = new Net(start('keep', 'Partial orders', 'What the edges say'), at)
      for (const [a, b] of strict(o)) n.join(a, b, between(o, a, b) === undefined ? {} : { bend: shortcut(at, a, b) })
      const right = covers(o).map(([a, b]) => n.edgeId(a, b)).sort().join(',')
      const tap: NetTap = { key: 'e', picture: n.picture(), pick: 'edges' }
      return {
        ask: 'Every pair of the order is drawn. Tap the edges that stay in the Hasse diagram.',
        clue: d.clue,
        tap,
        gaps: [],
        answer: { e: right },
        check({ e }) {
          const on = tapped(e ?? '')
          const wrong = strict(o).find(([a, b]) => on.has(n.edgeId(a, b)) && between(o, a, b) !== undefined)
          const miss = covers(o).find(([a, b]) => !on.has(n.edgeId(a, b)))
          if (!wrong && !miss) return { ok: true, say: `Right: ${covers(o).length} edges tell all ${strict(o).length} pairs.` }
          for (const [a, b] of strict(o)) n.markEdge(a, b, on.has(n.edgeId(a, b)) ? 'on' : null)
          const [a, b] = (wrong ?? miss)!
          n.markEdge(a, b, 'bad')
          if (wrong) {
            const c = between(o, a, b)!
            n.mark(c, 'now')
            n.step(`${a} to ${b} is a shortcut`, `${SAY[kind](a, c)} and ${SAY[kind](c, b)}. The path over ${c} already tells it.`)
          } else n.step(`${a} to ${b} must stay`, `No element stands between ${a} and ${b}, so no path tells this pair.`)
          return { ok: false, say: wrong ? `Not yet: ${a} to ${b} goes through ${between(o, a, b)}.` : `Not yet: something is lost without ${a} to ${b}.`, show: n.done() }
        },
      }
    },
  }),
}
