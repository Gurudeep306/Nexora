/* Nexora Motion, discrete, chapter 9: the pigeonhole principle. */
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import type { Task } from '../../compiler/view.ts'
import { circle, degree, lattice, readGraph } from '../graph.ts'
import { Net } from '../net/net.ts'
import { tapped } from '../net/picture.ts'
import { gcd, list, plural, range, sum, whole } from './text.ts'

/** Boxes fill evenly to one below the goal; the next item must finish one. */
export function fill(k: number, r: number, names?: string[]) {
  const name = names?.length === k ? names : range(k, 1).map(String)
  const m = motion({ id: 'inclusion-boxes', eyebrow: 'Pigeonhole', title: `${r} alike among ${k} kinds` })
  const g = m.grid('g', range(r).map(() => range(k).map(() => null as string | null)), { title: `${k} boxes; we want ${r} in one`, colHeads: name })
  g.s.dense = true
  m.step('Think of the worst luck', `Every item goes into the box of its kind. How long can we go on without ${r} in one box?`)
  for (let i = 0; i < r - 1; i++) {
    m.calm()
    range(k).forEach((c) => g.set(i, c, '●').mark(i, c, 'active'))
    m.set({ items: (i + 1) * k })
    m.step(`${plural((i + 1) * k, 'item')}: ${i + 1} in every box`, i === r - 2 ? `Every box is one short of ${r}. With ${k} × ${r - 1} = ${k * (r - 1)} items we can still be unlucky.` : 'The worst luck spreads the items evenly.')
  }
  m.calm()
  g.set(r - 1, 0, '●')
  range(r).forEach((i) => g.mark(i, 0, 'done'))
  m.set({ items: k * (r - 1) + 1 })
  m.step(`Item ${k * (r - 1) + 1} must finish a box`, `Whichever box it goes to now holds ${r}. So the answer is ${k} × (${r} − 1) + 1 = ${k * (r - 1) + 1}.`)
  return m.done()
}

/** "red 3, blue 10, green 6": unlucky draws when some kinds run out, or when one kind is wanted. */
export function unlucky(text: string, want: string, r: number) {
  const kinds = text.split(',').map((p) => {
    const x = /^\s*([a-z]{1,6})\s+(\d{1,3})\s*$/i.exec(p)
    if (!x || Number(x[2]) < 1) throw new Error('Write kinds with their numbers, such as red 3, blue 10.')
    return { name: x[1], have: Number(x[2]) }
  })
  if (kinds.length < 2 || kinds.length > 4) throw new Error('Give two to four kinds.')
  const m = motion({ id: 'inclusion-unlucky', eyebrow: 'Pigeonhole', title: 'Draw with the worst luck' })
  const t = m.table('t', ['kind', 'there', 'drawn'], [])
  t.s.tight = true
  const rows = kinds.map((x) => t.add([x.name, x.have, 0]))
  let drawn = 0
  const all = sum(kinds.map((x) => x.have))
  const goal = want === 'alike' ? `${r} of one kind` : want === 'every' ? 'one of every kind' : `${r} ${kinds[0].name}`
  m.step(`Goal: ${goal}`, 'Bad luck gives us everything that does not help, for as long as it can.')
  const take = (i: number, n: number, title: string, why: string) => {
    m.calm()
    drawn += n
    t.set(rows[i], 2, Number(t.get(rows[i], 2)) + n).mark(rows[i], 'active')
    m.set({ drawn })
    m.step(title, why)
  }
  if (want === 'alike') {
    if (!kinds.some((x) => x.have >= r)) throw new Error(`No kind has ${r}, so this can never be guaranteed.`)
    kinds.forEach((x, i) => take(i, Math.min(x.have, r - 1), `${Math.min(x.have, r - 1)} ${x.name}`, x.have < r - 1 ? `There are only ${x.have}, so bad luck cannot give more of this kind.` : `One short of ${r}: still no success.`))
    const i = kinds.findIndex((x) => x.have >= r)
    take(i, 1, `Draw ${drawn + 1} succeeds`, `Only kinds with ${r - 1} drawn are left, so any next one makes ${r}. The answer is ${drawn + 1}.`)
  } else if (want === 'every') {
    const least = kinds.reduce((a, b, i) => (b.have < kinds[a].have ? i : a), 0)
    kinds.forEach((x, i) => i !== least && take(i, x.have, `All ${x.have} ${x.name}`, `We wait for the rarest kind, ${kinds[least].name}. Everything else may come first.`))
    take(least, 1, `Draw ${drawn + 1} succeeds`, `Only ${kinds[least].name} are left. ${all} − ${kinds[least].have} + 1 = ${drawn + 1}.`)
  } else {
    if (kinds[0].have < r) throw new Error(`There are only ${kinds[0].have} ${kinds[0].name}.`)
    kinds.forEach((x, i) => i && take(i, x.have, `All ${x.have} ${x.name}`, `None of them are ${kinds[0].name}, so they do not help.`))
    take(0, r, `Then ${r} ${kinds[0].name}: ${drawn + r}`, `Now nothing else is left, so the next ${r} must be ${kinds[0].name}. ${all - kinds[0].have} + ${r} = ${drawn + r}.`)
  }
  m.calm()
  t.mark(rows[want === 'alike' ? kinds.findIndex((x) => x.have >= r) : want === 'every' ? kinds.reduce((a, b, i) => (b.have < kinds[a].have ? i : a), 0) : 0], 'done')
  m.step(`Guaranteed after ${drawn}`, `With ${drawn - 1} draws we could still fail. The worst case plus one is the answer.`)
  return m.done()
}

