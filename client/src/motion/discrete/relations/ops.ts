/* Nexora Motion, discrete: joining relations, taking powers, closing them (chapter 4, lesson 2). */
import { view } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle, columns } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import type { NetColour } from '../net/picture.ts'
import { Both } from './board.ts'
import { compose, has, holds, list, pass, pairsOf, readPairs, readRel, reflexive, same, stopovers, symmetric, transitive, walk, type P2, type Rel } from './rel.ts'

const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

interface Joined { A: string[]; B: string[]; C: string[]; R: string[]; S: string[] }
function readSide(text: string, from: string[], to: string[], name: string): P2[] {
  const out = text.split(/[\s,]+/).filter(Boolean).map((w): P2 => {
    const a = from.find((x) => w.startsWith(x))
    const b = a === undefined ? undefined : w.slice(a.length).replace(/^[->]+/, '')
    if (a === undefined || !to.includes(b!)) throw new Error(`“${w}” is not a pair of ${name}. It starts in {${from.join(', ')}} and ends in {${to.join(', ')}}.`)
    return [a, b!]
  })
  if (!out.length) throw new Error(`Write at least one pair of ${name}.`)
  return [...new Map(out.map((p) => [p.join('>'), p])).values()]
}
/** First R from A to B, then S from B to C; the middle disappears at the end. */
export const composed = view<Joined>({
  controls: (d) => [
    { kind: 'text', key: 'R', label: `Your own R, such as ${d.A[0]}${d.B[0]}`, tries: d.R, max: 30 },
    { kind: 'text', key: 'S', label: `Your own S, such as ${d.B[0]}${d.C[0]}`, tries: d.S, max: 30 },
  ],
  make(d, i) {
    const [R, S] = [readSide(i.R, d.A, d.B, 'R'), readSide(i.S, d.B, d.C, 'S')]
    const m = motion({ id: 'relations-compose', eyebrow: 'Relations', title: 'Two arrows become one' })
    const [a, b, c] = [d.A.map((x) => `A${x}`), d.B.map((x) => `B${x}`), d.C.map((x) => `C${x}`)]
    const two = columns(b, c, 1)
    const at: Places = { ...columns(a, b, 1), ...Object.fromEntries(Object.entries(two).map(([k, [x, y]]) => [k, [x + 1, y] as [number, number]])) }
    const tall = Math.max(a.length, b.length, c.length)
    for (const col of [a, b, c]) col.forEach((k, j) => (at[k] = [at[k][0], j * 0.55 + ((tall - col.length) * 0.55) / 2]))
    const n = new Net(m, at, [...R.map(([x, y]): P2 => [`A${x}`, `B${y}`]), ...S.map(([x, y]): P2 => [`B${x}`, `C${y}`])], { directed: true })
    for (const k of [...a, ...b, ...c]) n.label(k, k.slice(1))
    const g = m.grid('joined', d.A.map(() => d.C.map(() => '0')), { title: 'S ∘ R', rowHeads: d.A, colHeads: d.C })
    g.s.dense = true
    n.step('First R, then S', 'R leads from the first column to the middle, S from the middle to the last. Which journeys go all the way?')
    const out: P2[] = []
    for (const x of d.A) {
      n.calm(true)
      d.A.forEach((_, r) => d.C.forEach((_, k) => g.mark(r, k, g.get(r, k) === '1' ? 'visited' : null)))
      const via = R.filter(([p]) => p === x).map(([, y]) => y)
      const ends = d.C.filter((z) => S.some(([p, q]) => via.includes(p) && q === z))
      n.mark(`A${x}`, 'now')
      for (const y of via) {
        n.markEdge(`A${x}`, `B${y}`, 'now').mark(`B${y}`, 'seen')
        for (const [p, z] of S) if (p === y) n.markEdge(`B${y}`, `C${z}`, 'now').mark(`C${z}`, 'on')
      }
      for (const z of ends) {
        out.push([x, z])
        g.set(d.A.indexOf(x), d.C.indexOf(z), '1').mark(d.A.indexOf(x), d.C.indexOf(z), ends.length > 1 ? 'focus' : 'active')
      }
      const twice = ends.some((z) => via.filter((y) => S.some(([p, q]) => p === y && q === z)).length > 1)
      n.step(`From ${x}: ${ends.length ? `to ${ends.join(' and ')}` : 'nowhere'}`, ends.length ? `Through ${via.join(' and ')}.${twice ? ' Two ways to the same end still make one pair.' : ' Each full journey is one pair.'}` : via.length ? `R leads to ${via.join(' and ')}, and there S has no arrow. No journey, no pair.` : `R has no arrow at ${x}.`)
    }
    n.calm(true)
    d.A.forEach((_, r) => d.C.forEach((_, k) => g.mark(r, k, g.get(r, k) === '1' ? 'visited' : null)))
    b.forEach((k) => n.remove(k))
    out.forEach(([x, z]) => n.join(`A${x}`, `C${z}`, { tone: 'on' }))
    n.step(`S ∘ R has ${many(out.length, 'pair')}`, out.length ? `${list(out, 8)}. The middle is forgotten; only start and end count.` : 'It is the empty relation.')
    return n.done()
  },
})

