/* Nexora Motion, discrete: the figures of lesson 8.1, the product, sum and complement rules. */
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { Net } from '../net/net.ts'
import { cells, sheet, Wall, whole } from './kit.ts'
import { big, choose, every, factorise, layers, many, product, range, sum, sup, times } from './math.ts'

const EYE = 'Counting'
type Rule = 'any' | 'next' | 'all'
interface Tree {
  tries: string[]
  rule?: Rule
  /** The leaves that are asked for: those with exactly `n` of one choice. */
  keep?: { of: string; n: number }
  /** What one leaf is called. */
  leaf?: string
}

export type Ends = 'any' | 'even' | 'odd' | 'five'
export interface Row {
  name: string
  /** Choices for each place, first to last. */
  ways: number[]
  /** The order in which the places are filled. */
  order: number[]
}
/** The cases for numbers with `len` digits: the last digit decides even or odd, and 0 may not come first. */
export function digitRows(len: number, ends: Ends, repeat: boolean): Row[] {
  const last = { any: 10, even: 5, odd: 5, five: 2 }[ends]
  const zero = ends !== 'odd'
  const inner = range(len - 2, 1)
  if (len === 1) return [{ name: 'choices', ways: [last - Number(zero)], order: [0] }]
  if (repeat) return [{ name: 'choices', ways: [9, ...inner.map(() => 10), last], order: [len - 1, 0, ...inner] }]
  if (ends === 'any') return [{ name: 'choices', ways: [9, ...range(len - 1).map((i) => 9 - i)], order: range(len) }]
  const fill = (first: number, end: number): number[] => [first, ...inner.map((i) => 9 - i), end]
  const order = [len - 1, 0, ...inner]
  return [...(zero ? [{ name: 'ends in 0', ways: fill(9, 1), order }] : []), { name: zero ? 'other end' : 'choices', ways: fill(8, last - Number(zero)), order }]
}

export type Pattern = 'equal' | 'aa' | 'a'
export const HAS: Record<Pattern, (s: string) => boolean> = { equal: (s) => /(.)\1/.test(s), aa: (s) => s.includes('aa'), a: (s) => s.includes('a') }
const NAME: Record<Pattern, string> = { equal: 'two equal neighbours', aa: 'aa somewhere', a: 'at least one a' }
/** Strings of each length 1 … n without the pattern. */
export function without(k: number, n: number, p: Pattern): number[] {
  // Ending in a, and not.
  let [x, y] = p === 'a' ? [0, k - 1] : [1, k - 1]
  const out = [x + y]
  for (let i = 1; i < n; i++) {
    ;[x, y] = p === 'equal' ? [y, (k - 1) * x + (k - 2) * y] : p === 'aa' ? [y, (k - 1) * (x + y)] : [0, (k - 1) * y]
    out.push(x + y)
  }
  return out
}

export type Which = 'all' | 'even' | 'odd' | 'square'
export const mayUse = (w: Which, p: number, e: number) => (w === 'even' ? p !== 2 || e > 0 : w === 'odd' ? p !== 2 || e === 0 : w === 'square' ? e % 2 === 0 : true)

