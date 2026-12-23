/* Chapter 7: groups drawn as dots: jumps round a circle, inverses, cosets, classes, subgroups. */
import { view, type View } from '../../compiler/view.ts'
import { circle, columns, levels } from '../graph.ts'
import { Net, type Pair, type Places } from '../net/net.ts'
import { tapped, type NetColour, type NetTap } from '../net/picture.ts'
import { classes, clip, conjugate, cosets, divisors, firstFault, gcd, generated, identity, inverse, isomorphism, list, of, order, power, readStructure, sup, walk, type Table } from './algebra.ts'
import { say, start } from './draw.ts'

const group = (text: string, most = 12): Table => {
  const t = readStructure(text, most)
  const v = firstFault(t)
  if (v.gate) throw new Error(`This is not a group: ${v.gate === 'inverses' ? `${v.who[0]} has no inverse` : v.gate === 'identity' ? 'there is no identity' : `it is not ${v.gate}`}.`)
  return t
}
const elements = (t: Table, text: string) => {
  const xs = [...new Set(text.split(/[\s,]+/).filter(Boolean))]
  const odd = xs.find((x) => !t.names.includes(x))
  if (odd) throw new Error(`${odd} is not an element of ${t.title}. Use ${t.names.join(' ')}.`)
  return xs
}
const zn = (n: number) => Array.from({ length: n }, (_, i) => `${i}`)

/* ------------------------------------------------------------- jumping round ℤn */

const jump: View<{ n: number; a: number }> = {
  controls: (d) => [
    { kind: 'number', key: 'n', label: 'Places n', min: 2, max: 12, value: d.n },
    { kind: 'number', key: 'a', label: 'Jump by', min: 0, max: 11, value: d.a },
  ],
  make(_, i) {
    const n = +i.n
    const a = +i.a % n
    const m = start('jump', `Jump by ${a} on ${n} places`)
    const g = new Net(m, circle(zn(n)), [], { directed: true })
    g.ring = '0'
    g.mark('0', 'on')
    g.step('Start at 0', `The group is 0 to ${n - 1} under + mod ${n}. Add ${a} again and again, and mark every place you land on.`)
    const order = n / gcd(a, n)
    if (a === 0) {
      g.step('Jumping by 0 goes nowhere', 'The identity generates only itself: order 1.')
      return g.done()
    }
    const per = order > 8 ? 2 : 1
    let at = 0
    for (let k = 1; k <= order; ) {
      const from = at
      const path: string[] = [`${at}`]
      g.calm()
      for (let j = 0; j < per && k <= order; j++, k++) {
        const to = (at + a) % n
        g.join(`${at}`, `${to}`, { tone: 'now' })
        at = to
        g.mark(`${at}`, 'on')
        path.push(`${at}`)
      }
      g.ring = `${at}`
      if (k <= order) g.step(path.join(' → '), `${from} + ${a}${path.length > 2 ? ` + ${a}` : ''} = ${from + a * (path.length - 1)}${from + a * (path.length - 1) >= n ? `, and mod ${n} that is ${at}` : ''}.`)
    }
    for (const e of g.edges.values()) e.tone = 'seen'
    g.step(order === n ? `${a} is a generator` : `Home after ${order} jumps: ${a} has order ${order}`, order === n ? `It landed on all ${n} places before it came home. ${a} and ${n} share no factor.` : `It meets ${order} of ${n} places. gcd(${a}, ${n}) = ${gcd(a, n)}, and the order is ${n} ÷ ${gcd(a, n)} = ${order}.`)
    return g.done()
  },
}

/* ------------------------------------------------------------- powers modulo n */