function readWalk(text: string): Record<string, string> {
  const g = readPairs(text, 8)
  for (const v of g.names) {
    const out = g.edges.filter(([a]) => a === v)
    if (out.length !== 1) throw new Error(`${v} has ${out.length ? `${out.length} arrows` : 'no arrow'} out of it. Here every element has exactly one.`)
  }
  return Object.fromEntries(g.edges.map(([a, b]) => [a, b]))
}
/** Each cycle a circle of its own, its tails standing outside; one big circle when that would collide. */
function places(next: Record<string, string>): Places {
  const names = Object.keys(next)
  const at: Places = {}
  let x = 0
  for (const { cycle } of walk(next).parts) {
    const r = cycle.length < 2 ? 0 : cycle.length === 2 ? 0.3 : 0.16 + cycle.length * 0.09
    Object.assign(at, circle(cycle, r, [x + r, 0]))
    const mid: [number, number] = [x + r, 0]
    let far = r
    for (let k = 0, on = [...cycle]; on.length && k < 8; k++) {
      const more = names.filter((v) => !at[v] && on.includes(next[v]))
      for (const v of more) {
        const [px, py] = at[next[v]]
        const l = Math.hypot(px - mid[0], py - mid[1])
        const [ux, uy] = l ? [(px - mid[0]) / l, (py - mid[1]) / l] : [0, 1]
        at[v] = [px + ux * 0.6, py + uy * 0.6]
        far = Math.max(far, Math.abs(at[v][0] - mid[0]))
      }
      on = more
    }
    x = mid[0] + far + 0.75
  }
  const clash = names.some((a, i) => names.slice(i + 1).some((b) => Math.hypot(at[a][0] - at[b][0], at[a][1] - at[b][1]) < 0.42))
  return clash ? circle(names) : at
}
export const walkers = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'r', label: 'Your own arrows, one out of each', tries: d.tries, max: 40 }],
  make(_, { r: text }) {
    const next = readWalk(text)
    const w = walk(next)
    if (w.parts.length > 3) throw new Error('Use at most three separate parts.')
    const m = motion({ id: 'relations-walk', eyebrow: 'Relations', title: 'When do the powers repeat?' })
    const n = new Net(m, places(next), Object.entries(next), { directed: true })
    const one = w.parts.length === 1
    const at = w.parts.map((p) => p.far)
    const sign = 'PQR'
    const show = () => {
      for (const v of Object.keys(next)) n.colour(v, null).tag(v, null)
      at.forEach((v, i) => n.colour(v, (i + 1) as NetColour).tag(v, sign[i]))
    }
    const lens = w.parts.map((p) => p.cycle.length)
    show()
    n.step(one ? 'One walker, one arrow per tick' : `${at.length} walkers, one arrow per tick`, `Rᵏ says where you are after k arrows. ${one ? 'P starts' : `${[...sign].slice(0, at.length).join(', ')} start`} as far from a cycle as possible, so when ${one ? 'P repeats' : 'all repeat'}, so does Rᵏ.`)
    const home = w.parts.map((p) => p.far)
    let marks: string[] = []
    const last = w.tail + w.period
    if (last > 60) throw new Error(`These cycles meet again only after ${w.period} ticks. Take shorter ones.`)
    for (let k = 1; k <= last; k++) {
      at.forEach((v, i) => (at[i] = next[v]))
      if (k === w.tail) marks = [...at]
      const base = w.tail ? marks : home
      const back = at.flatMap((v, i) => (k > w.tail && v === base[i] ? [sign[i]] : []))
      if (last > 10 && k > w.tail && !back.length) continue
      show()
      const all = k > w.tail && back.length === at.length
      n.step(all ? `Tick ${k}: ${one ? 'back again' : 'all back together'}` : k === w.tail ? `Tick ${k}: the tail is used up` : `Tick ${k}${back.length ? `: ${back.join(' and ')} ${back.length === 1 ? 'is' : 'are'} back` : ''}`, all ? `Every position is the one of tick ${w.tail}, so from here everything repeats: ${lens.length > 1 ? `the lcm of ${lens.join(' and ')} is` : 'the cycle has length'} ${w.period}.` : k <= w.tail ? (k === w.tail ? `Now everyone is on a cycle. Tick ${k} is the first position that comes back.` : 'Still on the tail. This position never comes back.') : back.length ? 'The others are elsewhere, so this is not yet a repeat.' : 'Everyone took one more arrow.')
    }
    n.step(w.period === 1 ? `R${sup(w.m)} = R${sup(w.n)}` : `Smallest m and n: R${sup(w.m)} = R${sup(w.n)}`, `${w.tail > 1 ? `The longest tail has ${w.tail} arrows, so m = ${w.tail}.` : 'Counting from R¹, m = 1.'} n = m + ${w.period} = ${w.n}.${w.tail ? '' : ` With R⁰ allowed, R⁰ = R${sup(w.period)} too.`}`)
    return n.done()
  },
})
const sup = (n: number) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')