export const rules: Views = {
  /** A tree of choices grows place by place. */
  choices: view<Tree>({
    controls: (d) => [{ kind: 'text', key: 't', label: 'Your own places, such as a b | x y z', tries: d.tries, max: 30 }],
    make(d, { t }) {
      const lists = t.split('|').map((p) => p.trim().split(/\s+/).filter(Boolean))
      if (lists.length > 4 || lists.some((l) => !l.length)) throw new Error('Write 1 to 4 places with | between them, and at least one choice in each.')
      if (lists.flat().some((x) => [...x].length > 3)) throw new Error('Give every choice a name of at most 3 characters.')
      const rule = d.rule ?? 'any'
      const ok = (p: string[]) => rule === 'any' || p.every((x, i) => (rule === 'next' ? x !== p[i - 1] : !p.slice(0, i).includes(x)))
      const levels = range(lists.length, 1).map((n) => every(lists.slice(0, n)).filter(ok))
      const leaves = levels[levels.length - 1]
      if (leaves.length > 12) throw new Error('That tree has more than 12 ends. Leave out a choice or a place.')
      if (!leaves.length) throw new Error('No way is left with this rule. Add a choice.')
      const key = (p: string[]) => `p${p.join('/')}`
      const y: Record<string, number> = {}
      const at = (p: string[]): number => (y[key(p)] ??= p.length === lists.length ? leaves.findIndex((l) => key(l) === key(p)) : (() => {
        const kids = (levels[p.length] ?? []).filter((q) => key(q.slice(0, -1)) === key(p)).map(at)
        return kids.length ? sum(kids) / kids.length : 0
      })())
      const live = levels.map((l) => l.filter((p) => leaves.some((q) => key(q.slice(0, p.length)) === key(p))))
      const m = motion({ id: 'counting-choices', eyebrow: EYE, title: 'One choice after another' })
      const n = new Net(m, { root: [0, at([]) * 0.42] })
      n.node('root').label = ''
      n.step(`${many(lists.length, 'place')} to fill`, 'We fill them one after another. Every branch will be one way to go on.')
      let before = 1
      const counts: number[] = []
      live.forEach((level, i) => {
        n.calm(true)
        for (const p of level) n.add(key(p), [(i + 1) * 0.85, at(p) * 0.42], { label: p[i], tone: 'seen' }).join(i ? key(p.slice(0, -1)) : 'root', key(p))
        const each = [...new Set((i ? live[i - 1] : [[]]).map((q) => level.filter((p) => key(p.slice(0, i)) === key(q)).length))]
        const how = rule === 'next' && i ? 'It must differ from the one before.' : rule === 'all' && i ? 'What is used is gone.' : 'Each branch splits the same way.'
        if (each.length === 1) counts.push(each[0])
        n.step(`Place ${i + 1}: ${each.length === 1 ? many(each[0], 'choice') : 'not the same for every branch'}`, each.length === 1 ? `${how} ${before} × ${each[0]} = ${level.length}.` : `The branches split differently, so here we add: ${level.length} in all.`)
        before = level.length
      })
      n.calm(true)
      const name = d.leaf ?? 'way'
      if (d.keep) {
        const { of, n: want } = d.keep
        const good = leaves.filter((l) => l.filter((x) => x === of).length === want)
        for (const l of leaves) n.mark(key(l), good.includes(l) ? 'on' : 'gone')
        n.step(`${good.length} of the ${leaves.length} have ${of} exactly ${want === 1 ? 'once' : want === 2 ? 'twice' : `${want} times`}`, `Choose the ${want} places that take ${of}: C(${lists.length}, ${want}) = ${choose(lists.length, want)}. The others are fixed.`)
      } else {
        n.mark(leaves.map(key), 'on')
        n.step(`${counts.length === lists.length && counts.length > 1 ? `${times(counts)} = ` : ''}${many(leaves.length, name)}`, counts.length === lists.length ? 'Every end of the tree is one way. Equal splitting is what lets us multiply.' : 'Every end of the tree is one way. The splitting was not equal, so there is no single product.')
      }
      return n.done()
    },
  }),

  /** Numbers with different or repeated digits: the place with the strictest rule first. */
  digits: view<{ len: number; ends: Ends; repeat: 'yes' | 'no' }>({
    controls: (d) => [
      { kind: 'number', key: 'len', label: 'Digits', min: 2, max: 5, value: d.len },
      { kind: 'choice', key: 'ends', label: 'The number is', options: [['even', 'even'], ['odd', 'odd'], ['five', 'multiple of 5'], ['any', 'any number']], value: d.ends },
      { kind: 'choice', key: 'repeat', label: 'Digits may repeat', options: [['no', 'all digits differ'], ['yes', 'digits may repeat']], value: d.repeat },
    ],
    make(_, i) {
      const len = +i.len
      const rows = digitRows(len, i.ends as Ends, i.repeat === 'yes')
      const m = motion({ id: 'counting-digits', eyebrow: EYE, title: 'The strictest place first' })
      const g = m.grid('g', [...range(len), len].map(() => rows.map(() => '·')), { rowHeads: [...range(len, 1).map((k) => (k === 1 ? 'first digit' : k === len ? 'last digit' : `digit ${k}`)), 'numbers'], colHeads: rows.map((r) => r.name) })
      g.s.dense = true
      const two = rows.length > 1
      m.step(two ? 'Two cases: is the last digit 0?' : i.ends === 'any' ? 'The first digit may not be 0' : 'The last digit decides', two ? 'If 0 stands last, it is used up and the first digit is free of worry. If not, 0 is still there and may not come first.' : i.ends === 'any' ? 'It has the only extra rule, so fill it first.' : 'Fill the last place first, then the first place, which may not be 0.')
      const no = i.repeat === 'no'
      rows.forEach((r, k) => {
        const why = (p: number) => (p === len - 1 && i.ends !== 'any' ? (r.name === 'ends in 0' ? 'Only the 0.' : `${r.ways[p]} digits make the number ${i.ends === 'five' ? 'a multiple of 5' : i.ends}.`) : p === 0 ? `Not 0${no && r.ways[0] === 8 ? ', and not the last digit' : ''}.` : no ? 'What is used is gone.' : 'All ten digits.')
        r.order.forEach((p, j) => {
          m.calm()
          g.set(p, k, r.ways[p])
          m.mark(g.at(p, k), 'active')
          if (j === 0 || j === 1) m.step(`${two ? `${r.name}, ` : ''}${p === 0 ? 'first' : p === len - 1 ? 'last' : 'second'} digit: ${many(r.ways[p], 'choice')}`.replace(/^./, (c) => c.toUpperCase()), why(p))
        })
        m.calm()
        g.set(len, k, product(r.ways))
        m.mark(g.at(len, k), 'active')
        m.step(`${two ? `${r.name[0].toUpperCase()}${r.name.slice(1)}: ` : ''}${times(r.ways)} = ${big(product(r.ways))}`, len > 2 ? `${why(1)} Then multiply the choices.` : 'Multiply the choices.')
      })
      if (two) m.step(`${rows.map((r) => big(product(r.ways))).join(' + ')} = ${big(sum(rows.map((r) => product(r.ways))))}`, 'A number ends in 0 or it does not, never both. So the two cases are added.')
      return m.done()
    },
  }),

  /** Everything minus the strings without the pattern. */
  opposite: view<{ k: 2 | 3; n: number; pattern: Pattern }>({
    controls: (d) => [
      { kind: 'choice', key: 'p', label: 'Count strings with', options: [['equal', 'two equal neighbours'], ['aa', 'aa somewhere'], ['a', 'at least one a']], value: d.pattern },
      { kind: 'choice', key: 'k', label: 'Letters', options: [['2', 'a, b'], ['3', 'a, b, c']], value: `${d.k}` },
      { kind: 'number', key: 'n', label: 'Length', min: 2, max: 6, value: d.n },
    ],
    make(_, i) {
      const [k, n, p] = [+i.k, +i.n, i.p as Pattern]
      const all = k ** n
      const w = without(k, n, p)
      const m = motion({ id: 'counting-opposite', eyebrow: EYE, title: 'Count the opposite' })
      const why = { equal: `Each new letter must differ from the one before it: ${k - 1 === 1 ? '1 choice' : `${k - 1} choices`}.`, aa: 'After an a, the next letter may not be a. After any other letter it is free.', a: `Every place takes one of the ${k - 1 === 1 ? 'other letter only' : `${k - 1} other letters`}.` }[p]
      if (all <= 32) {
        const list = every(range(n).map(() => [...'abc'].slice(0, k))).map((s) => s.join(''))
        const a = new Wall(m, 'a', list)
        m.set({ all })
        m.step(`All ${all} strings`, `${times(range(n).map(() => k))} = ${all}. We want those with ${NAME[p]}, but the others are easier.`)
        for (let l = p === 'a' ? 1 : 2; l <= n; l++) {
          list.forEach((s, j) => a.mark(j, HAS[p](s.slice(0, l)) ? 'muted' : 'focus'))
          const left = list.filter((s) => !HAS[p](s.slice(0, l))).length
          m.step(`Without it up to place ${l}: ${left} left`, why)
        }
        list.forEach((s, j) => a.mark(j, HAS[p](s) ? 'focus' : 'muted'))
        m.set({ without: w[n - 1] })
        m.step(`${all} − ${w[n - 1]} = ${all - w[n - 1]}`, `What is not “without” has ${NAME[p]}. One subtraction, and no string is counted twice.`)
        return m.done()
      }
      const t = sheet(m, 't', ['length', 'all', 'without it'])
      range(n).forEach((j) => {
        m.calm()
        const r = t.add([j + 1, big(k ** (j + 1)), big(w[j])])
        t.mark(r, 'active', 2)
        m.step(`Length ${j + 1}: ${big(w[j])} without it`, j ? why : `One letter alone: ${p === 'a' ? `${w[0]} of ${k} are not a` : `all ${k} are fine`}.`)
      })
      m.calm()
      m.step(`${big(all)} − ${big(w[n - 1])} = ${big(all - w[n - 1])}`, `All strings of length ${n}, minus those without ${NAME[p]}.`)
      return m.done()
    },
  }),

  /** A 0/1 square filled freely except its last row and column. */
  parity: view<{ tries: string[]; want: 'even' | 'odd' }>({
    controls: (d) => [
      { kind: 'text', key: 'b', label: 'Your own free part, such as 101 011', tries: d.tries, max: 15 },
      { kind: 'choice', key: 'w', label: 'Every row and column has', options: [['even', 'an even number of 1s'], ['odd', 'an odd number of 1s']], value: d.want },
    ],
    make(_, { b, w }) {
      const free = b.trim().split(/[\s,]+/).map((r) => [...r].map(Number))
      const [R, C] = [free.length, free[0].length]
      if (R > 4 || C > 4 || !C || free.some((r) => r.length !== C || r.some((x) => x !== 0 && x !== 1))) throw new Error('Write 1 to 4 rows of 0s and 1s, all of the same length (at most 4).')
      const odd = Number(w === 'odd')
      const need = (v: number[]) => (sum(v) + odd) % 2
      const m = motion({ id: 'counting-parity', eyebrow: EYE, title: 'The last ones are forced' })
      const g = m.grid('g', range(R + 1).map((r) => range(C + 1).map((c) => (r < R && c < C ? free[r][c] : null))))
      const F = R * C
      m.step(`${F} cells are free`, `Fill them as you like: 2${sup(F)} = ${big(2 ** F)} ways. The last row and the last column wait.`)
      const col = free.map(need)
      range(R).forEach((r) => m.mark((g.set(r, C, col[r]), g.at(r, C)), 'focus'))
      m.step('The last cell of each row is forced', `It must make the number of 1s in its row ${w}. There is one way, never two.`)
      m.calm()
      const row = range(C).map((c) => need(free.map((r) => r[c])))
      row.forEach((v, c) => m.mark((g.set(R, c, v), g.at(R, c)), 'focus'))
      m.step('The last cell of each column is forced', 'The same reason, column by column.')
      m.calm()
      const [x, y] = [need(row), need(col)]
      g.set(R, C, x === y ? x : '?')
      m.mark(g.at(R, C), x === y ? 'active' : 'error')
      if (x === y) m.step(`The corner agrees: ${big(2 ** F)} squares`, `Its row and its column both ask for ${x}. So every free filling gives exactly one square: 2${sup(F)}.`)
      else m.step('The corner cannot agree: 0 squares', `Its row asks for ${x}, its column for ${y}. ${R + 1} odd rows and ${C + 1} odd columns would give totals of different parity.`)
      return m.done()
    },
  }),

  /** Weights 1, 2, 4, … : one number tells which are in it. */
  weights: view<{ picks: number[]; extra: number }>({
    controls: (d) => [{ kind: 'number', key: 'x', label: 'Extra grams', min: 0, max: sum(d.picks), value: d.extra }],
    problems: (d) => (d.picks.every((p, i) => p === 2 ** i) ? [] : ['picks must be 1, 2, 4, …']),
    make(d, { x }) {
      const m = motion({ id: 'counting-weights', eyebrow: EYE, title: 'Powers of two tell which' })
      const t = sheet(m, 't', ['bag', 'coins', 'heavy?', 'left'])
      const ids = d.picks.map((p, i) => t.add([i + 1, p, '·', '·']))
      let left = +x
      m.step(`${left} grams too many`, 'Each heavy coin adds 1 gram. Start with the bag that gave the most coins.')
      for (let i = ids.length - 1; i >= 0; i--) {
        const p = d.picks[i]
        const yes = left >= p
        if (yes) left -= p
        m.calm()
        t.set(ids[i], 2, yes ? 'yes' : 'no').set(ids[i], 3, left)
        t.mark(ids[i], yes ? 'focus' : 'muted')
        m.step(`Bag ${i + 1}: ${yes ? `take ${p}, ${left} left` : `${p} is too much`}`, yes ? `All smaller bags together have only ${p - 1} coins, so bag ${i + 1} is needed.` : `With bag ${i + 1} heavy there would be more than the grams that are left.`)
      }
      m.calm()
      const on = d.picks.map((_, i) => i + 1).filter((b) => t.get(ids[b - 1], 2) === 'yes')
      m.step(on.length ? `Heavy: ${on.join(', ')}, and no other answer` : 'No bag is heavy', `This is ${x} written in binary. Every number has one binary form, so the answer is forced.`)
      return m.done()
    },
  }),

  /** One axis for each prime: every cell is a divisor. */
  divisors: view<{ tries: string[]; which?: Which }>({
    controls: (d) => [
      { kind: 'text', key: 'n', label: 'Your own number', tries: d.tries, max: 6 },
      { kind: 'choice', key: 'w', label: 'Count', options: [['all', 'all divisors'], ['even', 'even ones'], ['odd', 'odd ones'], ['square', 'perfect squares']], value: d.which ?? 'all' },
    ],
    make(_, { n: text, w }) {
      const [n] = whole(text.length > 3 ? '1' : text, 'Write one whole number.')
      const num = text.length > 3 ? +text : n
      if (!Number.isInteger(num) || num < 2 || num > 100000) throw new Error('Write a whole number from 2 to 100000.')
      const f = factorise(num)
      const which = w as Which
      const m = motion({ id: 'counting-divisors', eyebrow: EYE, title: `${num} = ${f.map(([p, e]) => `${p}${e > 1 ? sup(e) : ''}`).join(' × ')}` })
      // The higher power runs down the page, where there is room.
      const [A, B = [1, 0] as [number, number], ...more] = [...f].sort((a, b) => b[1] - a[1])
      if (B[1] > 3 || A[1] > 9) throw new Error('That grid is too wide to draw. Try a smaller number.')
      const val = (r: number, c: number) => A[0] ** r * B[0] ** c
      const g = m.grid('g', range(A[1] + 1).map((r) => range(B[1] + 1).map((c) => val(r, c))), { rowHeads: range(A[1] + 1).map((r) => `${A[0]}${sup(r)}`), colHeads: range(B[1] + 1).map((c) => `${B[0]}${sup(c)}`) })
      g.s.dense = true
      m.step(`${num} = ${f.map(([p, e]) => `${p}${e > 1 ? sup(e) : ''}`).join(' × ')}`, `A divisor uses each prime from 0 times up to its power.${B[1] ? ` The rows choose the power of ${A[0]}, the columns the power of ${B[0]}.` : ` Here there is one prime, ${A[0]}.`}`)
      const good = ([p, e]: [number, number]) => range(e + 1).filter((x) => mayUse(which, p, x))
      const [ga, gb] = [good(A), B[1] ? good(B) : [0]]
      if (which !== 'all') {
        range(A[1] + 1).forEach((r) => range(B[1] + 1).forEach((c) => g.mark(r, c, ga.includes(r) && gb.includes(c) ? 'focus' : 'muted')))
        m.step({ even: 'Even: at least one 2', odd: 'Odd: no 2 at all', square: 'Square: every power is even' }[which], { even: 'The power 0 of the prime 2 is not allowed. The other primes are free.', odd: 'Only the power 0 of the prime 2 is left. The other primes are free.', square: 'Only the powers 0, 2, 4, … are allowed, for every prime.' }[which])
      }
      if (which === 'all' && B[1]) {
        const r = Math.min(2, A[1])
        g.mark(r, 1, 'active')
        m.step(`${val(r, 1)} = ${A[0]}${r > 1 ? sup(r) : ''} × ${B[0]}`, `One choice of row and one of column give one divisor. The power 0 means: do not use this prime.`)
        g.mark(r, 1, null)
      }
      let now = ga.length * gb.length
      m.step(`${B[1] ? `${ga.length} × ${gb.length} = ` : ''}${many(now, 'cell')}`, 'Each cell is a different divisor, since a number has only one factorisation.')
      for (const [p, e] of more) {
        const c = good([p, e]).length
        m.step(`Prime ${p}: ${now} × ${c} = ${now * c}`, `Each cell may also be multiplied by ${good([p, e]).map((x) => (x ? `${p}${x > 1 ? sup(x) : ''}` : '1')).join(' or ')}. So there ${c === 1 ? 'is 1 copy' : `are ${c} copies`} of the grid.`)
        now *= c
      }
      m.step(`${many(now, { all: 'divisor', even: 'even divisor', odd: 'odd divisor', square: 'square divisor' }[which])}`, `${which === 'all' ? 'Add 1 to every power and multiply' : 'Multiply the allowed choices'}: ${times(f.map((x) => good(x).length))} = ${now}.`)
      return m.done()
    },
  }),

  /** The power of a prime in n!, counted in layers. */
  layers: view<{ n: number; p: '2' | '3' | '5' | '7' | '11'; most: number; zeros?: true }>({
    controls: (d) => [
      { kind: 'number', key: 'n', label: 'n', min: 5, max: d.most, value: d.n },
      ...(d.zeros ? [] : [{ kind: 'choice' as const, key: 'p', label: 'Prime', options: ['2', '3', '5', '7', '11'].filter((p) => d.most / +p <= 30).map((p): [string, string] => [p, p]), value: d.p }]),
    ],
    make(d, i) {
      const [n, p] = [+i.n, d.zeros ? 5 : +i.p]
      const mult = range(Math.floor(n / p), 1).map((k) => k * p)
      const L = layers(n, p)
      const m = motion({ id: 'counting-layers', eyebrow: EYE, title: d.zeros ? `Zeros at the end of ${n}!` : `The power of ${p} in ${n}!` })
      if (!mult.length) {
        new Wall(m, 'a', [`1 … ${n}`])
        m.step(`No multiple of ${p} up to ${n}`, `So ${p} does not divide ${n}! at all.`)
        return m.done()
      }
      const a = new Wall(m, 'a', mult, undefined, false)
      const tally = mult.map(() => 0)
      m.step(`The multiples of ${p} up to ${n}`, d.zeros ? 'A zero at the end needs a 2 and a 5. There are more 2s than 5s, so count the 5s. Only these numbers have any.' : `All other numbers have no factor ${p}, so they give nothing.`)
      L.forEach((c, k) => {
        const q = p ** (k + 1)
        mult.forEach((x, j) => {
          a.mark(j, x % q ? 'muted' : 'focus')
          if (x % q === 0) a.corner(j, `${++tally[j]}`)
        })
        m.step(`Multiples of ${q}: ${n} ÷ ${q} gives ${c}`, k ? `Each of them has one ${p} more, not counted yet.` : `Each gives at least one ${p}.`)
      })
      mult.forEach((_, j) => a.mark(j, null))
      m.step(`${L.length > 1 ? `${L.join(' + ')} = ` : ''}${sum(L)}`, d.zeros ? `${n}! ends in ${many(sum(L), 'zero')}. The small numbers count the 5s.` : `The small numbers count them. ${p}${sup(sum(L))} divides ${n}!, and the next power does not.`)
      return m.done()
    },
  }),

  /** Every start and every end of a substring. */
  substrings: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own string', tries: d.tries, max: 6 }],
    make(_, { s }) {
      if (!/^[A-Za-z0-9]{2,6}$/.test(s)) throw new Error('Write 2 to 6 letters or digits.')
      const n = s.length
      const m = motion({ id: 'counting-substrings', eyebrow: EYE, title: 'Every start and every end' })
      const a = cells(m, 'a', [...s])
      a.s.order!.forEach((id, i) => (m.block(id!).under = `${i + 1}`))
      const g = m.grid('g', range(n).map(() => range(n).map(() => '')), { rowHeads: range(n, 1).map((i) => `from ${i}`), colHeads: range(n, 1).map(String) })
      g.s.dense = true
      let c = 0
      m.step('A substring is a start and an end', 'It takes everything between them. The rows choose the start, the columns the end.')
      range(n).forEach((r) => {
        m.calm(false)
        a.mark(range(n - r, r), 'focus')
        range(n - r, r).forEach((e) => m.mark((g.set(r, e, ++c), g.at(r, e)), 'focus'))
        m.step(`From ${r + 1}: ${many(n - r, 'end')}`, `“${s[r]}” up to “${s.slice(r)}”. The end may not come before the start. So far ${c}.`)
      })
      m.calm(false)
      m.step(`${range(n, 1).reverse().join(' + ')} = ${c}`, `That is n(n + 1) / 2 with n = ${n}: ${n} × ${n + 1} / 2 = ${c}. The empty string is not counted.`)
      const seen = new Set<string>()
      range(n).forEach((r) => range(n - r, r).forEach((e) => {
        const t = s.slice(r, e + 1)
        g.mark(r, e, seen.has(t) ? 'muted' : 'focus')
        seen.add(t)
      }))
      m.step(seen.size === c ? 'All of them are different' : `Only ${seen.size} different ones`, seen.size === c ? 'No two places give the same text, because no letter repeats.' : `The pale places repeat a text that was there before. The formula counts places, not texts.`)
      return m.done()
    },
  }),

  /** Pairs of colours: a square, folded along its diagonal. */
  pairs: view<{ k: number; same: 'yes' | 'no'; need?: number }>({
    controls: (d) => [
      { kind: 'number', key: 'k', label: 'Colours', min: 2, max: 7, value: d.k },
      { kind: 'choice', key: 's', label: 'The same colour twice', options: [['yes', 'one colour twice is fine'], ['no', 'two different colours']], value: d.same },
    ],
    make(d, { k: kk, s }) {
      const k = +kk
      const m = motion({ id: 'counting-pairs', eyebrow: EYE, title: 'Pairs without order' })
      const g = m.grid('g', range(k).map((r) => range(k).map((c) => `${r + 1}${c + 1}`)))
      g.s.dense = true
      m.step(`${k} × ${k} = ${k * k} ordered pairs`, 'The first colour chooses the row, the second the column.')
      range(k).forEach((r) => range(k).forEach((c) => g.mark(r, c, r > c ? 'muted' : null)))
      m.step('21 is the same pair as 12', `Each pair of two different colours stands there twice. Keep one of the two: ${k * k - k} / 2 = ${choose(k, 2)}.`)
      const yes = s === 'yes'
      range(k).forEach((r) => g.mark(r, r, yes ? 'focus' : 'muted'))
      const all = choose(k, 2) + (yes ? k : 0)
      m.step(yes ? `The diagonal: ${k} pairs of one colour` : 'The diagonal goes too', yes ? 'They have no twin, so they are not halved.' : 'The two colours must differ.')
      range(k).forEach((r) => range(k).forEach((c) => g.mark(r, c, r > c || (r === c && !yes) ? 'muted' : 'focus')))
      const fits = d.need ? (all >= d.need ? ` That is enough for ${d.need}.` : ` That is too few for ${d.need}.`) : ''
      m.step(yes ? `${choose(k, 2)} + ${k} = ${all}` : `C(${k}, 2) = ${all}`, `${yes ? `k(k + 1) / 2 pairs with k = ${k}.` : `k(k − 1) / 2 pairs with k = ${k}.`}${fits}`)
      return m.done()
    },
  }),
}
