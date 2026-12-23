/* Chapter 7: products rewritten, sizes counted, large powers, rings. */
import { view, type View } from '../../compiler/view.ts'
import type { ArrayApi, Motion } from '../../record.ts'
import { clip, divisors, gcd, list, named, num, of, partitions, power, primePowers, sup, walk } from './algebra.ts'
import { circle } from '../graph.ts'
import { Net } from '../net/net.ts'
import { cayley, paintAll, start } from './draw.ts'

/** A rule as a sentence's start; one that begins with a letter of its own stays as it is. */
const cap = (s: string) => (/^[a-z] /.test(s) ? s : s[0].toUpperCase() + s.slice(1))

/** A row of letters that can be rewritten in the middle: what stays keeps its box and glides. */
class Row {
  readonly a: ArrayApi
  constructor(m: Motion, id: string, letters: string[], title?: string) {
    this.a = m.array(id, letters, { index: false, title })
    this.a.s.dense = true
    this.a.s.ranges = []
  }
  get now() {
    return this.a.values().map(String)
  }
  to(next: string[]) {
    const old = this.now
    const o = this.a.s.order!
    let p = 0
    while (p < old.length && p < next.length && old[p] === next[p]) p++
    let q = 0
    while (q < old.length - p && q < next.length - p && old[old.length - 1 - q] === next[next.length - 1 - q]) q++
    const gone = o.splice(p, old.length - p - q, ...next.slice(p, next.length - q).map((v) => this.a.make(v)))
    for (const id of gone) if (id) this.a.m.removeBlock(id)
    return this
  }
  light(from?: number, to?: number) {
    this.a.s.ranges = from === undefined ? [] : [{ id: 'lit', r0: 0, r1: 0, c0: from, c1: to ?? from, tone: 'active' }]
    return this
  }
}

/* ------------------------------------------------------------- a proof by moving brackets */

interface Proof {
  /** Letters with one pair of round brackets round the part that is looked at: `( a b ) a`. `line` is the written proof. */
  steps: { row: string; line?: string; title: string; text: string }[]
}
export const readRow = (row: string) => {
  const toks = row.split(/\s+/)
  const [from, to] = [toks.indexOf('('), toks.indexOf(')')]
  const letters = toks.filter((t) => t !== '(' && t !== ')')
  return { letters, lit: from < 0 ? null : ([from, to - 2] as [number, number]) }
}
const proof: View<Proof> = {
  problems: (d) => d.steps.filter((s) => s.line && s.line.length > 26).map((s) => `the line “${s.line}” has over 26 characters`),
  make(d) {
    const m = start('proof', 'Move the brackets')
    const row = new Row(m, 'row', readRow(d.steps[0].row).letters)
    const L = m.listing('proof', [], { title: 'Written down' })
    for (const s of d.steps) {
      const { letters, lit } = readRow(s.row)
      row.to(letters).light(...(lit ?? []))
      if (s.line) L.add(s.line)
      m.step(s.title, s.text)
    }
    return m.done()
  },
}

/* ------------------------------------------------------------- cancel from both ends */