const powersView: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 'p', label: 'Your own, such as 7^222 mod 10', tries: d.tries, max: 24 }],
  make(_, { p }) {
    const q = /^(\d{1,4})\s*\^\s*(\d{1,6})\s+mod\s+(\d{1,3})$/i.exec(p.trim())
    if (!q) throw new Error('Write it as 3^51 mod 5.')
    const [a, e, n] = q.slice(1).map(Number)
    if (n < 2) throw new Error('The modulus must be at least 2.')
    if (e < 1) throw new Error('Use a power of at least 1.')
    const { vals, back } = walk(a, n)
    if (vals.length > 16) throw new Error(`The powers of ${a} mod ${n} take ${vals.length} different values. Choose numbers with at most 16.`)
    const m = start('powers', `${a}${sup(e)} mod ${n}`)
    const L = vals.length - back
    // Values before the round stand on a tail; the rest go round.
    const ids = vals.map(String)
    const r = Math.max(0.55, L / 5)
    const ringAt = L === 1 ? { [ids[back]]: [0, 0] as [number, number] } : circle(ids.slice(back), r)
    const at: Places = { ...ringAt }
    ids.slice(0, back).forEach((v, k) => (at[v] = [ringAt[ids[back]][0] - (back - k) * 0.62, ringAt[ids[back]][1] - (L === 1 ? 0 : 0.35)]))
    const g = new Net(m, at, [], { directed: true })
    const small = a % n
    const first = `${small}`
    g.ring = first
    g.mark(first, 'on')
    g.step(`Start at ${a}${a >= n ? ` = ${small} mod ${n}` : ''}`, `Multiply by ${small} each time and keep only the remainder mod ${n}. The dots are the remainders that will come.`)
    const jumps = [...vals.slice(1), vals[back]]
    const per = Math.ceil(jumps.length / 6)
    for (let k = 0; k < jumps.length; k += per) {
      g.calm()
      const part = jumps.slice(k, k + per)
      part.forEach((v, j) => {
        g.join(`${vals[k + j]}`, `${v}`, { tone: 'now' })
        g.mark(`${v}`, 'on')
      })
      const last = part[part.length - 1]
      g.ring = `${last}`
      const lastOne = k + per >= jumps.length
      if (lastOne) for (const x of g.edges.values()) x.tone = 'seen'
      const said = part.map((v, j) => `${small}${sup(k + j + 2)} = ${v}`).join(', ')
      if (!lastOne) g.step(`Up to ${small}${sup(k + part.length + 1)} = ${last}`, `${said}.`)
      else g.step(L === 1 ? `It stays at ${last}` : `The round has length ${L}`, `${said}: ${back ? `we are back at ${last}, but ${back === 1 ? 'the first value never returns' : `the first ${back} values never return`}` : `back at the start`}. From now on every ${L === 1 ? 'power' : `${L} steps`} repeat${L === 1 ? 's' : ''}.`)
    }
    const res = power(a, e, n)
    g.calm(true)
    g.mark(ids, null)
    if (e <= vals.length) {
      g.ring = `${res}`
      g.mark(`${res}`, 'ok')
      g.step(`${a}${sup(e)} = ${res} mod ${n}`, 'The power is small enough to read off directly.')
      return g.done()
    }
    const rest = (e - back) % L
    const place = back + (rest === 0 ? L : rest)
    g.ring = `${res}`
    g.mark(`${res}`, 'ok')
    const cut = back ? `Leave out the ${back} step${back > 1 ? 's' : ''} before the round: ${e} − ${back} = ${e - back}. ` : ''
    g.step(`${a}${sup(e)} = ${res} mod ${n}`, `${cut}${e - back} = ${Math.floor((e - back) / L)} × ${L} + ${rest}. Whole rounds change nothing${rest === 0 ? `, so it stops where a round ends: at ${res}.` : `, so it is the same as ${small}${sup(place)} = ${res}.`}`)
    return g.done()
  },
}

/* ------------------------------------------------------------- each element and its inverse */

