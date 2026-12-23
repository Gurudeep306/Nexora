/* Nexora Motion, discrete: lesson 3.2. Set expressions region by region, as rows of bits, and claims about all subsets. */
import { view } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { Net, type Places } from '../net/net.ts'
import { tapped, tapText, type NetTap } from '../net/picture.ts'
import { inside, parts, readSets, setText, type SetExpr } from '../setexpr.ts'
import { regions, Venn } from '../venn/venn.ts'

const WHY: Record<Exclude<SetExpr['op'], 'set'>, string> = {
  not: 'A complement keeps every region that was outside, and drops every region that was inside.',
  '∪': 'A union keeps a region that is in either side.',
  '∩': 'An intersection keeps a region only when both sides have it.',
  '−': 'A difference keeps what the first side has and the second has not.',
  '⊕': 'A symmetric difference keeps a region that exactly one side has.',
}
const where = (r: string, ids: string[]) => (r === '-' ? 'an element in none of the sets' : r.length === ids.length ? 'an element in all the sets' : `an element in ${[...r].join(' and ')} only`)
const fit = (s: string, most = 60) => (s.length > most ? `${s.slice(0, most - 1)}…` : s)

/** The steps of one expression, from the inside out. */
export function shadeLesson(x: SetExpr, names: Record<string, string>) {
  const ids = Object.keys(names)
  const m = motion({ id: 'sets-shade', eyebrow: 'Sets', title: setText(x) })
  const v = new Venn(m, names)
  const all = regions(ids)
  v.step(fit(setText(x)), `${all.length} regions: one for each way to be in or out of ${ids.length} sets. We ask which of them the expression keeps.`)
  const todo = parts(x)
  if (!todo.length) todo.push(x)
  todo.forEach((p, i) => {
    const keep = all.filter((r) => inside(p, r))
    const end = i === todo.length - 1
    v.clear().shade(keep, end ? 'on' : 'now')
    const n = keep.length === all.length ? 'All regions are kept.' : keep.length === 0 ? 'No region is left: this is the empty set.' : `${keep.length} of ${all.length} regions ${keep.length === 1 ? 'is' : 'are'} kept.`
    v.step(fit(end ? `The answer: ${setText(p)}` : `First ${setText(p)}`), `${p.op === 'set' ? 'The whole circle, with everything it shares.' : WHY[p.op]} ${n}`)
  })
  return v.done()
}

/** An expression shaded from the inside out; the reader types any other. */
export const shade = view<{ names?: Record<string, string>; tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'e', label: "Your own, such as (A ∪ B) − C'", tries: d.tries, max: 40 }],
  make(d, { e }) {
    const names = d.names ?? { A: 'A', B: 'B', C: 'C' }
    return shadeLesson(readSets(e, Object.keys(names).join('')), names)
  },
})

/** Two expressions on one picture: X and Y write their letter into every region they keep. */
export const equal = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'e', label: 'Your own, such as A − B = B − A', tries: d.tries, max: 64 }],
  make(_, { e }) {
    const two = e.split('=')
    if (two.length !== 2) throw new Error('Write two expressions with one = between them.')
    const names = /C/.test(e) ? 'ABC' : 'AB'
    const [X, Y] = two.map((t) => readSets(t, names))
    const ids = [...names]
    const all = regions(ids)
    const [kx, ky] = [X, Y].map((x) => all.filter((r) => inside(x, r)))
    const m = motion({ id: 'sets-equal', eyebrow: 'Sets', title: 'Are the two sides equal?' })
    const v = new Venn(m, Object.fromEntries(ids.map((i) => [i, i])))
    const list = (rs: string[]) => (rs.length === all.length ? 'every region' : rs.length ? rs.map((r) => (r === '-' ? 'outside' : r)).join(', ') : 'no region')
    for (const r of kx) v.text(r, 'X')
    v.shade(kx, 'now')
    v.step(fit(`X = ${setText(X)}`), `Shade the first side and write X into what it keeps: ${list(kx)}.`)
    for (const r of ky) v.text(r, kx.includes(r) ? 'XY' : 'Y')
    v.clear().shade(ky, 'now')
    v.step(fit(`Y = ${setText(Y)}`), `Shade the second side on the same picture and write Y into it: ${list(ky)}.`)
    const [ox, oy] = [kx.filter((r) => !ky.includes(r)), ky.filter((r) => !kx.includes(r))]
    v.clear().shade(kx.filter((r) => ky.includes(r)), 'ok').shade([...ox, ...oy], 'bad')
    if (!ox.length && !oy.length) v.step('No region has one letter alone: X = Y', 'Every element lies in one region, and no region tells the two sides apart. So they are equal for all sets.')
    else {
      const w = ox[0] ?? oy[0]
      const how = !ox.length ? 'X ⊆ Y holds, Y ⊆ X can fail' : !oy.length ? 'Y ⊆ X holds, X ⊆ Y can fail' : 'neither side contains the other'
      v.step('A letter alone: not equal in general', `Put ${where(w, ids)}: it is in ${ox.length ? 'X, not in Y' : 'Y, not in X'}. Here ${how}.`)
    }
    return v.done()
  },
})