/** `(ab)^2` to its letters. */
export function letters(text: string): string[] {
  const src = text.replace(/\s/g, '').replace(/²/g, '^2').replace(/³/g, '^3')
  let i = 0
  const part = (): string[] => {
    const out: string[] = []
    while (i < src.length && src[i] !== ')') {
      let w: string[]
      if (src[i] === '(') {
        i++
        w = part()
        if (src[i++] !== ')') throw new Error('A bracket is not closed.')
      } else if (/[a-z]/i.test(src[i])) w = [src[i++]]
      else throw new Error(`“${src[i]}” does not fit here. Use letters, brackets and powers such as (ab)^2.`)
      if (src[i] === '^') {
        const k = /^\^(\d)/.exec(src.slice(i))
        if (!k) throw new Error('Write a power from 1 to 9 after ^.')
        i += 2
        w = Array.from({ length: +k[1] }).flatMap(() => w)
      }
      out.push(...w)
    }
    return out
  }
  const w = part()
  if (i < src.length) throw new Error('There is a closing bracket too many.')
  return w
}
const cancel: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 'e', label: 'Your own, such as (ab)^2 = a^2 b^2', tries: d.tries, max: 30 }],
  make(_, { e }) {
    const two = e.split('=')
    if (two.length !== 2) throw new Error('Write two sides with = between them.')
    let [l, r] = two.map(letters)
    if (!l.length || !r.length || Math.max(l.length, r.length) > 7) throw new Error('Use 1 to 7 letters on each side.')
    const m = start('cancel', 'Cancel from both ends')
    const [A, B] = [new Row(m, 'l', l, 'Left side'), new Row(m, 'r', r, 'Right side')]
    m.step('Write both sides in full', `${e.trim().replace(/\^(\d)/g, (_x, d: string) => sup(+d))} means ${l.join('')} = ${r.join('')}. Do not swap letters: that is what we want to find out.`)
    const both = (at: 'first' | 'last') => {
      const x = at === 'first' ? l[0] : l[l.length - 1]
      A.light(at === 'first' ? 0 : l.length - 1)
      B.light(at === 'first' ? 0 : r.length - 1)
      m.step(`Both ${at === 'first' ? 'start' : 'end'} with ${x}`, `Multiply both sides by ${x}⁻¹ from the ${at === 'first' ? 'front' : 'back'}. The two ${x} disappear.`)
      ;[l, r] = at === 'first' ? [l.slice(1), r.slice(1)] : [l.slice(0, -1), r.slice(0, -1)]
      A.light()
      B.light()
      if (l.length) A.to(l)
      if (r.length) B.to(r)
    }
    while (l.length > 1 && r.length > 1 && l[0] === r[0]) both('first')
    while (l.length > 1 && r.length > 1 && l[l.length - 1] === r[r.length - 1]) both('last')
    const [p, q] = [l.join(''), r.join('')]
    if (p === q) m.step('Nothing is left to learn', 'The two sides are equal in every group. The equation says nothing about it.')
    else if (l.length === 2 && r.length === 2 && l[0] === r[1] && l[1] === r[0]) m.step(`${p} = ${q}: the group is abelian`, 'If the first equation holds for all elements, then any two elements commute.')
    else m.step(`What is left: ${p} = ${q}`, 'No end can be cancelled any more. This rule may hold in some groups that are not abelian, so it proves nothing about commuting by itself.')
    return m.done()
  },
}

/* ------------------------------------------------------------- the inverse of a mod n */

const inverseView: View<{ a: number; n: number }> = {
  controls: (d) => [
    { kind: 'number', key: 'a', label: 'a', min: 1, max: 19, value: d.a },
    { kind: 'number', key: 'n', label: 'mod', min: 2, max: 20, value: d.n },
  ],
  make(_, i) {
    const n = +i.n
    const a = +i.a % n
    const m = start('inverse', `Look for 1 among the multiples of ${a}`)
    const g = m.grid('g', Array.from({ length: Math.ceil(n / 5) }, (_, r) => Array.from({ length: 5 }, (__, c) => (r * 5 + c < n ? '' : null))), { rowHeads: Array.from({ length: Math.ceil(n / 5) }, (_, r) => `×${r * 5}`), colHeads: ['+0', '+1', '+2', '+3', '+4'] })
    g.s.dense = true
    m.step(`${a} times 0, 1, 2, … mod ${n}`, `Each cell is one multiple of ${a}. The cell in row ×5 and column +2 is ${a} × 7. The inverse is the number that gives 1.`)
    const d = gcd(a, n)
    let hit = 0
    for (let r = 0; r * 5 < n && !hit; r++) {
      m.calm()
      for (let c = 0; c < 5 && r * 5 + c < n; c++) {
        const k = r * 5 + c
        const v = (a * k) % n
        g.set(r, c, v).mark(r, c, 'visited')
        if (v === 1 && !hit) {
          hit = k
          break
        }
      }
      if (hit) {
        g.mark(r, hit % 5, 'active')
        m.step(`${a} × ${hit} = ${a * hit}${a * hit > 1 ? ' = 1' : ''} mod ${n}`, `So the inverse of ${a} is ${hit}${hit === a ? ': it is its own inverse' : `, and the inverse of ${hit} is ${a}`}. gcd(${a}, ${n}) = 1, and then 1 is always reached.`)
      } else m.step(`Multiples up to ${a} × ${Math.min(n - 1, r * 5 + 4)}`, d === 1 ? 'No 1 yet. Go on.' : a ? `Every value is a multiple of ${d}, because ${d} divides both ${a} and ${n}.` : 'Every multiple of 0 is 0.')
    }
    if (!hit) {
      m.calm()
      m.step(`${a} has no inverse mod ${n}`, a ? `All multiples share the factor gcd(${a}, ${n}) = ${d}, and 1 does not. So 1 never comes.` : '0 never has an inverse for ×.')
    }
    return m.done()
  },
}
/** 1, 1 + n, 1 + 2n, … until a divides one of them. */
const addn: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 'q', label: 'Your own, such as 7 mod 15', tries: d.tries, max: 12 }],
  make(_, { q }) {
    const p = /^(\d{1,2})\s+mod\s+(\d{1,2})$/i.exec(q.trim())
    if (!p) throw new Error('Write it as 7 mod 15.')
    const [a, n] = [+p[1], +p[2]]
    if (a < 2 || a >= n) throw new Error('Take a from 2 up to n − 1.')
    if (gcd(a, n) > 1) throw new Error(`${a} and ${n} share the factor ${gcd(a, n)}, so there is no inverse.`)
    if (a > 13) throw new Error('Take a number up to 13, or use its negative.')
    const m = start('addn', `The inverse of ${a} mod ${n}`)
    const t = m.table('t', ['equal to 1', `÷ ${a}`], [])
    t.s.tight = true
    m.step(`Which number is 1 mod ${n} and a multiple of ${a}?`, `Numbers that are 1 mod ${n}: 1, ${1 + n}, ${1 + 2 * n}, … Add ${n} until ${a} divides one of them.`)
    for (let v = 1; ; v += n) {
      m.calm()
      const ok = v % a === 0
      const r = t.add([v, ok ? v / a : `rest ${v % a}`])
      t.mark(r, ok ? 'active' : 'visited')
      if (ok) {
        m.step(`${v} = ${a} × ${v / a}`, `So ${a} × ${v / a} = 1 mod ${n}. The inverse of ${a} is ${v / a}. At most ${a} numbers have to be tried.`)
        return m.done()
      }
      m.step(`${v} leaves ${v % a}`, `${a} does not divide ${v}. Add ${n}.`)
    }
  },
}