const pairing: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 's', label: 'Your own group, such as Z8, U15 or S3', tries: d.tries, max: 40 }],
  make(_, { s }) {
    const t = group(s)
    const e = identity(t)!
    const m = start('pairing', `Inverses in ${t.title}`)
    const g = new Net(m, circle(t.names))
    g.mark(e, 'on')
    g.step(`${t.names.length} elements, identity ${e}`, `Join every element with its inverse: the one that takes it to ${e}. The identity is its own inverse.`)
    const pairs = t.names.map((a) => [a, inverse(t, a)!]).filter(([a, b]) => t.names.indexOf(a) < t.names.indexOf(b))
    for (const [a, b] of pairs) {
      g.calm().join(a, b, { tone: 'now' }).mark([a, b], 'now')
      g.step(`${a} with ${b}`, `${say(t, a, b)} = ${e}, so each is the inverse of the other. They leave the count as a pair.`)
    }
    for (const x of g.edges.values()) x.tone = 'seen'
    const own = t.names.filter((a) => inverse(t, a) === a)
    const left = own.filter((a) => a !== e)
    g.mark(t.names, null).mark(e, 'on')
    if (left.length) {
      g.mark(left, 'now')
      g.step(`Left over: ${list(left)}`, `${list(left.slice(0, 4).map((a) => `${say(t, a, a)} = ${e}`))}${left.length > 4 ? ' and so on' : ''}. Their partner is the element itself.`)
    }
    g.mark(own, 'on')
    const n = t.names.length
    const paired = n - own.length
    g.step(own.length === 1 ? `Only ${own[0]} is its own inverse` : `${own.length} are their own inverse`, `${own.length === 1 ? '' : `${list(own)}. `}${paired ? `The others left in pairs, so ${n} − ${paired} = ${own.length}.` : 'Nobody left in a pair.'} ${n % 2 ? 'With an odd number of elements, only the identity can be left.' : 'With an even number of elements, someone besides the identity is always left.'}`)
    return g.done()
  },
}

/* ------------------------------------------------------------- two groups side by side */

const compare: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 'g', label: 'Two groups, such as Z4 and Z2xZ2', tries: d.tries, max: 24 }],
  make(_, { g: text }) {
    const two = text.split(/\s*(?:and|,|;)\s*/).filter(Boolean)
    if (two.length !== 2) throw new Error('Write two groups with “and” between them, such as Z6 and S3.')
    const [s, t] = two.map((x) => group(x, 8))
    const m = start('compare', `${s.title} and ${t.title}`)
    const [L, R] = [s.names.map((a) => `l${a}`), t.names.map((a) => `r${a}`)]
    const n = new Net(m, columns(L, R, 2))
    s.names.forEach((a) => n.label(`l${a}`, a))
    t.names.forEach((a) => n.label(`r${a}`, a))
    n.step(`${s.title} and ${t.title}`, s.names.length === t.names.length ? `Both have ${s.names.length} elements. Are they the same group with other names? Compare the orders of the elements.` : `One has ${s.names.length} elements and the other ${t.names.length}.`)
    if (s.names.length !== t.names.length) {
      n.step('Different sizes', 'Two groups can be the same only when they have equally many elements.')
      return n.done()
    }
    const O = (x: Table) => x.names.map((a) => order(x, a))
    const count = (x: Table) => {
      const c = new Map<number, number>()
      for (const k of O(x)) c.set(k, (c.get(k) ?? 0) + 1)
      return [...c].sort((a, b) => a[0] - b[0])
    }
    const words = (x: Table) => list(count(x).map(([k, c]) => `${c} of order ${k}`))
    s.names.forEach((a, k) => n.tag(`l${a}`, O(s)[k]))
    n.step(`Orders in ${s.title}`, `${words(s)}. The number beside an element is its order.`)
    t.names.forEach((a, k) => n.tag(`r${a}`, O(t)[k]))
    n.step(`Orders in ${t.title}`, `${words(t)}.`)
    const [cs, ct] = [new Map(count(s)), new Map(count(t))]
    const k = [...new Set([...cs.keys(), ...ct.keys()])].sort((a, b) => b - a).find((x) => cs.get(x) !== ct.get(x))
    if (k !== undefined) {
      const bad = [...s.names.filter((a) => order(s, a) === k).map((a) => `l${a}`), ...t.names.filter((a) => order(t, a) === k).map((a) => `r${a}`)]
      n.mark(bad, 'bad')
      n.step('Not the same group', `${s.title} has ${cs.get(k) ?? 0} of order ${k}, and ${t.title} has ${ct.get(k) ?? 0}. A renaming would keep every order, so there is none.`)
      return n.done()
    }
    const map = isomorphism(s, t)
    if (!map) {
      n.step('Equal orders, still different', 'The orders agree, but no renaming keeps the operation. Try whether one of them is commutative.')
      return n.done()
    }
    for (const [a, b] of map) n.join(`l${a}`, `r${b}`, { tone: 'on' })
    n.step('The same group with other names', 'Follow the lines: results on one side go to the results on the other side. The groups are isomorphic.')
    return n.done()
  },
}