/** Running sums modulo n: two equal ones cut out a run whose sum n divides. */
export function runs(text: string) {
  const xs = whole(text, 1, 99)
  const n = xs.length
  if (n < 3 || n > 6) throw new Error('Write 3 to 6 numbers.')
  const m = motion({ id: 'inclusion-runs', eyebrow: 'Pigeonhole', title: `${n} numbers: some run adds up to a multiple of ${n}` })
  const a = m.array('a', xs, { title: `${n} numbers` })
  a.s.fitted = true
  const t = m.table('t', ['first', 'sum', `mod ${n}`], [])
  t.s.tight = true
  const seen: { row: string; rem: number }[] = [{ row: t.add([0, 0, 0]), rem: 0 }]
  m.step(`${n + 1} sums, only ${n} remainders`, `The sums of the first 0, 1, …, ${n} numbers are ${n + 1} sums. By ${n} there are only the remainders 0 to ${n - 1}. Two must agree.`)
  let s = 0
  for (let i = 0; i < n; i++) {
    m.calm(false)
    s += xs[i]
    a.mark(i, 'active')
    const row = t.add([i + 1, s, s % n])
    t.mark(row, 'active')
    const old = seen.findIndex((x) => x.rem === s % n)
    if (old < 0) m.step(`First ${i + 1}: sum ${s}, remainder ${s % n}`, 'A new remainder. Go on.')
    else {
      const run = xs.slice(old, i + 1)
      a.mark(range(run.length, old), 'done')
      t.mark(row, 'done').mark(seen[old].row, 'done')
      m.step(`Remainder ${s % n} again`, `Subtract the two sums: ${run.join(' + ')}${run.length > 1 ? ` = ${sum(run)}` : ''} is a multiple of ${n}. The run is what was added in between.`)
      break
    }
    seen.push({ row, rem: s % n })
  }
  return m.done()
}

const RULES: Record<string, { box: (x: number, n: number) => string; boxes: (n: number) => string[]; why: (n: number) => string; found: (a: number, b: number) => string }> = {
  sum: { box: (x, n) => `{${Math.min(x, 2 * n + 1 - x)}, ${Math.max(x, 2 * n + 1 - x)}}`, boxes: (n) => range(n, 1).map((i) => `{${i}, ${2 * n + 1 - i}}`), why: (n) => `Put two numbers in one box when they add to ${2 * n + 1}.`, found: (a, b) => `${a} + ${b} = ${a + b}` },
  next: { box: (x) => `{${x - 1 + (x % 2)}, ${x + (x % 2)}}`, boxes: (n) => range(n, 1).map((i) => `{${2 * i - 1}, ${2 * i}}`), why: () => 'Put neighbours in one box. Two numbers in a row share no factor.', found: (a, b) => `gcd(${Math.min(a, b)}, ${Math.max(a, b)}) = ${gcd(a, b)}` },
  divide: {
    box: (x) => { while (x % 2 === 0) x /= 2; return String(x) },
    boxes: (n) => range(n).map((i) => String(2 * i + 1)),
    why: () => 'Write each number as odd × power of 2. The odd part is its box.',
    found: (a, b) => `${Math.min(a, b)} divides ${Math.max(a, b)}`,
  },
}
/** One more pick than boxes. */
export function pairs(text: string, rule: string, n: number) {
  const R = RULES[rule]
  const xs = whole(text, 1, 2 * n)
  if (new Set(xs).size < xs.length) throw new Error('Pick each number once.')
  if (xs.length < 2 || xs.length > n + 1) throw new Error(`Pick 2 to ${n + 1} numbers from 1 to ${2 * n}.`)
  const m = motion({ id: 'inclusion-pairs', eyebrow: 'Pigeonhole', title: `${n} boxes, ${xs.length} picks` })
  const t = m.table('t', [rule === 'divide' ? 'odd part' : 'box', 'picked'], [], { title: `Numbers from 1 to ${2 * n}` })
  t.s.tight = true
  const rows = Object.fromEntries(R.boxes(n).map((b) => [b, t.add([b, ''])]))
  m.step(`${n} boxes for 1 to ${2 * n}`, `${R.why(n)} That makes ${n} boxes, so ${n + 1} picks must meet in one.`)
  const held: Record<string, number> = {}
  for (const x of xs) {
    const b = R.box(x, n)
    m.calm(false)
    if (held[b]) {
      t.set(rows[b], 1, `${held[b]} and ${x}`).mark(rows[b], 'done')
      m.step(`${x} meets ${held[b]}`, `Same box: ${R.found(held[b], x)}. With ${n + 1} picks this happens whatever you choose.`)
      return m.done()
    }
    held[b] = x
    t.set(rows[b], 1, x).mark(rows[b], 'active')
    m.step(`${x} goes to box ${b}`, `${plural(Object.keys(held).length, 'box', 'boxes')} of ${n} used so far. No two share one yet.`)
  }
  m.calm(false)
  m.step(`${xs.length} picks, no box twice`, `So ${xs.length} can avoid it. ${n} is the most that can: pick number ${n + 1} finds every box taken.`)
  return m.done()
}