/* ------------------------------------------------------------- own inverses in a product */

const factors: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 's', label: 'Your own sizes, such as 2 4 6', tries: d.tries, max: 14 }],
  make(_, { s }) {
    const sizes = s.split(/[\s,x×]+/i).filter(Boolean).map(Number)
    if (!sizes.length || sizes.length > 4 || sizes.some((n) => !Number.isInteger(n) || n < 1 || n > 8)) throw new Error('Write 1 to 4 sizes from 1 to 8, such as 2 3 4.')
    const m = start('factors', sizes.map((n) => `Z${n}`).join(' × '))
    const rows = sizes.map((n, k) => {
      const a = m.array(`f${k}`, Array.from({ length: n }, (_, i) => i), { title: `Z${n}`, index: false })
      a.s.dense = true
      return a
    })
    m.step('One row for each part', `An element of the product takes one number from each row. It is its own inverse exactly when each of its numbers is.`)
    const own = sizes.map((n) => Array.from({ length: n }, (_, i) => i).filter((i) => (2 * i) % n === 0))
    sizes.forEach((n, k) => {
      rows[k].mark(own[k], 'active')
      m.step(`Z${n}: ${own[k].length} of ${n}`, n % 2 ? `2x = 0 mod ${n} only for x = 0, because ${n} is odd.` : `2x = 0 mod ${n} for x = 0 and for the half, x = ${n / 2}.`)
      rows[k].mark(own[k], 'focus')
    })
    const c = own.map((x) => x.length)
    m.step(`${c.join(' × ')} = ${c.reduce((a, b) => a * b, 1)}`, `Choose freely in each row. Every even size gives a factor 2 and every odd size a factor 1. The identity is counted too.`)
    return m.done()
  },
}

/* ------------------------------------------------------------- blocks of equal size */