/* ------------------------------------------------------------- two generators and their rules */

/** Two elements x and y of order 2 whose product has order m: words, shortest first, and what each letter does. */
export function reflections(m: number) {
  // Element k (0 ≤ k < 2m): the walk e, x, xy, xyx, … round the circle; its other name starts with y.
  const n = 2 * m
  const word = (k: number) => {
    const [fwd, letters] = k <= m ? [k, 'xy'] : [n - k, 'yx']
    return Array.from({ length: fwd }, (_, i) => letters[i % 2]).join('') || 'e'
  }
  const names = Array.from({ length: n }, (_, k) => word(k))
  /** Right multiplication: which neighbour each letter leads to. */
  const next = (k: number, by: 'x' | 'y') => {
    const forward = (k % 2 === 0) === (by === 'x')
    return forward ? (k + 1) % n : (k + n - 1) % n
  }
  return { names, next }
}
const words: View<{ m: number }> = {
  controls: (d) => [{ kind: 'number', key: 'm', label: 'Order of xy', min: 2, max: 5, value: d.m }],
  make(_, i) {
    const k = +i.m
    const { names, next } = reflections(k)
    const n = 2 * k
    const m = start('words', `x² = y² = (xy)${sup(k)} = e`)
    const at = circle(names, Math.max(1, n / 5))
    const g = new Net(m, { e: at.e })
    g.mark('e', 'on')
    g.step('Start with nothing', `The rules are x² = e, y² = e and (xy)${sup(k)} = e. Write x or y after a word, and see whether the word is new.`)
    const seen = [0]
    for (const from of seen) {
      const got: string[] = []
      g.calm()
      for (const by of ['x', 'y'] as const) {
        const to = next(from, by)
        if (g.has(names[from], names[to])) continue
        const fresh = !seen.includes(to)
        if (fresh) {
          seen.push(to)
          g.add(names[to], at[names[to]])
        }
        g.join(names[from], names[to], { tone: 'now', label: by })
        g.mark(names[to], 'now')
        got.push(fresh ? `${names[from] === 'e' ? '' : names[from]}${by} is new` : `${names[from] === 'e' ? '' : names[from]}${by} is ${names[to]} again`)
      }
      for (const v of seen) if (g.nodes.get(names[v])!.tone !== 'now') g.mark(names[v], 'on')
      if (got.length) {
        const w = names[from] === 'e' ? 'the empty word' : names[from]
        const met = got.some((x) => x.endsWith('again'))
        g.step(`From ${w}`, `${list(got)}. ${from ? `Its last letter written once more only goes back, because ${names[from].slice(-1)}² = e.` : ''}${met ? ` Both words are equal because (xy)${sup(k)} = e.` : ''}`)
        for (const v of seen) g.mark(names[v], 'on')
      }
    }
    g.calm(true)
    g.mark(names, 'on')
    g.step(`No new word: ${n} elements`, `${list(names)}. A line is walked in both directions, since x and y undo themselves. ${k === 2 ? 'Here xy = yx, so the group is abelian.' : 'Here xy and yx are different, so the group is not abelian.'}`)
    return g.done()
  },
}

/* ------------------------------------------------------------- cosets */

