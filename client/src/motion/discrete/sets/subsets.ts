/* Nexora Motion, discrete: lesson 3.1. Elements and subsets, the power set, pairs of subsets. */
import { view } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { choiceTree } from '../choose.ts'
import { Net, type Places } from '../net/net.ts'
import { Venn } from '../venn/venn.ts'
import { isIn, isPart, isSet, readThing, same, write, type Thing } from './nested.ts'

/* ── Boxes inside boxes ──────────────────────────────────────────────────── */

const PX = 86
const short = (x: Thing, most: number) => (write(x).length > most ? '{…}' : write(x))
const width = (s: string) => ([...s].length <= 2 ? 30 : [...s].length * 7.93 + 16)

interface Box {
  id: string
  of: Thing
  deep: number
  up?: string
}
/** The set as a tree: a set's elements hang under it. */
function hang(root: Thing[], name: string, most = 9): { at: Places; boxes: Box[]; most: number } {
  const at: Places = {}
  const boxes: Box[] = []
  const gap = most > 5 ? 7 : 3
  const place = (x: Thing, id: string, label: string, left: number, deep: number, up?: string): number => {
    boxes.push({ id, of: x, deep, up })
    const kids = isSet(x) ? x : []
    let to = left
    kids.forEach((k, i) => (to = place(k, `${id}.${i}`, short(k, most), to, deep + 1, id) + gap))
    const own = width(label)
    const right = Math.max(left + own, to - (kids.length ? gap : 0))
    at[id] = [(kids.length ? (left + right) / 2 : left + own / 2) / PX, deep * 0.72]
    return right
  }
  // Too wide for a phone: the larger sets are written {…}, and their elements still hang under them.
  if (place(root, name, name, 0, 0) > 215 && most > 5) return hang(root, name, 5)
  return { at, boxes, most }
}

export const boxes = view<{ sets: string[]; tests: string[]; name?: string }>({
  controls: (d) => [
    { kind: 'text', key: 's', label: 'Your own set A', tries: d.sets, max: 30 },
    { kind: 'text', key: 'x', label: 'What to test, such as {6}', tries: d.tests, max: 24 },
  ],
  make(d, { s, x: text }) {
    const A = d.name ?? 'A'
    const set = readThing(s)
    if (!isSet(set)) throw new Error('A must be a set, with braces.')
    const x = readThing(text)
    const { at, boxes: all, most } = hang(set, A)
    if (all.length > 14 || Math.max(...all.map((b) => b.deep)) > 4) throw new Error('That set is too large to draw. Leave something out.')
    const m = motion({ id: 'sets-boxes', eyebrow: 'Sets', title: `Is ${write(x)} an element or a subset?` })
    const top = all.filter((b) => b.deep === 1)
    const n = new Net(m, {})
    const draw = (b: Box) => {
      n.add(b.id, at[b.id], { label: b.deep ? short(b.of, most) : A })
      if (b.up) n.join(b.up, b.id)
    }
    all.filter((b) => b.deep <= 1).forEach(draw)
    n.mark(top.map((b) => b.id), 'now')
    n.step(top.length ? `Open the outer braces: ${top.length} ${top.length === 1 ? 'element' : 'elements'}` : 'Open the outer braces: nothing inside', `${A} = ${write(set)}. ${top.length ? 'What stands between the outer commas is an element, even when it is a set itself.' : 'The empty set has no element at all.'}`)
    const inner = all.filter((b) => b.deep > 1)
    if (inner.length) {
      n.calm(true)
      inner.forEach(draw)
      n.mark(inner.map((b) => b.id), 'gone')
      n.step('What lies deeper is not an element', `${write(inner[0].of)} is an element of ${write(all.find((b) => b.id === inner[0].up)!.of)}. For ${A} only the first level counts.`)
    }
    const yes = isIn(x, set)
    n.calm(true).mark(inner.map((b) => b.id), 'gone')
    const hit = top.find((b) => same(b.of) === same(x))
    if (hit) n.mark(hit.id, 'ok')
    else n.mark(top.map((b) => b.id), 'seen')
    n.step(`${write(x)} ∈ ${A}? ${yes ? 'Yes' : 'No'}`, yes ? `${write(x)} stands on the first level of ${A}, exactly as it is written.` : `Compare ${write(x)} with every element on the first level, braces included. None is equal to it.`)
    n.calm(true).mark(inner.map((b) => b.id), 'gone')
    const part = isPart(x, set)
    if (!isSet(x)) n.step(`${write(x)} ⊆ ${A}? No`, `${write(x)} is not a set here. Only a set can be a subset.`)
    else if (!x.length) n.step(`∅ ⊆ ${A}? Yes`, `∅ has no element that could be missing from ${A}. So it is a subset of every set.`)
    else {
      const found = top.filter((b) => isIn(b.of, x))
      const lost = x.filter((e) => !isIn(e, set))
      n.mark(found.map((b) => b.id), 'ok')
      n.step(`${write(x)} ⊆ ${A}? ${part ? 'Yes' : 'No'}`, `Take the braces off and look up each element of ${write(x)}. ${part ? 'All of them are on the first level.' : `${lost.map(write).join(', ')} ${lost.length === 1 ? 'is' : 'are'} not on the first level.`}`)
    }
    return n.done()
  },
})