/** Friends in a room: two people always know the same number of others. */
export function friends(text: string) {
  const g = readGraph(text)
  const n = g.names.length
  if (n < 2) throw new Error('Give at least two people.')
  const m = motion({ id: 'inclusion-friends', eyebrow: 'Pigeonhole', title: 'Two people with equally many friends' })
  const net = new Net(m, circle(g.names), g.edges)
  net.step(`${n} people, a line for each friendship`, `Someone has 0 to ${n - 1} friends. That looks like ${n} boxes for ${n} people, so no two need to agree yet.`)
  const deg = g.names.map((v) => degree(g, v))
  g.names.forEach((v, i) => net.tag(v, deg[i]))
  const none = deg.includes(0)
  net.mark(g.names.filter((_, i) => deg[i] === (none ? 0 : n - 1)), 'now')
  net.step(none ? `Someone has 0, so nobody has ${n - 1}` : 'Nobody has 0', none ? `A person with ${n - 1} friends would know everyone, also the one who knows nobody.` : `Everyone knows someone. So the numbers run from 1 to ${n - 1}.`)
  const twin = deg.find((d, i) => deg.indexOf(d) !== i)!
  const same = g.names.filter((_, i) => deg[i] === twin)
  net.calm(true).mark(same, 'ok')
  net.step(`${list(same)} have ${plural(twin, 'friend')} each`, `0 and ${n - 1} never appear together, so only ${n - 1} boxes are left for ${n} people. Two must share one.`)
  return net.done()
}

/** The reader picks as many as possible without two that belong together. */
export function avoid(n: number, rule: string): Task {
  const R = RULES[rule]
  const names = range(2 * n, 1).map(String)
  const rows = range(Math.ceil((2 * n) / 5)).map((r) => names.slice(r * 5, r * 5 + 5))
  const words: Record<string, string> = { sum: `no two add up to ${2 * n + 1}`, next: 'no two are neighbours in one pair', divide: 'none divides another' }
  const clash = (a: number, b: number) => (rule === 'divide' ? Math.max(a, b) % Math.min(a, b) === 0 : R.box(a, n) === R.box(b, n))
  const board = () => new Net(motion({ id: 'inclusion-avoid', eyebrow: 'Pigeonhole', title: 'These two clash' }), lattice(rows, 0.8))
  return {
    ask: `Tap ${n} numbers from 1 to ${2 * n} so that ${words[rule]}.`,
    clue: `${R.why(n)} Take one from every box.`,
    tap: { key: 'p', picture: board().picture(), pick: 'nodes' } as Task['tap'],
    gaps: [],
    answer: { p: (rule === 'divide' ? range(n, n + 1) : range(n, 1)).map(String).sort().join(',') },
    check({ p }): { ok: boolean; say: string; show?: Lesson } {
      const xs = [...tapped(p).keys()].map(Number).sort((a, b) => a - b)
      for (const a of xs)
        for (const b of xs)
          if (a < b && clash(a, b)) {
            const net = board().mark(xs.map(String), 'on').mark([String(a), String(b)], 'bad')
            net.step(`${R.found(a, b)}`, 'They are in the same box. Give one of them up, or start again with one from each box.')
            return { ok: false, say: `Not yet: look at ${a} and ${b}.`, show: net.done() }
          }
      if (xs.length < n) return { ok: false, say: `Good so far, with ${xs.length}. ${n} are possible.` }
      return { ok: true, say: `Right: one from each of the ${n} boxes. Now try to add one more: every other number clashes, so ${n + 1} is impossible.` }
    },
  }
}
