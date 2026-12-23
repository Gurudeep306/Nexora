/* Nexora Motion, discrete: lesson 5.1. One-one, onto, the inverse, sizes, and functions given by their own values. */
import { view } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { circle, columns } from '../graph.ts'
import { Net, type Pair, type Places } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { hits, isFunction, oneOne, onto, outs, readArrows, type Arrows } from './arrows.ts'

/* ── Arrows land on targets ──────────────────────────────────────────────── */

/** Names on the two sides may be the same (a function from a set to itself), so the drawing keeps its own ids. */
const L = (x: string) => `l.${x}`
const R = (y: string) => `r.${y}`
export function twoColumns(m: ReturnType<typeof motion>, f: Arrows, gap = 1.7) {
  const n = new Net(m, columns(f.from.map(L), f.to.map(R), gap), [], { directed: true })
  f.from.forEach((x) => n.label(L(x), x))
  f.to.forEach((y) => n.label(R(y), y))
  return n
}
const list = (xs: string[]) => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

function verdictSteps(n: Net, f: Arrows) {
  const twice = f.to.filter((y) => hits(f, y).length > 1)
  n.calm(true)
  if (twice.length) {
    n.mark(R(twice[0]), 'bad')
    hits(f, twice[0]).forEach((x) => n.markEdge(L(x), R(twice[0]), 'bad'))
    n.step(`Not one-one: ${twice[0]} is hit ${hits(f, twice[0]).length} times`, `${list(hits(f, twice[0]))} have the same image. One such target is enough.`)
  } else {
    n.mark(f.to.filter((y) => hits(f, y).length).map(R), 'ok')
    n.step('One-one: no target is hit twice', 'Different inputs have different images.')
  }
  const empty = f.to.filter((y) => !hits(f, y).length)
  n.calm(true)
  if (empty.length) n.mark(empty.map(R), 'bad').step(`Not onto: ${list(empty)} ${empty.length === 1 ? 'is' : 'are'} never hit`, 'Onto means that every target has at least one arrow. One empty target is enough to refuse it.')
  else n.mark(f.to.map(R), 'ok').step('Onto: every target is hit', 'Nothing on the target side is left over.')
  const [a, b] = [!twice.length, !empty.length]
  n.calm(true)
  n.step(a && b ? 'Both: a bijection' : a ? 'One-one, not onto' : b ? 'Onto, not one-one' : 'Neither', `${f.from.length} inputs, ${f.to.length} targets. ${a && b ? 'Every target has exactly one arrow, so the arrows can be turned round.' : 'Two separate questions: one-one looks for a target hit twice, onto for a target never hit.'}`)
}

export const land = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'f', label: 'Your own, such as a1 b2 c2 | 1 2 3', tries: d.tries, max: 40 }],
  make(_, { f: text }) {
    const f = readArrows(text)
    const m = motion({ id: 'functions-land', eyebrow: 'Functions', title: 'One-one? Onto?' })
    const n = twoColumns(m, f)
    n.step(`${f.from.length} inputs, ${f.to.length} targets`, 'Each input sends out one arrow. The targets are all the values the function is allowed to take.')
    for (const x of f.from) {
      n.calm(true)
      const to = outs(f, x)
      to.forEach((y) => n.join(L(x), R(y), { tone: 'now' }).mark(R(y), 'now'))
      if (to.length !== 1) {
        n.mark(L(x), 'bad')
        n.step(`Not a function: ${x} has ${to.length || 'no'} arrows`, 'A function gives every input exactly one image. So the question “one-one or onto” does not even start.')
        return n.done()
      }
      const before = hits(f, to[0]).indexOf(x)
      n.step(`${x} goes to ${to[0]}`, before ? `${to[0]} was hit before. Keep that in mind.` : `${to[0]} is hit for the first time.`)
    }
    verdictSteps(n, f)
    return n.done()
  },
})