const tiles: View<{ n: number; k: number }> = {
  controls: (d) => [
    { kind: 'number', key: 'n', label: 'Group', min: 2, max: 24, value: d.n },
    { kind: 'number', key: 'k', label: 'Block', min: 1, max: 12, value: d.k },
  ],
  make(_, i) {
    const n = +i.n
    const k = Math.min(+i.k, n)
    const m = start('tiles', `Can blocks of ${k} cover ${n}?`)
    const across = k <= 6
    const lines = Math.ceil(n / k)
    const g = m.grid('g', Array.from({ length: across ? lines : k }, (_, r) => Array.from({ length: across ? k : lines }, (__, c) => ((across ? r * k + c : c * k + r) < n ? '·' : null))))
    g.s.dense = true
    const cell = (b: number, j: number): [number, number] => (across ? [b, j] : [j, b])
    m.step(`${n} elements`, `A subgroup of size ${k} and its shifts would cut the group into blocks of exactly ${k}, without overlap.`)
    const whole = Math.floor(n / k)
    const per = Math.ceil(whole / 5)
    for (let b = 0; b < whole; b += per) {
      for (let x = b; x < Math.min(whole, b + per); x++) for (let j = 0; j < k; j++) g.mark(...cell(x, j), x % 2 ? 'cat2' : 'cat1')
      const done = Math.min(whole, b + per)
      m.step(`${done} block${done === 1 ? '' : 's'}`, `${done * k} of ${n} elements are covered.`)
    }
    const rest = n - whole * k
    for (let j = 0; j < rest; j++) g.mark(...cell(whole, j), 'error')
    if (rest) m.step(`${rest} left over`, `${k} does not divide ${n}, so no subgroup has ${k} elements.`)
    else m.step(`It fits: ${n} = ${whole} × ${k}`, `${k} divides ${n}, so size ${k} is possible. Dividing alone does not promise that such a subgroup exists.`)
    return m.done()
  },
}
const sizes: View<{ tries: string[]; proper?: boolean; from?: number }> = {
  controls: (d) => [{ kind: 'text', key: 'n', label: 'Your own size, such as 60', tries: d.tries, max: 3 }],
  make(d, i) {
    const n = Number(i.n)
    if (!Number.isInteger(n) || n < 2 || n > 200) throw new Error('Write a whole number from 2 to 200.')
    const ds = divisors(n)
    const m = start('sizes', `Subgroups of a group with ${n} elements`)
    const t = m.table('t', ['small', 'partner'], [])
    t.s.tight = true
    m.step(`Which numbers divide ${n}?`, `Divisors come in pairs d × k = ${n}. If a subgroup has d elements, it has k cosets, and the other way round.`)
    const half = ds.filter((x) => x * x <= n)
    const per = Math.ceil(half.length / 4)
    const rows: string[] = []
    for (let j = 0; j < half.length; j += per) {
      m.calm()
      for (const x of half.slice(j, j + per)) {
        const r = t.add([x, n / x])
        rows.push(r)
        t.mark(r, 'active')
      }
      m.step(half.slice(j, j + per).map((x) => `${x} × ${n / x}`).join(', '), j ? 'Go on until the two numbers of a pair meet.' : 'One pair is always there: the identity alone, and the whole group.')
    }
    m.calm()
    const p = half[1] ?? n
    if (d.from) {
      const fit = ds.filter((x) => x >= d.from! && x < n)
      half.forEach((x, k) => [x, n / x].forEach((v, c) => t.mark(rows[k], fit.includes(v) ? 'active' : 'muted', c)))
      m.step(fit.length ? `Left: ${list(fit.map(String), 'or')}` : 'Nothing is left', `At least ${d.from} and smaller than ${n}: strike out all the others.`)
    } else if (p === n) m.step(`${n} is prime`, `Only 1 and ${n} divide it. Such a group has no subgroups in between, and every element except the identity generates it.`)
    else {
      t.mark(rows[1], 'active', 1)
      m.step(`The largest proper size: ${n / p}`, `It is the partner of ${p}, the smallest prime that divides ${n}: ${n} ÷ ${p} = ${n / p}.`)
    }
    return m.done()
  },
}

/* ------------------------------------------------------------- abelian groups of order n */