/** The reader taps the regions an expression keeps. */
export const pick = view<{ expr: string; clue?: string }>({
  task(d) {
    const names = /C/.test(d.expr) ? 'ABC' : 'AB'
    const x = readSets(d.expr, names)
    const all = regions([...names])
    const at: Places = names === 'ABC' ? { A: [0, 0], AB: [0.75, 0], B: [1.5, 0], AC: [0.3, 0.62], ABC: [0.75, 0.62], BC: [1.2, 0.62], C: [0.75, 1.24], '-': [0, 1.24] } : { A: [0, 0], AB: [0.75, 0], B: [1.5, 0], '-': [0, 0.6] }
    const n = new Net(motion({ id: 'sets-pick', eyebrow: '', title: '' }), at)
    n.label('-', 'none')
    const keep = all.filter((r) => inside(x, r))
    const tap: NetTap = { key: 'r', picture: n.picture(), pick: 'nodes' }
    return {
      ask: `Tap every region that ${setText(x)} keeps. AB means: in A and in B${names === 'ABC' ? ', not in C' : ''}. “none” is outside all sets.`,
      clue: d.clue,
      tap,
      gaps: [],
      answer: { r: tapText(new Map(keep.map((r) => [r, 1])), false) },
      check({ r }) {
        const on = tapped(r ?? '')
        const bad = all.find((q) => on.has(q) !== keep.includes(q))
        if (!bad) return { ok: true, say: `Right: ${keep.length} of ${all.length} regions, and any expression with the same regions is equal to this one.` }
        return { ok: false, say: `Look at ${bad === '-' ? 'the outside' : `region ${bad}`}: ${where(bad, [...names])} ${keep.includes(bad) ? 'is in the set' : 'is not in the set'}. Watch the shading.`, show: shadeLesson(x, Object.fromEntries([...names].map((i) => [i, i]))) }
      },
    }
  },
})

/* ── Rows of bits ────────────────────────────────────────────────────────── */