/** "x → 5x + 2 mod 6", with no 1 before x and no + 0. */
const affine = (a: number, b: number, n: number) => `x → ${a === 0 ? b : `${a === 1 ? '' : a}x${b ? ` + ${b}` : ''}`} mod ${n}`
/** x → ax + b on the remainders of n. */
export const mod = view<{ n: number; a: number; b: number }>({
  controls: (d) => [
    { kind: 'number', key: 'n', label: 'n', min: 2, max: 7, value: d.n },
    { kind: 'number', key: 'a', label: 'a', min: 1, max: 6, value: d.a },
    { kind: 'number', key: 'b', label: 'b', min: 0, max: 6, value: d.b },
  ],
  make(_, i) {
    const [n0, a, b] = [i.n, i.a, i.b].map(Number)
    const xs = Array.from({ length: n0 }, (_, x) => `${x}`)
    const f: Arrows = { from: xs, to: xs, arrows: xs.map((x) => [x, `${(a * Number(x) + b) % n0}`]) }
    const m = motion({ id: 'functions-mod', eyebrow: 'Functions', title: affine(a, b, n0) })
    const n = twoColumns(m, f)
    const g = ((p: number, q: number) => { while (q) [p, q] = [q, p % q]; return p })(a, n0)
    n.step(affine(a, b, n0), `Inputs and targets are the remainders 0 to ${n0 - 1}. Follow the image from one input to the next: it moves by ${a}.`)
    f.arrows.forEach(([x, y]) => n.join(L(x), R(y)))
    n.step('All arrows', `${f.arrows.map(([x, y]) => `${x} → ${y}`).join(', ')}.`)
    verdictSteps(n, f)
    n.step(g === 1 ? `gcd(${a}, ${n0}) = 1: a bijection` : `gcd(${a}, ${n0}) = ${g}: not one-one`, g === 1 ? `Steps of ${a} visit every remainder before they repeat.` : `Inputs that are ${n0 / g} apart meet: ${a} · ${n0 / g} = ${(a * n0) / g} is a multiple of ${n0}. Only ${n0 / g} of the ${n0} targets ${n0 / g === 1 ? 'is' : 'are'} hit.`)
    return n.done()
  },
})

interface Goal { ask: string; ok: (f: Arrows) => string; }
const GOALS: Record<string, Goal> = {
  onlyOneOne: { ask: 'one-one but not onto', ok: (f) => (!oneOne(f) ? 'It must be one-one, and here a target is hit twice.' : onto(f) ? 'It must not be onto: leave a target empty.' : '') },
  onlyOnto: { ask: 'onto but not one-one', ok: (f) => (!onto(f) ? 'It must be onto, and here a target is never hit.' : oneOne(f) ? 'It must not be one-one: let two inputs share a target.' : '') },
  neither: { ask: 'neither one-one nor onto', ok: (f) => (oneOne(f) ? 'No target is hit twice, so it is one-one.' : onto(f) ? 'Every target is hit, so it is onto.' : '') },
}
/** The reader taps arrows until the function has the wanted properties. */
export const build = view<{ from: string[]; to: string[]; goal: string; answer: string; clue?: string }>({
  problems: (d) => (GOALS[d.goal] ? [] : [`there is no goal “${d.goal}”`]),
  task(d) {
    const g = GOALS[d.goal]
    const m = () => motion({ id: 'functions-build', eyebrow: 'Functions', title: 'Your function' })
    const n = new Net(m(), columns(d.from, d.to), d.from.flatMap((a) => d.to.map((b): Pair => [a, b])), { directed: true })
    const tap: NetTap = { key: 'e', picture: n.picture(), pick: 'edges' }
    return {
      ask: `Tap arrows to make a function that is ${g.ask}. Every input on the ${d.from.length}-element side needs exactly one arrow.`,
      clue: d.clue,
      tap,
      gaps: [],
      answer: { e: d.answer },
      check({ e }) {
        const f: Arrows = { from: d.from, to: d.to, arrows: [...tapped(e ?? '').keys()].map((k) => k.split('>') as [string, string]) }
        if (!isFunction(f)) {
          const x = d.from.find((v) => outs(f, v).length !== 1)!
          return { ok: false, say: `Not a function yet: ${x} has ${outs(f, x).length || 'no'} arrows. It needs exactly one.` }
        }
        const why = g.ok(f)
        if (!why) return { ok: true, say: `Right: this function is ${g.ask}.` }
        const s = twoColumns(m(), f)
        f.arrows.forEach(([x, y]) => s.join(L(x), R(y)))
        s.step('Your function', 'Now ask the two questions.')
        verdictSteps(s, f)
        return { ok: false, say: why, show: s.done() }
      },
    }
  },
})