const abelian: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 'n', label: 'Your own order, such as 36', tries: d.tries, max: 4 }],
  make(_, i) {
    const n = Number(i.n)
    if (!Number.isInteger(n) || n < 2 || n > 2000) throw new Error('Write a whole number from 2 to 2000.')
    const pp = primePowers(n)
    if (pp.some(([, k]) => k > 6)) throw new Error('One prime appears more than 6 times. Choose another number.')
    const m = start('abelian', `Abelian groups of order ${n}`)
    const t = m.table('t', ['part', 'split', 'ways'], [])
    t.s.tight = true
    t.s.textMode = 'wrap'
    t.s.wrapMax = 116
    m.step(`${n} = ${pp.map(([p, k]) => `${p}${k > 1 ? sup(k) : ''}`).join(' × ')}`, 'Factor the order. Each prime is treated alone, and only its exponent matters.')
    for (const [p, k] of pp) {
      m.calm()
      const parts = partitions(k)
      const r = t.add([`${p}${k > 1 ? sup(k) : ''}`, parts.map((x) => x.join('+')).join(', '), parts.length])
      t.mark(r, 'active')
      m.step(`The exponent ${k}: ${parts.length} way${parts.length === 1 ? '' : 's'}`, clip(k === 1 ? `Only Z${p}.` : `${list(parts.slice(0, 5).map((x) => `${x.join(' + ')} is ${x.map((e) => `Z${p ** e}`).join(' × ')}`))}${parts.length > 5 ? ', and so on' : ''}.`))
    }
    m.calm()
    const ways = pp.map(([, k]) => partitions(k).length)
    m.step(`${ways.length > 1 ? `${ways.join(' × ')} = ` : ''}${ways.reduce((a, b) => a * b, 1)} abelian group${ways.reduce((a, b) => a * b, 1) === 1 ? '' : 's'}`, 'Choose one split for each prime and multiply the ways. Every abelian group of this order is one of these, with other names.')
    return m.done()
  },
}

/* ------------------------------------------------------------- sort a word with ba = ab or ba = a⁻¹b */

const sortWord: View<{ tries: string[]; m: number; n: number; rule?: 'swap' | 'turn' }> = {
  controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own word of a and b, such as babab', tries: d.tries, max: 7 }],
  make(d, { w }) {
    if (!/^[ab]{1,7}$/.test(w)) throw new Error('Use 1 to 7 letters a and b.')
    const turn = d.rule === 'turn'
    const flip = d.m - 1
    const m = start('sort', turn ? `a${sup(d.m)} = b${sup(d.n)} = e, ba = a⁻¹b` : `a${sup(d.m)} = b${sup(d.n)} = e, ba = ab`)
    const row = new Row(m, 'w', [...w])
    let now = [...w]
    m.step('Bring every a to the front', turn ? `The rule ba = a⁻¹b moves an a past a b, but turns it into a⁻¹, which is a${sup(flip)}.` : 'The rule ba = ab lets an a pass a b.')
    for (let guard = 0; guard < 24; guard++) {
      const k = now.findIndex((c, i) => c === 'b' && i + 1 < now.length && now[i + 1] !== 'b')
      if (k < 0) break
      const x = now[k + 1]
      const y = turn ? (x === 'a' ? 'a⁻¹' : 'a') : x
      now = [...now.slice(0, k), y, 'b', ...now.slice(k + 2)]
      if (y === x) row.a.swap(k, k + 1)
      else {
        row.a.swap(k, k + 1)
        row.a.set(k, y)
      }
      row.light(k, k + 1)
      m.step(`b${x} becomes ${y}b`, `The word is now ${now.join('')}.`)
    }
    row.light()
    const i = now.reduce((s, c) => s + (c === 'a' ? 1 : c === 'a⁻¹' ? -1 : 0), 0)
    const j = now.filter((c) => c === 'b').length
    const [p, q] = [((i % d.m) + d.m) % d.m, j % d.n]
    const show = (p ? `a${p > 1 ? sup(p) : ''}` : '') + (q ? `b${q > 1 ? sup(q) : ''}` : '') || 'e'
    m.step(`It is ${show}`, `The a's add up to ${num(i)} and the b's to ${j}. With a${sup(d.m)} = e and b${sup(d.n)} = e only the remainders ${p} and ${q} matter.`)
    m.step(`At most ${d.m} × ${d.n} = ${d.m * d.n} elements`, `Every word can be sorted into aⁱbʲ with i from 0 to ${d.m - 1} and j from 0 to ${d.n - 1}.`)
    return m.done()
  },
}

/* ------------------------------------------------------------- a ladder of names */