/* ── The power set, doubled ──────────────────────────────────────────────── */

export const power = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 's', label: 'Your own elements, such as a b c', tries: d.tries, max: 9, empty: '∅ (no element)' }],
  make(_, { s }) {
    const els = [...new Set(s.split(/[\s,]+/).filter(Boolean))]
    if (els.length > 4 || els.some((e) => !/^[A-Za-z0-9]$/.test(e))) throw new Error('Write at most 4 elements, one letter or digit each.')
    const m = motion({ id: 'sets-power', eyebrow: 'Sets', title: 'Every new element doubles the power set' })
    const [cols, rows] = [els.length > 1 ? 4 : 2, els.length > 2 ? 2 ** (els.length - 2) : 1]
    const g = m.grid('P', Array.from({ length: rows }, () => Array<string>(cols).fill('')))
    const ids = g.s.cells!.map((r) => r.slice())
    g.s.cells = ids.map((r) => r.map(() => null))
    const place = (k: number) => [k >> 2, k & 3] as const
    const sub = (k: number) => els.filter((_, i) => (k >> i) & 1).join('') || '∅'
    const show = (k: number) => {
      const [r, c] = place(k)
      g.s.cells![r][c] = ids[r][c]
      g.set(r, c, sub(k))
      return ids[r][c]!
    }
    m.mark(show(0), 'active')
    m.step('Before any element: one subset', 'The set without elements still has one subset, ∅. So the count starts at 1, not at 0.')
    els.forEach((e, i) => {
      m.calm()
      for (let k = 2 ** i; k < 2 ** (i + 1); k++) m.mark(show(k), 'active')
      m.step(`${e} comes in: ${2 ** i} + ${2 ** i} = ${2 ** (i + 1)}`, `Every old subset stays as it is, without ${e}, and comes a second time with ${e}. The new ones are lit.`)
    })
    m.calm()
    m.step(`${els.length} ${els.length === 1 ? 'element' : 'elements'}: 2^${els.length} = ${2 ** els.length} ${els.length ? 'subsets' : 'subset'}`, `${els.length > 1 ? `${els.slice(0, 2).join('')} stands for {${els.slice(0, 2).join(', ')}}. ` : ''}Each element is in or out, and no choice depends on another, so the 2s multiply.`)
    return m.done()
  },
})

/* ── Pairs of subsets ────────────────────────────────────────────────────── */

interface Rule {
  name: string
  open: string[]
  why: string
  /** Pairs to take away at the end. */
  less?: number
  /** One element goes to the middle; the rule is for the others. */
  one?: boolean
}
const RULES: Record<string, Rule> = {
  sub: { name: 'A ⊆ B', open: ['AB', 'B', '-'], why: 'An element only in A would break A ⊆ B, so that place is closed.' },
  proper: { name: 'A ⊂ B', open: ['AB', 'B', '-'], why: 'Count A ⊆ B first: the place “only in A” is closed. The pairs with A = B go at the end.', less: 2 },
  apart: { name: 'A ∩ B = ∅', open: ['A', 'B', '-'], why: 'An element in both would be in A ∩ B, so the middle is closed.' },
  cover: { name: 'A ∪ B = S', open: ['A', 'AB', 'B'], why: 'An element in neither would be missing from the union, so the outside is closed.' },
  meet: { name: '|A ∩ B| = 1', open: ['A', 'B', '-'], why: 'One element is in both. All the others must stay out of the middle, so three places are left for them.', one: true },
  any: { name: 'No condition', open: ['A', 'AB', 'B', '-'], why: 'Nothing is closed: in A or not, in B or not.' },
}
const WHERE: Record<string, string> = { A: 'only in A', B: 'only in B', AB: 'in both', '-': 'in neither' }