/* ── The inverse ─────────────────────────────────────────────────────────── */

export const turn = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'f', label: 'Your own, such as a2 b3 c1 | 1 2 3', tries: d.tries, max: 40 }],
  make(_, { f: text }) {
    const f = readArrows(text)
    if (!isFunction(f)) throw new Error('Give every input exactly one arrow first.')
    const m = motion({ id: 'functions-turn', eyebrow: 'Functions', title: 'Turn every arrow round' })
    const n = twoColumns(m, f)
    f.arrows.forEach(([x, y]) => n.join(L(x), R(y)))
    n.step('The function f', `${f.arrows.map(([x, y]) => `f(${x}) = ${y}`).join(', ')}.`)
    for (const y of f.to) {
      const xs = hits(f, y)
      n.calm(true)
      xs.forEach((x) => n.cut(L(x), R(y)).join(R(y), L(x), { tone: 'now' }))
      n.mark(R(y), xs.length === 1 ? 'now' : 'bad')
      if (xs.length === 1) n.step(`${xs[0]} went to ${y}, so ${y} goes back to ${xs[0]}`, 'One arrow came in, so one arrow goes out.')
      else {
        n.step(xs.length ? `${y} would have to go to ${list(xs)}` : `${y} has nowhere to go`, `${xs.length ? 'A function gives one image only. f was not one-one.' : 'No arrow came in. f was not onto.'} So f has no inverse.`)
        return n.done()
      }
    }
    n.calm(true)
    n.step('Every target has one arrow: the inverse', `f⁻¹ is a function because f is one-one and onto. Going there and back changes nothing: f⁻¹(f(x)) = x.`)
    return n.done()
  },
})

/** (x, y) → (ax + by, cx + dy), solved for x and y. */
const term = (k: number, v: string, first: boolean) => (k === 0 ? '' : `${k < 0 ? (first ? '−' : ' − ') : first ? '' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`)
export const line = (p: number, a: string, q: number, b: string) => (p || q ? term(p, a, true) + term(q, b, p === 0) : '0')
const over = (p: number, a: string, q: number, b: string, det: number) => {
  const g = [p, q, det].map(Math.abs).reduce((x, y) => { while (y) [x, y] = [y, x % y]; return x })
  const s = det < 0 ? -1 : 1
  const [u, v, w] = [(s * p) / g, (s * q) / g, (s * det) / g]
  const top = line(u, a, v, b)
  return w === 1 ? top : `${u && v ? `(${top})` : top}/${w}`
}
export const solve = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own numbers a b c d, such as 1 1 1 -1', tries: d.tries, max: 14 }],
  make(_, { w }) {
    const k = w.trim().replace(/−/g, '-').split(/[\s,]+/).map(Number)
    if (k.length !== 4 || k.some((x) => !Number.isInteger(x) || Math.abs(x) > 9)) throw new Error('Write four whole numbers from −9 to 9: the function is (ax + by, cx + dy).')
    const [a, b, c, d] = k
    const det = a * d - b * c
    const m = motion({ id: 'functions-solve', eyebrow: 'Functions', title: `f(x, y) = (${line(a, 'x', b, 'y')}, ${line(c, 'x', d, 'y')})` })
    const T = m.table('t', ['Line', 'Says'], [])
    T.s.tight = true
    const rows = ['u =', 'v =', 'x part', 'y part', 'x =', 'y ='].map((r) => T.add([r, '']))
    const put = (i: number, t: string) => {
      m.calm()
      T.set(rows[i], 1, t).mark(rows[i], 'active')
    }
    put(0, line(a, 'x', b, 'y'))
    put(1, line(c, 'x', d, 'y'))
    T.mark(rows[0], 'active')
    m.step('Name the output (u, v)', 'The inverse gets u and v and must give back x and y. So write x and y with u and v.')
    if (!det) {
      const [p, q] = b || a ? [b, -a] : [d, -c]
      m.calm()
      m.step('One line is a multiple of the other', 'Then no combination leaves x alone, and the two equations say the same thing about x and y.')
      m.step(`(0, 0) and (${p}, ${q}) both go to (0, 0)`.replace(/-/g, '−'), 'Two inputs share an image: f is not one-one, so there is no inverse. The test is ad − bc = 0.')
      return m.done()
    }
    const D = `${det}`.replace('-', '−')
    put(2, `${line(d, 'u', -b, 'v')} = ${line(det, 'x', 0, '')}`)
    m.step(b === 0 ? 'y is not in the first line' : 'Combine the lines so that y cancels', `Take ${d} times the first and ${-b} times the second: ${D === '1' ? '' : D === '−1' ? '−' : D}x is left.`.replace(/-/g, '−'))
    put(3, `${line(-c, 'u', a, 'v')} = ${line(det, 'y', 0, '')}`)
    m.step(c === 0 ? 'x is not in the second line' : 'Combine them so that x cancels', `Take ${-c} times the first and ${a} times the second: ${D === '1' ? '' : D === '−1' ? '−' : D}y is left.`.replace(/-/g, '−'))
    put(4, over(d, 'u', -b, 'v', det))
    put(5, over(-c, 'u', a, 'v', det))
    T.mark(rows[4], 'active')
    m.step(Math.abs(det) === 1 ? 'Read off x and y' : `Divide by ${D}`, 'Write x and y again in place of u and v, and this is the formula of f⁻¹.')
    m.calm()
    const [u, v] = [3 * a + b, 3 * c + d]
    m.step(`Check: (3, 1) → (${u}, ${v}) → (3, 1)`.replace(/-/g, '−'), 'One pair is enough to throw out three wrong options in an exam. Choose x and y different from each other and not 0.')
    return m.done()
  },
})