interface Ladder {
  /** What is built on what, lowest first, and the rule between two rungs. */
  rungs: string[]
  rules: string[]
  cases: { name: string; /** One reason for each rule passed. */ pass: string[]; /** Why the next one fails; left out at the top. */ fail?: string; end: string }[]
}
const ladder: View<Ladder> = {
  problems: (d) => [
    ...(d.rules.length === d.rungs.length - 1 ? [] : ['one rule fewer than rungs']),
    ...d.cases.filter((c) => c.pass.length + (c.fail ? 1 : 0) > d.rules.length || (!c.fail && c.pass.length < d.rules.length)).map((c) => `${c.name}: give a reason for each rule up to the one that fails`),
  ],
  controls: (d) => [{ kind: 'choice', key: 'c', label: 'Which one', options: d.cases.map((c, k) => [`${k}`, c.name] as [string, string]) }],
  make(d, i) {
    const c = d.cases[+i.c]
    const m = start('ladder', c.name)
    const at = Object.fromEntries(d.rungs.map((r, k) => [r, [0, -k * 0.86] as [number, number]]))
    const g = new Net(m, at, d.rules.map((r, k) => [d.rungs[k], d.rungs[k + 1], r]))
    g.ring = d.rungs[0]
    g.mark(d.rungs[0], 'on')
    g.step(c.name, 'Climb one rule at a time. Stop at the first rule that breaks: the name you stand on is the answer.')
    c.pass.forEach((why, k) => {
      g.calm().markEdge(d.rungs[k], d.rungs[k + 1], 'on').mark(d.rungs[k + 1], 'on')
      g.ring = d.rungs[k + 1]
      g.step(`${cap(d.rules[k])}: yes`, why)
    })
    const k = c.pass.length
    if (c.fail) {
      g.markEdge(d.rungs[k], d.rungs[k + 1], 'bad')
      for (const r of d.rungs.slice(k + 1)) g.mark(r, 'gone')
      g.step(`${cap(d.rules[k])}: no`, c.fail)
    }
    g.ring = undefined
    g.mark(d.rungs[k], 'ok')
    g.step(`It is ${/^[aei]/.test(d.rungs[k]) ? 'an' : 'a'} ${d.rungs[k]}`, c.end)
    return g.done()
  },
}

/* ------------------------------------------------------------- is a relation on a group an equivalence? */

const RULE: Record<string, { name: string; holds: (t: NonNullable<ReturnType<typeof named>>, a: string, b: string, e: string) => boolean }> = {
  conj: { name: 'a = g⁻¹bg for some g', holds: (t, a, b, e) => t.names.some((g) => of(t, of(t, t.names.find((x) => of(t, x, g) === e)!, b), g) === a) },
  inv: { name: 'a = b⁻¹', holds: (t, a, b, e) => of(t, a, b) === e },
  comm: { name: 'ab = ba', holds: (t, a, b) => of(t, a, b) === of(t, b, a) },
  square: { name: 'a² = b²', holds: (t, a, b) => of(t, a, a) === of(t, b, b) },
}
const relation: View<{ group: string; ask: string[] }> = {
  controls: (d) => [{ kind: 'choice', key: 'r', label: 'a is related to b when', options: d.ask.map((k) => [k, RULE[k].name] as [string, string]) }],
  make(d, { r }) {
    const t = named(d.group)!
    const e = t.names.find((x) => t.names.every((y) => of(t, x, y) === y))!
    const on = (a: string, b: string) => RULE[r].holds(t, a, b, e)
    const m = start('relation', `${RULE[r].name}, in ${t.title}`)
    const g = m.grid('g', t.names.map((a) => t.names.map((b) => (on(a, b) ? '1' : '0'))), { rowHeads: t.names, colHeads: t.names })
    g.s.dense = true
    const v = m.table('v', ['Test', ''], [['reflexive', ''], ['symmetric', ''], ['transitive', '']])
    v.s.tight = true
    const at = (x: string) => t.names.indexOf(x)
    m.step(`Related when ${RULE[r].name}`, 'A 1 in row a and column b says that a is related to b. An equivalence relation must pass three tests.')
    const set = (k: number, ok: boolean) => v.set(v.ids()[k], 1, ok ? 'yes' : 'no').mark(v.ids()[k], ok ? 'done' : 'error')
    const rows: [boolean, string, string, [string, string][]][] = []
    const x = t.names.find((a) => !on(a, a))
    rows.push([!x, x ? `${x} is not related to itself` : 'Every a is related to itself', x ? `The diagonal has a 0 at ${x}. One element is enough to fail.` : 'The diagonal is full of 1s.', x ? [[x, x]] : t.names.map((a) => [a, a])])
    const s = t.names.flatMap((a) => t.names.map((b) => [a, b])).find(([a, b]) => on(a, b) && !on(b, a))
    rows.push([!s, s ? 'Not symmetric' : 'The table is its own mirror image', s ? `${s[0]} is related to ${s[1]}, not the other way.` : 'Whenever a is related to b, b is related to a.', s ? [[s[0], s[1]]] : []])
    const y = t.names.flatMap((a) => t.names.flatMap((b) => t.names.map((c) => [a, b, c]))).find(([a, b, c]) => on(a, b) && on(b, c) && !on(a, c))
    rows.push([!y, y ? `${y[0]} to ${y[1]} to ${y[2]}, but not ${y[0]} to ${y[2]}` : 'Two steps are always one step', y ? `${y[0]} is related to ${y[1]}, and ${y[1]} to ${y[2]}. The 1 for ${y[0]} and ${y[2]} is missing.` : 'If a is related to b and b to c, then a is related to c.', y ? [[y[0], y[2]]] : []])
    rows.forEach(([ok, title, why, cells], k) => {
      m.calm()
      paintAll(g)
      for (const [a, b] of cells) g.mark(at(a), at(b), ok ? 'active' : 'error')
      set(k, ok)
      m.step(title, why)
    })
    paintAll(g)
    const bad = rows.findIndex((q) => !q[0])
    m.step(bad < 0 ? 'An equivalence relation' : 'Not an equivalence relation', bad < 0 ? `All three tests passed in ${t.title}. To be sure for every group, prove the three lines with letters.` : 'One failed test in one group is enough to refuse it for “every group”.')
    return m.done()
  },
}

