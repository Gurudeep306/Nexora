/* Nexora Motion, discrete: lesson 4 of chapter 6: distributive, complemented and Boolean lattices, and the tasks that tap elements. */
import { view, type Views } from '../../compiler/view.ts'
import { levels } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { drawn, few, orderControl, orderOf, start, type Source } from './draw.ts'
import { above, below, comparable, complements, covers, join, list, longest, maximal, meet, minimal, noLattice, read, twins, widest, type Kind, type Order } from './order.ts'

/** A small number written as a power: 3 becomes ³. */
const sup = (n: number) => [...String(n)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('')

const lattice = (o: Order) => {
  const bad = noLattice(o)
  if (bad) throw new Error(`${list(bad)} have no ${join(o, ...bad) === undefined ? 'join' : 'meet'}, so this is not a lattice.`)
  return o
}
type Want = 'minimal' | 'maximal' | 'upper' | 'lower' | 'antichain' | 'chain' | 'nojoin' | 'complements' | 'five'

export const special: Views = {
  /** An element with two partners that give the same meet and the same join. */
  twins: view<Source & { x?: string }>({
    controls: (d) => [orderControl(d)],
    make(d, i) {
      const o = lattice(orderOf(d, i))
      const t = twins(o)
      const m = start('twins', 'Special lattices', 'Do two partners look the same?')
      const n = drawn(m, o, d.at)
      const x = t?.x ?? o.names.find((v) => o.names.filter((w) => !comparable(o, v, w)).length > 0) ?? o.names[0]
      const T = m.table('t', ['partner', 'meet', 'join'], [])
      n.mark(x, 'on')
      n.step(`Take one element: ${x}`, 'Pair it with every other element and write down the meet and the join. In a distributive lattice no two partners give the same two results.')
      const rows = new Map<string, string>()
      const mates = o.names.filter((y) => y !== x).sort((a, b) => Number(comparable(o, x, a)) - Number(comparable(o, x, b)))
      for (const y of mates.slice(0, 6)) rows.set(y, T.add([y, meet(o, x, y)!, join(o, x, y)!]))
      n.mark(mates, 'seen')
      n.step(`${x} with its partners`, comparable(o, x, mates[0]) ? 'Every partner can be compared, so each gives a different pair of results.' : 'Partners that can be compared with it give themselves as one of the results, so they never look alike. The others are the ones to watch.')
      n.calm()
      if (t) {
        for (const r of [t.y, t.z]) if (rows.has(r)) T.mark(rows.get(r)!, 'error')
        n.mark([t.y, t.z], 'bad')
        n.step(`${t.y} and ${t.z} give the same`, `Both meet ${x} in ${t.low} and join it in ${t.high}. The distributive law would force ${t.y} = ${t.z}. So the lattice is not distributive.`)
        const five = [t.low, t.x, t.y, t.z, t.high]
        const five5 = comparable(o, t.y, t.z)
        n.calm(true).mark(five, 'on').mark(o.names.filter((v) => !five.includes(v)), 'gone')
        n.step(`Inside sits a ${five5 ? 'pentagon' : 'diamond'}`, five5 ? `${t.y} and ${t.z} are on one side, ${x} alone on the other. Every lattice that is not distributive holds a pentagon or a diamond.` : `${list([x, t.y, t.z])} stand side by side, and any two of them give ${t.low} and ${t.high}.`)
      } else n.step('No two partners look the same', `This is true for ${x} and, checked in the same way, for every other element. So the lattice is distributive.`)
      return n.done()
    },
  }),

  /** Which partners reach the top and the bottom? */
  partners: view<Source & { of: string[] }>({
    controls: (d) => [...(d.tries.length > 1 ? [orderControl(d)] : []), { kind: 'text', key: 'x', label: 'Another element', tries: d.of, max: 5 }],
    make(d, i) {
      const o = lattice(orderOf(d, { o: i.o ?? d.tries[0] }, 10))
      const x = i.x.trim()
      if (!o.names.includes(x)) throw new Error(`${x || 'That'} is not in the drawing. Choose from ${o.names.join(', ')}.`)
      const [low, high] = [minimal(o)[0], maximal(o)[0]]
      const n = drawn(start('partners', 'Special lattices', 'Join to the top, meet at the bottom'), o, d.at)
      n.mark(x, 'on').mark([low, high].filter((v) => v !== x), 'seen')
      n.step(`Which y is a complement of ${x}?`, `It must join ${x} at the top ${high} and meet it at the bottom ${low}. Both, not one of them.`)
      const right = complements(o, x)
      if (x === low || x === high) {
        n.mark(right, 'ok')
        n.step(`${low} and ${high} are complements`, 'Bottom and top always belong together, and neither has another complement.')
        return n.done()
      }
      const no = o.names.filter((y) => y !== x && comparable(o, x, y))
      n.calm().mark(no, 'gone')
      n.step(`${few(no)} drop out at once`, `They can be compared with ${x}. Then ${x} itself is the join or the meet, and ${x} is neither top nor bottom.`)
      for (const y of o.names.filter((v) => !comparable(o, x, v))) {
        const [j, k] = [join(o, x, y)!, meet(o, x, y)!]
        const ok = j === high && k === low
        n.calm().mark(y, ok ? 'ok' : 'bad').tag(y, ok ? '✓' : '✗')
        n.step(`${y}: join ${j}, meet ${k}`, ok ? `Top and bottom are both reached, so ${y} is a complement.` : `The ${j !== high ? `join stops at ${j}, below the top` : `meet stops at ${k}, above the bottom`}. Not a complement.`)
      }
      n.calm()
      n.mark(right, 'ok')
      n.step(right.length ? `${x} has ${right.length} ${right.length === 1 ? 'complement' : 'complements'}` : `${x} has no complement`, right.length > 1 ? `${list(right)}. Two complements are possible only when the lattice is not distributive.` : right.length ? `Only ${right[0]}.` : 'So this lattice is not complemented: one element without a partner is enough.')
      return n.done()
    },
  }),

  /** The divisors of n: a Boolean algebra, or a prime that comes twice. */
  divisors: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'n', label: 'Your own number, such as 30', tries: d.tries, max: 3 }],
    make(_, { n: text }) {
      const N = Number(text)
      if (!Number.isInteger(N) || N < 2) throw new Error('Write a whole number from 2.')
      const ds = Array.from({ length: N }, (_, i) => i + 1).filter((x) => N % x === 0)
      if (ds.length > 12) throw new Error(`${N} has ${ds.length} divisors, too many for this drawing. Choose a number with at most 12.`)
      const o = read('divides', ds.join(' '), 12)
      const n = drawn(start('divisors', 'Special lattices', `The divisors of ${N}`), o)
      const primes = covers(o).filter(([a]) => a === '1').map(([, b]) => +b)
      const twice = primes.find((p) => N % (p * p) === 0)
      n.step(`${ds.length} divisors`, 'The join is the lcm, the meet is the gcd. This lattice is always distributive, so only complements are in question.')
      n.mark(primes.map(String), 'on')
      n.step(`${primes.length} ${primes.length === 1 ? 'element' : 'elements'} right above 1: ${list(primes.map(String))}`, `These are the primes. A Boolean algebra with ${primes.length} of them has 2${sup(primes.length)} = ${2 ** primes.length} elements${2 ** primes.length === ds.length ? ', and so many there are.' : `, but here are ${ds.length}.`}`)
      n.calm(true)
      if (twice) {
        const [d, e] = [`${twice}`, `${N / twice}`]
        n.mark(d, 'bad').mark(o.names.filter((y) => comparable(o, d, y) && y !== d), 'gone')
        n.step(`${d} has no complement`, `${twice} × ${twice} divides ${N}. To reach ${N} the partner needs every factor ${twice}, so it shares ${twice} with ${d}${d === e ? '' : ` (as ${e} does)`} and the gcd is not 1.`)
        n.calm(true)
        n.step('Not a Boolean algebra', `${N} can be divided by the square ${twice * twice}. One element without a complement is enough.`)
        return n.done()
      }
      const mate = `${N / primes[0]}`
      n.mark([`${primes[0]}`, mate], 'ok')
      n.step(`The complement of d is ${N} ÷ d`, `${primes[0]} and ${mate}: no prime is in both, and together they have all. So the gcd is 1 and the lcm is ${N}.`)
      n.calm(true)
      for (const d of ds) n.label(`${d}`, primes.map((p, i) => (d % p === 0 ? 'abc'[i] : '')).join('') || '∅')
      n.step(`The same picture as the subsets of ${primes.length} things`, `Write a letter for each prime: ${primes.map((p, i) => `${'abc'[i]} for ${p}`).join(', ')}. Dividing becomes being inside. A Boolean algebra.`)
      return n.done()
    },
  }),

  /** Subsets, rows of bits, divisors: one drawing under three names. */
  cube: view<object>({
    controls: () => [{ kind: 'number', key: 'k', label: 'Size of the set', min: 1, max: 3, value: 3 }],
    make(_, { k: text }) {
      const k = Number(text)
      const codes = Array.from({ length: 2 ** k }, (_, i) => i.toString(2).padStart(k, '0')).sort((a, b) => ones(a) - ones(b) || (a > b ? -1 : 1))
      const cov = codes.flatMap((a) => codes.filter((b) => ones(b) === ones(a) + 1 && [...a].every((c, i) => c <= b[i])).map((b): [string, string] => [a, b]))
      const n = new Net(start('cube', 'Special lattices', 'One lattice, three names'), levels(codes, cov), cov)
      const name = (f: (c: string) => string) => codes.forEach((c) => n.label(c, f(c)))
      name((c) => [...c].map((b, i) => (b === '1' ? 'abc'[i] : '')).join('') || '∅')
      n.step(`Subsets of {${'abc'.slice(0, k).split('').join(', ')}}, by ⊆`, `${2 ** k} sets. An edge adds one member, so ${k} ${k === 1 ? 'edge leads' : 'edges lead'} up from ∅, and there are ${k} × 2${sup(k - 1)} = ${cov.length} edges.`)
      name((c) => c)
      n.step('Functions to {0, 1}, by ≤ at every place', 'Write 1 where a member is in the set and 0 where it is not. A smaller set has a 1 in fewer places. No dot moves.')
      const [one, two] = [codes[1], codes[codes.length - 2]]
      if (k > 1) {
        n.mark([one, two], 'now').mark([codes[0], codes[codes.length - 1]], 'ok')
        n.step(`${one} and ${two}: turn every bit`, 'The meet takes the smaller bit at each place, the join the larger. Turned bits meet in all zeros and join in all ones: a complement.')
        n.calm(true)
      }
      const P = [2, 3, 5]
      name((c) => `${[...c].reduce((p, b, i) => p * (b === '1' ? P[i] : 1), 1)}`)
      n.step(`Divisors of ${P.slice(0, k).reduce((a, b) => a * b, 1)}, by “divides”`, `One prime for each member. The same picture a third time: every finite Boolean algebra looks like the subsets of some set, so its size is a power of 2.`)
      return n.done()
    },
  }),

  /** The reader taps elements; every right answer is accepted, a wrong one is shown why. */
  pick: view<{ kind?: Kind; order: string; at?: Places; want: Want; of?: string[]; clue?: string }>({
    task(d) {
      const o = read(d.kind ?? 'pairs', d.order, 10)
      const of = d.of ?? [o.names[0]]
      const n = drawn(start('pick', 'Partial orders', 'What went wrong'), o, d.at)
      const tap: NetTap = { key: 'v', picture: n.picture(), pick: 'nodes' }
      const same = (want: string[], what: string) => (on: string[]): Say => {
        const extra = on.find((x) => !want.includes(x))
        const miss = want.find((x) => !on.includes(x))
        return extra ? [`${extra} is not ${what}.`, [extra]] : miss ? ['Something is still missing.', []] : null
      }
      type Say = [string, string[]] | null
      const t = twins(noLattice(o) ? { names: [], up: {} } : o)
      const TASKS: Record<Want, { ask: string; answer: string[]; test: (on: string[]) => Say }> = {
        minimal: { ask: 'Tap every minimal element.', answer: minimal(o), test: same(minimal(o), 'minimal: something is below it') },
        maximal: { ask: 'Tap every maximal element.', answer: maximal(o), test: same(maximal(o), 'maximal: something is above it') },
        upper: { ask: `Tap every upper bound of ${list(of)}.`, answer: above(o, of), test: same(above(o, of), 'above all of them') },
        lower: { ask: `Tap every lower bound of ${list(of)}.`, answer: below(o, of), test: same(below(o, of), 'below all of them') },
        complements: { ask: `Tap every complement of ${of[0]}.`, answer: complements(o, of[0]), test: same(complements(o, of[0]), `a complement: it does not reach both ends with ${of[0]}`) },
        antichain: {
          ask: 'Tap a largest antichain: as many elements as you can, no two of them comparable.',
          answer: widest(o),
          test: (on) => {
            const p = on.flatMap((a, i) => on.slice(i + 1).filter((b) => comparable(o, a, b)).map((b) => [a, b]))[0]
            return p ? [`${p[0]} and ${p[1]} can be compared.`, p] : on.length < widest(o).length ? ['No two can be compared, but a larger one exists.', []] : null
          },
        },
        chain: {
          ask: 'Tap a longest chain: as many elements as you can, any two of them comparable.',
          answer: longest(o),
          test: (on) => {
            const p = on.flatMap((a, i) => on.slice(i + 1).filter((b) => !comparable(o, a, b)).map((b) => [a, b]))[0]
            return p ? [`${p[0]} and ${p[1]} cannot be compared.`, p] : on.length < longest(o).length ? ['This is a chain, but a longer one exists.', []] : null
          },
        },
        nojoin: {
          ask: 'This is not a lattice. Tap two elements that have no join, or no meet.',
          answer: noLattice(o) ?? [],
          test: (on) => {
            if (on.length !== 2) return ['Tap exactly two elements.', []]
            const [a, b] = on
            const [j, k] = [join(o, a, b), meet(o, a, b)]
            return j !== undefined && k !== undefined ? [`${a} and ${b} have the join ${j} and the meet ${k}.`, [j, k]] : null
          },
        },
        five: {
          ask: 'This lattice is not distributive. Tap the five elements of a pentagon or a diamond in it.',
          answer: t ? [t.low, t.x, t.y, t.z, t.high] : [],
          test: (on) => {
            if (on.length !== 5) return ['Tap exactly five elements.', []]
            const out = on.flatMap((a) => on.flatMap((b) => [join(o, a, b)!, meet(o, a, b)!])).find((x) => !on.includes(x))
            if (out) return [`Two of them join or meet in ${out}, which you did not tap.`, [out]]
            const s = { names: on, up: Object.fromEntries(on.map((a) => [a, new Set(on.filter((b) => o.up[a].has(b)))])) }
            return twins(s) ? null : ['These five are closed, but they are distributive: neither a pentagon nor a diamond.', []]
          },
        },
      }
      const { ask, answer, test } = TASKS[d.want]
      return {
        ask,
        clue: d.clue,
        tap,
        gaps: [],
        answer: { v: [...answer].sort().join(',') },
        check({ v }) {
          const on = [...tapped(v ?? '').keys()]
          if (!on.length) return { ok: false, say: 'Tap the elements in the drawing.' }
          const bad = test(on)
          if (!bad) return { ok: true, say: `Right: ${list(o.names.filter((x) => on.includes(x)))}.` }
          n.calm(true).mark(on, 'on')
          if (bad[1].length) n.mark(bad[1], 'bad')
          n.step('Look here', bad[0])
          return { ok: false, say: `Not yet. ${bad[0]}`, ...(bad[1].length ? { show: n.done() } : {}) }
        },
      }
    },
    problems: (d) => (d.want === 'nojoin' && !noLattice(read(d.kind ?? 'pairs', d.order, 10)) ? ['every pair has a join and a meet'] : []),
  }),
}
const ones = (c: string) => [...c].filter((b) => b === '1').length