/* ── Sizes ───────────────────────────────────────────────────────────────── */

export const pairOff = view<{ m: number; n: number }>({
  controls: (d) => [
    { kind: 'number', key: 'm', label: '|A|', min: 1, max: 6, value: d.m },
    { kind: 'number', key: 'n', label: '|B|', min: 1, max: 6, value: d.n },
  ],
  make(_, i) {
    const [a, b] = [Number(i.m), Number(i.n)]
    const f: Arrows = { from: [...'abcdef'].slice(0, a), to: Array.from({ length: b }, (_, k) => `${k + 1}`), arrows: [] }
    const m = motion({ id: 'functions-pair-off', eyebrow: 'Functions', title: 'Pair them off and look at what is left' })
    const n = twoColumns(m, f)
    n.step(`|A| = ${a}, |B| = ${b}`, 'Join them one by one, a new target each time, as long as both sides have somebody left.')
    const both = Math.min(a, b)
    for (let k = 0; k < both; k++) n.join(L(f.from[k]), R(f.to[k]), { tone: 'on' })
    n.step(`${both} ${both === 1 ? 'pair' : 'pairs'}`, a === b ? 'Nobody is left on either side.' : a < b ? `${b - a} in B ${b - a === 1 ? 'is' : 'are'} left over.` : `${a - b} in A ${a - b === 1 ? 'is' : 'are'} left over, and every arrow of A must still go somewhere.`)
    n.mark((a < b ? f.to.slice(both).map(R) : f.from.slice(both).map(L)), 'bad')
    n.step(a === b ? 'Equal sizes: a bijection exists' : a < b ? 'A is smaller: one-one is possible, onto is not' : 'A is larger: onto is possible, one-one is not', a === b ? 'And for equal finite sizes any one-one function is onto, and any onto function is one-one.' : a < b ? `${a} ${a === 1 ? 'arrow' : 'arrows'} cannot hit ${b} targets.` : `${a} arrows on ${b} ${b === 1 ? 'target' : 'targets'}: two of them must land together.`)
    return n.done()
  },
})