const OPS: Record<string, { name: string; f: (a: boolean, b: boolean) => boolean; why: string }> = {
  '⊕': { name: '⊕ (exactly one)', f: (a, b) => a !== b, why: 'Equal bits cancel, different bits give 1. It is addition without a carry.' },
  '∩': { name: '∩ (and)', f: (a, b) => a && b, why: 'The result has 1 only where every row has 1.' },
  '∪': { name: '∪ (or)', f: (a, b) => a || b, why: 'The result has 1 where some row has 1.' },
  '−': { name: '− (but not)', f: (a, b) => a && !b, why: 'The result keeps a 1 of the first row only where the other has 0.' },
}
export const bits = view<{ tries: string[]; ops: string[] }>({
  problems: (d) => d.ops.filter((o) => !OPS[o]).map((o) => `there is no operation “${o}”`),
  controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own rows, such as 1100 1010', tries: d.tries, max: 35 }, ...(d.ops.length > 1 ? [{ kind: 'choice' as const, key: 'op', label: 'Operation', options: d.ops.map((o): [string, string] => [o, OPS[o].name]) }] : [])],
  make(d, { w, op = d.ops[0] }) {
    const rows = w.trim().split(/\s+/)
    if (rows.length < 2 || rows.length > 4 || rows.some((r) => !/^[01]+$/.test(r))) throw new Error('Write 2 to 4 rows of 0 and 1 with a space between them.')
    const n = rows[0].length
    if (n > 6 || rows.some((r) => r.length !== n)) throw new Error('Give every row the same length, at most 6 bits.')
    const o = OPS[op]
    const names = [...'XYZW'].slice(0, rows.length)
    const m = motion({ id: 'sets-bits', eyebrow: 'Sets', title: `${names.join(` ${op} `)}, bit by bit` })
    const g = m.grid('b', [...rows.map((r) => [...r]), Array<string>(n).fill('')], { rowHeads: [...names, '='], colHeads: Array.from({ length: n }, (_, i) => `${i}`) })
    g.s.dense = true
    const set = (r: string) => (r.includes('1') ? `{${[...r].flatMap((b, i) => (b === '1' ? [i] : [])).join(', ')}}` : '∅')
    m.step('One column for each element', `A 1 in column i says that i is in the set. ${names.map((x, i) => `${x} = ${set(rows[i])}`).join(', ')}.`)
    let out = ''
    for (let i = 0; i < n; i++) {
      const col = rows.map((r) => r[i] === '1')
      const v = col.slice(1).reduce(o.f, col[0])
      out += v ? 1 : 0
      m.calm()
      rows.forEach((_, r) => g.mark(r, i, 'active'))
      g.set(rows.length, i, v ? '1' : '0').mark(rows.length, i, v ? 'done' : 'focus')
      const ones = col.filter(Boolean).length
      m.step(`Element ${i}: ${col.map(Number).join(` ${op} `)} = ${Number(v)}`, op === '⊕' ? `${i} is in ${ones} of the ${rows.length} sets. ${ones % 2 ? 'An odd number of 1s leaves a 1.' : 'An even number of 1s cancels.'}` : o.why)
    }
    m.calm()
    m.step(`${names.join(` ${op} `)} = ${out.includes('1') ? set(out) : '∅'}`, op === '⊕' ? `The result keeps exactly the elements that lie in an odd number of the sets${rows.length === 2 ? ': in one of the two, not in both' : ''}.` : o.why)
    return m.done()
  },
})

/* ── Claims about all subsets ────────────────────────────────────────────── */

type Side = { size: true; of: SetExpr[]; sign: number[] } | { size: false; of: [SetExpr] }
interface Claim {
  l: Side
  r: Side
  op: '=' | '⊆' | '≤' | '<'
  vars: string[]
}
export function readClaim(text: string): Claim {
  const m = /^(.+?)(⊆|≤|<=|<|=)(.+)$/.exec(text.replace(/\s/g, ''))
  if (!m) throw new Error('Write a claim with =, ⊆, ≤ or <, such as X − Y = Y − X.')
  const side = (t: string): Side => {
    if (!t.includes('|')) return { size: false, of: [readSets(t, 'XY')] }
    const terms = [...t.replace(/^\|/, '+|').matchAll(/([+−-])\|([^|]+)\|/g)]
    if (terms.map((x) => x[0]).join('') !== t.replace(/^\|/, '+|')) throw new Error('Write sizes as |X|, |X| + |Y| or |X| − |Y|.')
    return { size: true, of: terms.map((x) => readSets(x[2], 'XY')), sign: terms.map((x) => (x[1] === '+' ? 1 : -1)) }
  }
  const [l, r] = [side(m[1]), side(m[3])]
  const op = (m[2] === '<=' ? '≤' : m[2]) as Claim['op']
  if (l.size !== r.size) throw new Error('One side is a set and the other a size. Compare like with like.')
  if (l.size ? op === '⊆' : op === '≤' || op === '<') throw new Error(l.size ? 'Sizes are compared with =, ≤ or <.' : 'Sets are compared with = or ⊆.')
  return { l, r, op, vars: ['X', 'Y'].filter((v) => text.includes(v)) }
}
const work = (e: SetExpr, x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => i).reduce((s, i) => s | (inside(e, `${(x >> i) & 1 ? 'X' : ''}${(y >> i) & 1 ? 'Y' : ''}`) ? 1 << i : 0), 0)
const count = (s: number) => s.toString(2).replace(/0/g, '').length
/** Both sides as numbers: a bit set, or a size. */
export const sides = (c: Claim, x: number, y: number, n: number) => [c.l, c.r].map((s) => (s.size ? s.of.reduce((t, e, i) => t + s.sign[i] * count(work(e, x, y, n)), 0) : work(s.of[0], x, y, n)))
export function holds(c: Claim, x: number, y: number, n: number) {
  const [l, r] = sides(c, x, y, n)
  return c.op === '=' ? l === r : c.op === '⊆' ? (l & ~r) === 0 : c.op === '≤' ? l <= r : l < r
}