/* ------------------------------------------------------------- repeated squaring */

const squares: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 'p', label: 'Your own, such as 13^99 mod 17', tries: d.tries, max: 24 }],
  make(_, { p }) {
    const q = /^(\d{1,3})\s*\^\s*(\d{1,4})\s+mod\s+(\d{1,4})$/i.exec(p.trim())
    if (!q) throw new Error('Write it as 13^99 mod 17.')
    const [a, e, n] = q.slice(1).map(Number)
    if (n < 2 || e < 1) throw new Error('Use a power of at least 1 and a modulus of at least 2.')
    if (e > 1023) throw new Error('Use a power up to 1023.')
    const m = start('squares', `${a}${sup(e)} mod ${n}`)
    const bits = e.toString(2).split('').reverse()
    const t = m.table('t', ['power', 'value', 'take'], [])
    t.s.tight = true
    m.step(`${e} = ${bits.map((b, k) => (b === '1' ? 2 ** k : 0)).filter(Boolean).reverse().join(' + ')}`, 'Write the exponent as a sum of powers of 2. Then only squares are needed.')
    let v = a % n
    const taken: number[] = []
    bits.forEach((b, k) => {
      m.calm()
      const r = t.add([`${a}${sup(2 ** k)}`, v, b === '1' ? 'yes' : ''])
      t.mark(r, 'active')
      if (b === '1') taken.push(v)
      m.step(`${a}${sup(2 ** k)} = ${v}`, `${k ? `Square the line above and reduce mod ${n}.` : `Start with ${a} mod ${n}.`} ${b === '1' ? `${2 ** k} is in the sum, so take it.` : `${2 ** k} is not in the sum.`}`)
      v = (v * v) % n
    })
    m.calm()
    t.ids().forEach((r, k) => bits[k] === '1' && t.mark(r, 'visited'))
    m.step(`${taken.join(' × ')}${taken.length > 1 ? ' ' : ' '}gives ${power(a, e, n)}`, `Multiply the taken values and reduce mod ${n} after each step. ${a}${sup(e)} = ${power(a, e, n)} mod ${n}.`)
    return m.done()
  },
}

/* ------------------------------------------------------------- ℤn: ring, domain or field */