const SIZES: Record<string, { name: string; f: (n: number) => number }> = {
  square: { name: 'n²', f: (n) => n * n },
  power: { name: '2^n', f: (n) => 2 ** n },
  double: { name: '2n', f: (n) => 2 * n },
  plus: { name: 'n + 2', f: (n) => n + 2 },
  self: { name: 'n^n', f: (n) => n ** n },
  relations: { name: '2^(n²)', f: (n) => 2 ** (n * n) },
}
/** For which n do two families of sets have the same size? */
export const sizes = view<{ left: string; right: string; leftName: string; rightName: string; to: number; end: string }>({
  problems: (d) => [d.left, d.right].filter((x) => !SIZES[x]).map((x) => `there is no size “${x}”`),
  make(d) {
    const [l, r] = [SIZES[d.left], SIZES[d.right]]
    const m = motion({ id: 'functions-sizes', eyebrow: 'Functions', title: `${l.name} against ${r.name}` })
    const T = m.table('t', ['n', l.name, r.name, 'Same?'], [])
    T.s.tight = true
    const rows = Array.from({ length: d.to }, (_, i) => T.add([i + 1, '', '', '']))
    m.step(`${d.leftName}: ${l.name}. ${d.rightName}: ${r.name}`, 'A bijection between finite sets exists exactly when the sizes are equal. So count both and compare.')
    const good: number[] = []
    rows.forEach((row, i) => {
      const [x, y] = [l.f(i + 1), r.f(i + 1)]
      m.calm()
      T.set(row, 1, x).set(row, 2, y).set(row, 3, x === y ? 'yes' : 'no').mark(row, 'active')
      if (x === y) {
        good.push(i + 1)
        T.mark(row, 'done')
      }
      m.step(`n = ${i + 1}: ${x} and ${y}`, x === y ? 'Equal sizes: a bijection exists.' : `${Math.abs(x - y)} ${Math.abs(x - y) === 1 ? 'element' : 'elements'} would be left over.`)
    })
    m.calm()
    m.step(good.length ? `A bijection for n = ${good.join(' and ')}` : 'No n here gives a bijection', d.end)
    return m.done()
  },
})

/* ── Functions given by their own values ─────────────────────────────────── */

/** f(n) = f(n/2) for even n, f(n) = f(n + k) for odd n: where a number is sent inside 1…k. */
export const tiedNext = (n: number, k: number) => (n % 2 ? (n + k) / 2 : n / 2)
export function tiedGroups(k: number): number[][] {
  const left = new Set(Array.from({ length: k }, (_, i) => i + 1))
  const out: number[][] = []
  for (const s of [...left]) {
    if (!left.has(s)) continue
    const g: number[] = []
    for (let v = s; left.delete(v); v = tiedNext(v, k)) g.push(v)
    out.push(g)
  }
  return out
}
export const tied = view<{ ks: string[] }>({
  controls: (d) => [{ kind: 'choice', key: 'k', label: 'Odd n: f(n) = f(n + k), with k', options: d.ks.map((k): [string, string] => [k, `k = ${k}`]) }],
  problems: (d) => d.ks.filter((k) => !(Number(k) % 2) || Number(k) > 11).map((k) => `k = ${k} must be odd and at most 11`),
  make(_, { k: text }) {
    const k = Number(text)
    const names = Array.from({ length: k }, (_, i) => `${i + 1}`)
    const m = motion({ id: 'functions-tied', eyebrow: 'Functions', title: `f(n) = f(n/2), and f(n) = f(n + ${k}) for odd n` })
    const n = new Net(m, circle(names, Math.max(0.9, k / 6.5)), [], { directed: true })
    n.step(`Only 1 to ${k} matter`, `Halve an even n. An odd n becomes n + ${k}, which is even, so halve again. Above ${k} this makes n smaller, so every number comes down to 1…${k}.`)
    const groups = tiedGroups(k)
    groups.forEach((g, i) => {
      n.calm(true)
      g.forEach((v) => n.join(`${v}`, `${tiedNext(v, k)}`, { tone: 'now' }).mark(`${v}`, 'now').colour(`${v}`, ((i % 6) + 1) as 1).tag(`${v}`, 'ABCDEF'[i]))
      n.step(`Group ${'ABCDEF'[i]}: ${g.join(', ')}`, `From ${g[0]}: ${[...g, g[0]].slice(0, 9).join(' → ')}. All of these have the same value.`)
    })
    n.calm(true)
    n.step(`${groups.length} ${groups.length === 1 ? 'group' : 'groups'}: at most ${groups.length} ${groups.length === 1 ? 'value' : 'different values'}`, 'Inside a group the value is forced. Different groups are never tied, so each may have a value of its own.')
    return n.done()
  },
})