const cosetsView: View<{ tries: string[]; sides?: boolean }> = {
  controls: (d) => [
    { kind: 'text', key: 'c', label: 'Your own group and H, such as Z12 by 4', tries: d.tries, max: 30 },
    ...(d.sides ? [{ kind: 'choice' as const, key: 'side', label: 'Shift from which side', options: [['left', 'gH'], ['right', 'Hg']] as [string, string][] }] : []),
  ],
  make(_, i) {
    const p = /^(.+?)\s+by\s+(.+)$/.exec(i.c.trim())
    if (!p) throw new Error('Write a group and what generates H, such as Z12 by 4 or S3 by a.')
    const t = group(p[1])
    const h = generated(t, elements(t, p[2]))
    const side = i.side === 'right' ? 'right' : 'left'
    const all = cosets(t, h, side)
    if (all.length > 6) throw new Error('That gives more than 6 cosets. Choose a larger H.')
    const m = start('cosets', `H = {${h.join(', ')}} in ${t.title}`)
    const g = new Net(m, circle(t.names))
    const paint = (c: string[], k: number) => c.forEach((v) => g.colour(v, (k + 1) as NetColour).tag(v, k + 1))
    paint(h, 0)
    g.step(`H has ${h.length} element${h.length === 1 ? '' : 's'}`, `H = {${h.join(', ')}}. Now shift all of H by an element that is not covered yet.`)
    all.slice(1).forEach((c, k) => {
      const a = c[h.indexOf(identity(t)!)]
      paint(c, k + 1)
      g.calm(true).mark(a, 'now')
      const name = t.sign === '+' ? (side === 'left' ? `${a} + H` : `H + ${a}`) : side === 'left' ? `${a}H` : `H${a}`
      g.step(`${name} = {${c.join(', ')}}`, `${h.length} new elements, none of them met before. If one were shared, the two blocks would be the same.`)
    })
    g.calm(true)
    g.step(`${t.names.length} = ${all.length} × ${h.length}`, `${all.length} block${all.length === 1 ? '' : 's'} of ${h.length} cover the group without overlap. So the size of a subgroup divides the size of the group. ${all.length} is called the index of H.`)
    return g.done()
  },
}

/* ------------------------------------------------------------- does it stay inside? */

const closure: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 'c', label: 'Your own, such as Z12: 0 4 6', tries: d.tries, max: 40 }],
  make(_, { c }) {
    const [name, set] = c.split(/\s*:\s*/)
    if (set === undefined) throw new Error('Write a group, a colon and some elements, such as Z12: 0 4 6.')
    const t = group(name)
    const parts = set.split('|').map((x) => elements(t, x))
    const now = [...new Set(parts.flat())]
    if (!now.length) throw new Error('A subgroup is never empty. Write at least one element.')
    const m = start('closure', `Is {${now.join(', ')}} a subgroup of ${t.title}?`)
    const g = new Net(m, circle(t.names))
    g.mark(now, 'on')
    const e = identity(t)!
    g.step(parts.length > 1 ? 'Two subgroups, taken together' : 'The chosen elements', `The filled ones: ${now.join(', ')}. ${now.includes(e) ? `The identity ${e} is among them.` : `The identity ${e} is missing, so this is not a subgroup.`} Now combine any two.`)
    const given = now.length
    for (;;) {
      const out = now.flatMap((a) => now.map((b) => [a, b])).find(([a, b]) => !now.includes(of(t, a, b)))
      if (!out) break
      const x = of(t, out[0], out[1])
      g.calm().mark(x, 'bad')
      const first = now.length === given
      g.step(`${say(t, out[0], out[1])} = ${x} ${first ? 'escapes' : 'must come in too'}`, first ? `Not a subgroup: ${x} is outside. Let us see what is needed to make it one.` : `A subgroup must hold every result, so ${x} joins.`)
      now.push(x)
      g.mark(x, 'on')
    }
    const grown = now.length > given
    g.calm().mark(now, 'on')
    const all = t.names.filter((a) => now.includes(a))
    g.step(grown ? `The smallest subgroup around them: ${all.length} elements` : 'Nothing escapes: a subgroup', grown ? `{${clip(all.join(', '), 60)}}. The elements we started with were not a subgroup.` : `All ${given * given} results stay inside. In a finite group that is enough: the powers of each element come round to ${e} and to its inverse.`)
    return g.done()
  },
}