const N = 3
export const claims = view<{ tries: string[]; ways: ('all' | 'some')[] }>({
  controls: (d) => [
    { kind: 'text', key: 'c', label: 'Your own claim, such as X − Y = Y − X', tries: d.tries, max: 34 },
    ...(d.ways.length > 1 ? [{ kind: 'choice' as const, key: 'way', label: 'Claimed for', options: d.ways.map((w): [string, string] => [w, w === 'all' ? 'for all subsets' : 'for some subsets']) }] : []),
  ],
  make(d, { c: text, way = d.ways[0] }) {
    const c = readClaim(text)
    const every = [...Array(2 ** N).keys()].sort((a, b) => count(a) - count(b) || a - b)
    const name = (s: number) => [1, 2, 3].filter((_, i) => (s >> i) & 1).join('') || '∅'
    const at: Places = {}
    for (let k = 0; k <= N; k++) {
      const r = every.filter((s) => count(s) === k)
      r.forEach((s, i) => (at[name(s)] = [(i - (r.length - 1) / 2) * 0.8, k * 0.56]))
    }
    const m = motion({ id: 'sets-claims', eyebrow: 'Sets', title: text })
    const n = new Net(m, at)
    const t = m.table('t', ['', 'Value'], [])
    t.s.tight = true
    const rows = [...c.vars, 'one side', 'other side'].map((v) => t.add([v, '']))
    const two = c.vars.length === 2
    n.step(`The ${every.length} subsets of {1, 2, 3}, by size`, `Claim: ${text}, ${way === 'all' ? `for all ${c.vars.join(' and ')}. One case where it fails is enough to refuse it.` : `for some ${c.vars.join(' and ')}. One case where it holds is enough.`}`)
    const cases = every.flatMap((x) => (two ? every : [0]).map((y): [number, number] => [x, y])).sort((p, q) => count(p[0]) + count(p[1]) - count(q[0]) - count(q[1]))
    const write = (s: Side, v: number) => (s.size ? `${v}`.replace('-', '−') : name(v))
    const put = ([x, y]: [number, number], tone: 'ok' | 'bad' | 'now') => {
      n.calm(true).mark(name(x), tone)
      if (two && y !== x) n.mark(name(y), 'on')
      const [l, r] = sides(c, x, y, N)
      const val = [name(x), ...(two ? [name(y)] : []), write(c.l, l), write(c.r, r)]
      rows.forEach((row, i) => t.set(row, 1, val[i]))
      return `X = ${name(x)}${two ? `, Y = ${name(y)}` : ''}`
    }
    const want = way === 'all' ? (p: [number, number]) => !holds(c, p[0], p[1], N) : (p: [number, number]) => holds(c, p[0], p[1], N)
    const found = cases.find(want)
    const easy = cases.find((p) => !want(p) && (p[0] !== 0 || !two))
    if (easy) {
      const s = put(easy, 'now')
      n.step(`Try ${s}: it ${way === 'all' ? 'holds' : 'fails'}`, way === 'all' ? 'One good case proves nothing about all of them. Look for one that breaks it: ∅, the whole set, two sets that share nothing.' : 'One bad case does not refuse “some”. Go on looking.')
    }
    if (found) {
      const s = put(found, way === 'all' ? 'bad' : 'ok')
      n.step(way === 'all' ? `${s} breaks it: the claim is false` : `${s} works: the claim is true`, way === 'all' ? 'The two sides differ here. A single counterexample settles “for all”.' : 'A single example settles “for some”.')
    } else {
      n.calm(true).mark(every.map(name), way === 'all' ? 'ok' : 'seen')
      const say = `all ${cases.length} ${two ? 'pairs' : 'subsets'}`
      n.step(way === 'all' ? `It holds for ${say}` : `It fails for ${say}`, way === 'all' ? 'No counterexample with 3 elements. For a proof about every set, show that both sides keep the same regions.' : 'With 3 elements no case works. Ask what stops it: there are not enough elements, or the sizes never fit.')
    }
    return n.done()
  },
})