/** f(f(x)) = x: swaps and fixed points. */
export const swaps = view<{ n: number; pairs: number }>({
  controls: (d) => [
    { kind: 'number', key: 'n', label: 'Elements', min: 2, max: 9, value: d.n },
    { kind: 'number', key: 'p', label: 'Swaps', min: 0, max: 4, value: d.pairs },
  ],
  make(_, i) {
    const n0 = Number(i.n)
    const p = Math.min(Number(i.p), Math.floor(n0 / 2))
    const at: Places = Object.fromEntries(Array.from({ length: n0 }, (_, k) => [`${k}`, [Math.floor(k / 2) * 0.62, (k % 2) * 0.8]]))
    const m = motion({ id: 'functions-swaps', eyebrow: 'Functions', title: 'f(f(x)) = x means swaps' })
    const n = new Net(m, at, [], { directed: true })
    n.step(`${n0} elements, f(f(x)) = x`, 'If x goes to y, then y must come back to x. So an element is swapped with a partner, or it stays where it is.')
    for (let k = 0; k < p; k++) n.join(`${2 * k}`, `${2 * k + 1}`, { tone: 'on' }).join(`${2 * k + 1}`, `${2 * k}`, { tone: 'on' })
    if (p) n.step(`${p} ${p === 1 ? 'swap uses' : 'swaps use'} ${2 * p} elements`, 'Two arrows for each pair. Every element of a pair is hit exactly once.')
    const fix = Array.from({ length: n0 - 2 * p }, (_, k) => `${2 * p + k}`)
    fix.forEach((v) => n.mark(v, 'now').tag(v, '='))
    n.step(fix.length ? `${fix.length} ${fix.length === 1 ? 'element stays' : 'elements stay'}: f(x) = x` : 'Nobody is left: no fixed element', n0 % 2 ? 'Pairs use up an even number of elements. The number here is odd, so at least one always stays.' : fix.length ? 'These have no partner. The number of elements is even, so pairs could have used up all of them.' : 'The number is even, so pairs can use up all of them. Then f(x) = x for no x.')
    n.calm(true)
    n.step('Always one-one and onto', 'Turning the arrows round gives f itself: f is its own inverse. So it is a bijection, with or without fixed elements.')
    return n.done()
  },
})

/** n + 1 = 2^b · (2a + 1): halve until the number is odd. */
export const split = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'n', label: 'Your own number n', tries: d.tries, max: 5 }],
  make(_, { n: text }) {
    const n0 = Number(text)
    if (!/^\d+$/.test(text.trim()) || n0 > 99999) throw new Error('Write a whole number from 0 to 99999.')
    const m = motion({ id: 'functions-split', eyebrow: 'Functions', title: 'A power of two times an odd number' })
    const T = m.table('t', ['Halved', 'Number'], [])
    T.s.tight = true
    let [x, b] = [n0 + 1, 0]
    let row = T.add([0, x])
    T.mark(row, 'active')
    m.step(`n = ${n0}, so n + 1 = ${x}`, 'We look for a and b with (2a + 1) · 2^b = n + 1.')
    while (x % 2 === 0) {
      m.calm()
      x /= 2
      row = T.add([++b, x])
      T.mark(row, 'active')
      m.step(`${2 * x} is even: halve it`, `${b} ${b === 1 ? 'factor' : 'factors'} of 2 taken out, ${x} is left.`)
    }
    m.calm()
    T.mark(row, 'done')
    m.step(`${x} is odd: b = ${b}, a = ${(x - 1) / 2}`, `We stopped at the first odd number, so there was no choice on the way: b is fixed, then ${x} = 2a + 1 fixes a. That is one-one.`)
    m.step(`h(${(x - 1) / 2}, ${b}) = ${x} · ${2 ** b} − 1 = ${n0}`, 'And halving must end for every n, so every n is reached. That is onto.')
    return m.done()
  },
})