/* ------------------------------------------------------------- all subgroups of ℤn */

const subgroups: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 'n', label: 'Your own n, such as 18', tries: d.tries, max: 3 }],
  make(_, i) {
    const n = Number(i.n)
    if (!Number.isInteger(n) || n < 2 || n > 100) throw new Error('Write a whole number from 2 to 100.')
    const ds = divisors(n)
    if (ds.length > 9) throw new Error('That has more than 9 divisors. Choose a smaller n.')
    const covers = ds.flatMap((a) => ds.filter((b) => a < b && b % a === 0 && !ds.some((c) => c > a && c < b && c % a === 0 && b % c === 0)).map((b): Pair => [`${a}`, `${b}`]))
    const m = start('subgroups', `All subgroups of Z${n}`)
    const g = new Net(m, levels(ds.map(String), covers))
    g.step(`${ds.length} divisors, ${ds.length} subgroups`, `The dots are the sizes. A cyclic group has exactly one subgroup of each size that divides ${n}, and no others.`)
    for (const [a, b] of covers) g.join(a, b)
    g.step('A line: the lower lies inside the upper', `The subgroup of size d is made of the multiples of ${n} ÷ d. It lies inside the one of size k exactly when d divides k.`)
    const mid = ds.filter((d) => d > 1 && d < n)
    const two = mid.flatMap((a) => mid.filter((b) => b > a && b % a).map((b) => [a, b])).pop()
    if (two) {
      const [a, b] = two
      g.mark([`${a}`, `${b}`], 'now').mark(`${gcd(a, b)}`, 'on')
      g.step(`Sizes ${a} and ${b} meet in size ${gcd(a, b)}`, `The common elements form a subgroup too. Its size divides both ${a} and ${b}; here it is gcd(${a}, ${b}) = ${gcd(a, b)}.`)
    } else g.step('One chain', 'Of any two subgroups here, one lies inside the other.')
    return g.done()
  },
}

/* ------------------------------------------------------------- conjugates */

const classesView: View<{ tries: string[] }> = {
  controls: (d) => [{ kind: 'text', key: 's', label: 'Your own group, such as D4 or Z5', tries: d.tries, max: 40 }],
  make(_, { s }) {
    const t = group(s, 8)
    const all = classes(t)
    const m = start('classes', `Who becomes whom in ${t.title}`)
    const g = new Net(m, circle(t.names))
    g.step('Change the point of view', `For each element b work out g⁻¹bg with every g${t.sign === '+' ? ', here written −g + b + g' : ''}. All results form the class of b.`)
    const wide = 0.62
    // Classes end as rows, one under the other; small ones share a row.
    const rows: string[][][] = []
    for (const c of all) {
      const last = rows[rows.length - 1]
      if (last && last.flat().length + c.length <= 4) last.push(c)
      else rows.push([c])
    }
    const home: Places = {}
    rows.forEach((r, y) => {
      const len = r.flat().length + (r.length - 1) * 0.5
      let x = -(len - 1) / 2
      for (const c of r) {
        for (const v of c) home[v] = [x++ * wide, y * 0.75]
        x += 0.5
      }
    })
    const e = identity(t)!
    for (const c of all) {
      g.calm(true).mark(c, 'now')
      const b = c[0]
      const w = t.names.filter((x) => conjugate(t, x, b) !== b)[0]
      g.step(c.length === 1 ? `${b} stays alone` : `The class of ${b}: ${c.join(', ')}`, b === e ? `Shifting ${e} by g and back gives ${e} for every g. The identity is always a class of its own.` : c.length === 1 ? (t.sign === '+' ? `The group is commutative, so −g + ${b} + g = ${b} for every g.` : `${b} commutes with every g, so g⁻¹·${b}·g = ${b}.`) : `For example ${w}⁻¹·${b}·${w} = ${conjugate(t, w, b)}. No g leads out of this class.`)
      for (const v of c) g.colour(v, ((all.indexOf(c) % 6) + 1) as NetColour)
    }
    g.calm(true).move(home)
    g.groups = all.map((c, k) => ({ id: `c${k}`, nodes: c, colour: ((k % 6) + 1) as NetColour }))
    g.step(`${all.length} classes: ${all.map((c) => c.length).join(' + ')} = ${t.names.length}`, all.length === t.names.length ? 'In an abelian group g⁻¹bg = b, so every class has one element.' : 'Every element is in exactly one class. That is what an equivalence relation does.')
    return g.done()
  },
}