const field: View<{ n: number }> = {
  controls: (d) => [{ kind: 'number', key: 'n', label: 'mod', min: 2, max: 8, value: d.n }],
  make(_, i) {
    const n = +i.n
    const names = Array.from({ length: n - 1 }, (_, k) => `${k + 1}`)
    const m = start('field', `Z${n} without 0, under ×`)
    const t = { names, cells: names.map((a) => names.map((b) => `${(+a * +b) % n}`)), sign: '×', title: `× mod ${n}` }
    const g = cayley(m, t)
    m.step(`${names.join(', ')} multiplied mod ${n}`, `Z${n} is a commutative ring with 1. Is it a field? Then every number except 0 needs an inverse. Look for two things: a 0, and a 1 in every row.`)
    const zero = names.flatMap((a) => names.map((b) => [+a, +b])).filter(([a, b]) => (a * b) % n === 0)
    zero.forEach(([a, b]) => g.mark(a - 1, b - 1, 'error'))
    if (zero.length) {
      m.step(`${zero[0][0]} × ${zero[0][1]} = 0 mod ${n}`, `Two numbers that are not 0 multiply to 0. They are zero divisors, so Z${n} is not an integral domain.`)
      paintAll(g)
      const a = zero[0][0]
      names.forEach((_, c) => g.mark(a - 1, c, 'error'))
      m.step(`The row of ${a} has no 1`, `${a} has no inverse. If it had one, ${a} × ${zero[0][1]} = 0 would give ${zero[0][1]} = 0.`)
      m.step(`Z${n} is a ring, not a field`, `${n} = ${zero[0][0]} × ${n / zero[0][0]} is not prime. Its factors are always zero divisors.`)
      return m.done()
    }
    m.step('No 0 anywhere', `No two of these numbers multiply to 0: Z${n} is an integral domain.`)
    names.forEach((a) => names.forEach((b) => (+a * +b) % n === 1 && g.mark(+a - 1, +b - 1, 'active')))
    m.step('A 1 in every row', 'So every number except 0 has an inverse. A row without 0 and without repeats must meet 1.')
    paintAll(g)
    m.step(`Z${n} is a field`, `${n} is prime. Z${n} is a field exactly when n is prime.`)
    return m.done()
  },
}

/* ------------------------------------------------------------- task: a large power */

const reduce: View<{ a: number; e: number; n: number; clue?: string }> = {
  task(d) {
    const { vals, back } = walk(d.a, d.n)
    if (back || vals[vals.length - 1] !== 1) throw new Error('a and n must share no factor')
    const L = vals.length
    const answer = { L: `${L}`, r: `${d.e % L}`, v: `${power(d.a, d.e, d.n)}` }
    return {
      ask: `Work out ${d.a}${sup(d.e)} mod ${d.n} in three moves.`,
      clue: d.clue,
      gaps: [
        { key: 'L', label: `Smallest k with ${d.a}ᵏ = 1`, max: 3 },
        { key: 'r', label: `${d.e} mod k`, max: 3 },
        { key: 'v', label: 'The answer', max: 3 },
      ],
      answer,
      check(given) {
        const [k, r, v] = ['L', 'r', 'v'].map((x) => Number(given[x] || NaN))
        const g = () => {
          const m = start('reduce', `The powers of ${d.a} mod ${d.n}`)
          const net = new Net(m, circle(vals.map(String), Math.max(0.55, L / 5)), vals.map((x, j) => [`${x}`, `${vals[(j + 1) % L]}`]), { directed: true })
          net.ring = `${vals[0]}`
          net.step(`Start at ${d.a}`, `Each arrow multiplies by ${d.a} and keeps the remainder mod ${d.n}.`)
          net.ring = '1'
          net.mark('1', 'on')
          net.step(`1 comes after ${L} powers`, `So ${d.a}${sup(L)} = 1, and the powers repeat every ${L}.`)
          return net.done()
        }
        if (!k) return { ok: false, say: 'Start with the first gap: multiply until 1 comes.' }
        if (k !== L) return { ok: false, say: power(d.a, k, d.n) === 1 ? `${d.a}${sup(k)} is 1, but a smaller power is 1 already.` : `${d.a}${sup(Math.min(k, 9999))} is ${power(d.a, k, d.n)}, not 1.`, show: g() }
        if (r !== d.e % L) return { ok: false, say: `Divide ${d.e} by ${L} and keep the remainder.` }
        if (v !== power(d.a, d.e, d.n)) return { ok: false, say: `Now take ${d.a}${sup(r)} mod ${d.n}${r === 0 ? ': a whole number of rounds ends at 1' : ''}.` }
        return { ok: true, say: `Right: ${d.a}${sup(d.e)} = ${r === 0 ? `(${d.a}${sup(L)})${sup(d.e / L)}` : `${d.a}${sup(r)}`} = ${v} mod ${d.n}.` }
      },
    }
  },
}

export const stepViews = {
  proof: view(proof), cancel: view(cancel), inverse: view(inverseView), addn: view(addn), factors: view(factors), tiles: view(tiles), sizes: view(sizes), abelian: view(abelian),
  sort: view(sortWord), ladder: view(ladder), relation: view(relation), squares: view(squares), field: view(field), reduce: view(reduce),
}