export const pairs = view<{ rules: string[]; n: number }>({
  problems: (d) => d.rules.filter((r) => !RULES[r]).map((r) => `there is no rule “${r}”`),
  controls: (d) => [
    ...(d.rules.length > 1 ? [{ kind: 'choice' as const, key: 'rule', label: 'Condition', options: d.rules.map((r): [string, string] => [r, RULES[r].name]) }] : []),
    { kind: 'number', key: 'n', label: 'Elements in S', min: 1, max: 10, value: d.n },
  ],
  make(d, { rule, n: num }) {
    const r = RULES[rule ?? d.rules[0]]
    const n = Number(num)
    const c = r.open.length
    const all = n
    const m = motion({ id: 'sets-pairs', eyebrow: 'Sets', title: `Pairs (A, B) with ${r.name}` })
    const v = new Venn(m, { A: 'A', B: 'B' })
    const t = m.table('t', ['Elements', 'Pairs'], [])
    t.s.tight = true
    const most = Math.min(n, 3)
    const rows = Array.from({ length: most + (n > 3 ? 1 : 0) }, (_, i) => t.add([i < 3 ? i + 1 : n, '']))
    v.step('One element, four places', 'It is in A or not, and in B or not. Each region of the picture is one place where it can stand.')
    const shut = Object.keys(WHERE).filter((x) => !r.open.includes(x))
    r.open.forEach((o, i) => v.text(o, i + 1))
    v.shade(shut, 'bad').shade(r.open, 'on')
    v.step(`${r.name} leaves ${c} places`, `${r.why} An element can be ${r.open.map((o) => WHERE[o]).join(', ').replace(/, ([^,]*)$/, ' or $1')}.`)
    v.clear().shade(r.open, 'on')
    rows.forEach((row, i) => {
      const k = i < 3 ? i + 1 : n
      m.calm()
      t.set(row, 1, c ** k)
      t.mark(row, 'active')
      v.step(`${k} ${k === 1 ? 'element' : 'elements'}: ${c}^${k} = ${c ** k}`, i === 0 ? `One element, ${c} places: ${c} pairs.` : `The elements choose without looking at each other, so ${k} factors of ${c} multiply.`)
    })
    if (r.one) {
      m.calm()
      v.clear().shade('AB', 'now').text('AB', 1).shade(r.open, 'on')
      v.step(`Choose the shared one: ${all} · ${c}^${all - 1} = ${all * c ** (all - 1)}`, `${all} ${all === 1 ? 'way' : 'ways'} to choose the element in the middle. The other ${all - 1} choose among ${c} places: ${c}^${all - 1} = ${c ** (all - 1)}.`)
    }
    if (r.less) {
      m.calm()
      v.clear().shade(['AB', '-'], 'now')
      v.step(`Take away A = B: ${c ** n} − ${r.less ** n} = ${c ** n - r.less ** n}`, `A = B means that nobody stands only in B. Two places are left for each element: ${r.less}^${n} = ${r.less ** n} pairs.`)
    }
    return v.done()
  },
})

/** The same count as a tree: every end is one pair, written out. */
export const pairTree = view<{ rule: string }>({
  make(d) {
    const r = RULES[d.rule]
    const word: Record<string, string> = { A: 'only A', B: 'only B', AB: 'both', '-': 'neither' }
    const m = motion({ id: 'sets-pair-tree', eyebrow: 'Sets', title: `All pairs with ${r.name} for S = {1, 2}` })
    const set = (path: string[], k: string) => path.flatMap((w, i) => ((Object.keys(word).find((x) => word[x] === w) ?? '').includes(k) ? [i + 1] : [])).join('') || '∅'
    return choiceTree(
      m,
      [1, 2].map((e) => ({ name: `Element ${e}`, why: e === 1 ? r.why : 'The second element has the same choices, whatever the first one did. So the numbers multiply.' })),
      () => r.open.map((o) => word[o]),
      (p) => `${set(p, 'A')}, ${set(p, 'B')}`,
      (ends) => [`${ends.length} ends, ${ends.length} pairs`, `Every end shows A, B: “1, 12” means A = {1} and B = {1, 2}. ${r.open.length} × ${r.open.length} = ${ends.length}.`],
      0.95,
    )
  },
})

/** Every subset beside the one that differs only in the first element: one of the two has even size. */
export const toggle = view<{ n: number }>({
  controls: (d) => [{ kind: 'number', key: 'n', label: 'Elements', min: 1, max: 4, value: d.n }],
  make(_, { n: num }) {
    const k = Number(num)
    const rest = Array.from({ length: 2 ** (k - 1) }, (_, i) => Array.from({ length: k - 1 }, (_, j) => j + 2).filter((_, j) => (i >> j) & 1).join(''))
    const at: Places = {}
    rest.forEach((r, i) => {
      at[r || '∅'] = [0, i * 0.42]
      at[`1${r}`] = [1.3, i * 0.42]
    })
    const m = motion({ id: 'sets-toggle', eyebrow: 'Sets', title: 'As many even subsets as odd ones' })
    const n = new Net(m, at)
    const all = Object.keys(at)
    const size = (s: string) => (s === '∅' ? 0 : s.length)
    n.step(`${2 ** k} subsets, in two columns`, 'One column without the element 1, one column with it. 23 stands for {2, 3}.')
    rest.forEach((r) => n.join(r || '∅', `1${r}`))
    n.step('Put 1 in, or take it out', 'Each subset gets one partner. The sizes of two partners differ by exactly 1.')
    n.mark(all.filter((s) => size(s) % 2 === 0), 'on')
    n.step(`${2 ** (k - 1)} of even size, ${2 ** (k - 1)} of odd size`, `In every pair one size is even and the other is odd. So the even ones are half of all: 2^${k} / 2 = 2^${k - 1}. ∅ counts as even.`)
    return n.done()
  },
})