/** The arrows of R, R², R³, … on the same dots until one comes back. */
export const powers = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'r', label: 'Your own pairs, such as ab bc cc', tries: d.tries, max: 40 }],
  make(_, { r: text }) {
    const r = readRel(text)
    const m = motion({ id: 'relations-powers', eyebrow: 'Relations', title: 'The powers of a relation' })
    const b = new Both(m, r.names).show(r)
    b.net.step(`R has ${many(pairsOf(r).length, 'pair')}`, 'One arrow is one step. R² will hold the pairs you can reach in exactly two steps.')
    const seen = [r]
    for (let k = 2; k < 14; k++) {
      const p = compose(seen.at(-1)!, r)
      b.calm().show(p).calm()
      const old = seen.findIndex((q) => same(p, q)) + 1
      const none = !pairsOf(p).length
      b.net.step(old ? `R${sup(k)} = R${sup(old)}` : `R${sup(k)} has ${many(pairsOf(p).length, 'pair')}`, `${none ? 'No journey is this long any more: the empty relation, and it stays empty.' : `Exactly ${k} steps: ${list(pairsOf(p), 5)}.`}${old ? ' From here the powers go round.' : ''}`)
      if (old || none) break
      seen.push(p)
    }
    return b.net.done()
  },
})

const KINDS = { r: 'Reflexive', s: 'Symmetric', t: 'Transitive', p: 'Pass by pass', rt: 'Reflexive, transitive', rst: 'Equivalence', ts: 'Transitive, then symmetric' } as const
type Close = keyof typeof KINDS
/** The same pairs closed in the way asked for, for the tests and the tasks. */
export function closeWith(r: Rel, kind: Close): Rel {
  for (const k of kind) r = k === 'r' ? reflexive(r) : k === 's' ? symmetric(r) : transitive(r)
  return r
}
export const closure = view<{ tries: string[]; kinds?: Close[] }>({
  controls: (d) => {
    const kinds = d.kinds ?? (['r', 's', 't', 'rst'] as Close[])
    return [
      { kind: 'text', key: 'r', label: 'Your own pairs, such as ab bc', tries: d.tries, max: 40 },
      ...(kinds.length > 1 ? [{ kind: 'choice' as const, key: 'k', label: 'Which closure', options: kinds.map((k): [string, string] => [k, KINDS[k]]) }] : []),
    ]
  },
  make(d, { r: text, k = d.kinds?.[0] ?? 'r' }) {
    const start = readRel(text)
    const kind = k as Close
    const m = motion({ id: 'relations-closure', eyebrow: 'Relations', title: 'The fewest new pairs' })
    const b = new Both(m, start.names).show(start)
    b.net.step(`Start with ${many(pairsOf(start).length, 'pair')}`, 'A closure keeps every pair and adds only pairs that are forced.')
    let r = start
    const grow = (next: Rel, title: string, text: string, via?: string) => {
      const fresh = pairsOf(next).filter((p) => !has(r, ...p))
      b.calm().put(fresh, 'now')
      if (via) {
        b.net.mark(via, 'now')
        for (const [x, y] of fresh) for (const p of [[x, via], [via, y]] as P2[]) if (has(r, ...p)) b.net.markEdge(...p, 'on')
      }
      b.net.step(title, text)
      if (via) b.net.mark(via, null)
      r = next
    }
    const fresh = (next: Rel) => pairsOf(next).filter((p) => !has(r, ...p))
    for (const step of kind) {
      if (step === 'r') grow(reflexive(r), `Reflexive: ${many(fresh(reflexive(r)).length, 'missing loop')}`, fresh(reflexive(r)).length ? 'Every element must be related to itself. No choice, no more than that.' : 'Every loop is there already.')
      if (step === 's') grow(symmetric(r), `Symmetric: ${many(fresh(symmetric(r)).length, 'way')} back`, fresh(symmetric(r)).length ? 'Every arrow gets its mirror image.' : 'Every arrow has its way back already.')
      if (step === 'p')
        for (let i = 1; ; i++) {
          const next = pass(r)
          const f = fresh(next)
          grow(next, f.length ? `Pass ${i}: ${many(f.length, 'shortcut')}` : `Pass ${i} finds nothing`, f.length ? `Joined from two arrows each: ${list(f, 5)}. New arrows can make new chains, so look again.` : 'Only now are you finished. One pass alone is not a proof.')
          if (!f.length) break
        }
      if (step === 't')
        for (const { via, added, now } of stopovers(r)) grow(now, `Stop over at ${via}: ${added.length ? `${added.length} new` : 'nothing new'}`, added.length ? `Whoever reaches ${via} also reaches what ${via} reaches: ${list(added, 5)}.` : `No journey through ${via} joins two elements that were not joined already.`, via)
    }
    b.calm()
    const total = pairsOf(r).length
    const lost = kind === 'ts' && !holds(r, 'transitive')
    b.net.step(`${total} pairs, ${total - pairsOf(start).length} of them new`, lost ? 'The ways back made new chains, and their shortcuts are missing. Add the ways back first, the shortcuts last.' : kind === 'rst' ? 'Loops, ways back, then shortcuts. In this order nothing that was done is undone.' : 'Every new pair was forced, so no smaller relation will do.')
    return b.net.done()
  },
})