/* ------------------------------------------------------------- tasks */

/** The reader taps every generator of ℤn. */
const generators: View<{ n: number; clue?: string }> = {
  task(d) {
    const names = zn(d.n)
    const g = new Net(start('generators', 'Where it goes wrong'), circle(names), [], { directed: true })
    const right = names.filter((a) => gcd(+a, d.n) === 1)
    return {
      ask: `Tap every generator of Z${d.n}: each a whose jumps land on all ${d.n} places.`,
      clue: d.clue,
      tap: { key: 'g', picture: g.picture(), pick: 'nodes' } as NetTap,
      gaps: [],
      answer: { g: [...right].sort().join(',') },
      check(given) {
        const on = [...tapped(given.g ?? '').keys()]
        const wrong = on.find((a) => !right.includes(a))
        if (wrong !== undefined) {
          const lesson = jump.make!({ n: d.n, a: +wrong }, { n: `${d.n}`, a: wrong })
          return { ok: false, say: `${wrong} does not reach every place.`, show: lesson }
        }
        if (on.length < right.length) return { ok: false, say: on.length ? `Those are right, but ${right.length - on.length} ${right.length - on.length === 1 ? 'is' : 'are'} missing.` : 'Tap at least one place.' }
        return { ok: true, say: `Right: ${list(right)}. They are the numbers that share no factor with ${d.n}.` }
      },
    }
  },
}
/** The reader taps the smallest subgroup that holds some elements. */
const smallest: View<{ group: string; hold: string[]; clue?: string }> = {
  task(d) {
    const t = group(d.group)
    const right = generated(t, d.hold)
    const g = new Net(start('smallest', 'One result escapes'), circle(t.names))
    return {
      ask: `Tap the smallest subgroup of ${t.title} that holds ${list(d.hold)}.`,
      clue: d.clue,
      tap: { key: 'h', picture: g.picture(), pick: 'nodes' } as NetTap,
      gaps: [],
      answer: { h: [...right].sort().join(',') },
      check(given) {
        const on = t.names.filter((a) => tapped(given.h ?? '').has(a))
        const miss = d.hold.find((a) => !on.includes(a))
        if (miss) return { ok: false, say: `${miss} must be in it.` }
        if (!on.includes(identity(t)!)) return { ok: false, say: `Every subgroup holds the identity ${identity(t)}.` }
        const out = on.flatMap((a) => on.map((b) => [a, b])).find(([a, b]) => !on.includes(of(t, a, b)))
        if (out) return { ok: false, say: `${say(t, out[0], out[1])} = ${of(t, out[0], out[1])} is not chosen.`, show: closure.make!({ tries: [] }, { c: `${d.group}: ${on.join(' ')}` }) }
        if (on.length > right.length) return { ok: false, say: `That is a subgroup, but a smaller one holds ${list(d.hold)} too.` }
        return { ok: true, say: `Right: {${right.join(', ')}}, ${right.length} of ${t.names.length} elements.` }
      },
    }
  },
}

export const netViews = {
  jump: view(jump), powers: view(powersView), pairing: view(pairing), compare: view(compare), words: view(words), cosets: view(cosetsView), closure: view(closure),
  subgroups: view(subgroups), classes: view(classesView), generators: view(generators), smallest: view(smallest),
}
