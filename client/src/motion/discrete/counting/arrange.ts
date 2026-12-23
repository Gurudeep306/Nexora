/* Nexora Motion, discrete: the figures of lesson 8.2, permutations and arrangements. */
import { view, type Views } from '../../compiler/view.ts'
import { motion, type Motion } from '../../record.ts'
import { circle } from '../graph.ts'
import { Net } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { regions, Venn } from '../venn/venn.ts'
import { cells, sheet, Wall } from './kit.ts'
import { big, choose, fact, falling, many, picks, product, range, sub, times } from './math.ts'

const EYE = 'Arrangements'
const count = (w: string) => [...new Set(w)].map((c) => [c, [...w].filter((x) => x === c).length] as const)
export const arrangements = (w: string) => fact(w.length) / product(count(w).map(([, n]) => fact(n)))

/** Which of two things stands first, for conditions like `a<b<c`, `ab<cd` and `ab|cd`. */
export function readOrder(text: string): { names: string[]; ok: (row: string[]) => boolean } {
  const parts = text.trim().split(/[\s,]+/).filter(Boolean)
  const names = [...new Set(text.replace(/[^a-z]/gi, ''))].sort()
  if (!parts.length || parts.some((p) => !/^[a-z]+([<|][a-z]+)+$/i.test(p)) || names.length > 4) throw new Error('Write an order such as a<b<c, or ab|cd for “all of one side first”. Use at most 4 letters.')
  const before = (row: string[], x: string, y: string) => [...x].every((p) => [...y].every((q) => row.indexOf(p) < row.indexOf(q)))
  const one = (p: string) => (row: string[]) => {
    const g = p.split(/[<|]/)
    return p.includes('|') ? g.length === 2 && (before(row, g[0], g[1]) || before(row, g[1], g[0])) : g.every((x, i) => !i || before(row, g[i - 1], x))
  }
  if (parts.some((p) => { const g = p.split(/[<|]/).join(''); return new Set(g).size < g.length || (p.includes('|') && p.split('|').length > 2) || (p.includes('|') && p.includes('<')) })) throw new Error('Use each letter once in a condition, and | only between two sides.')
  const tests = parts.map(one)
  return { names, ok: (row) => tests.every((t) => t(row)) }
}

/** The place of a word among all arrangements of its letters, in dictionary order. */
export function rankRows(w: string) {
  return [...w].map((c, i) => {
    const rest = [...w.slice(i)]
    const less = [...new Set(rest)].filter((x) => x < c).sort()
    const skip = less.map((x) => {
      const left = rest.slice()
      left.splice(left.indexOf(x), 1)
      return arrangements(left.join(''))
    })
    return { c, less, skip: skip.reduce((a, b) => a + b, 0) }
  })
}

function drop(m: Motion, a: Wall, key: Map<string, string>, title: string, why: string, size: number) {
  a.gather(key)
  m.step(title, why)
  for (const [id, k] of key) m.block(id).fields[0].value = k
  a.mark(range(size), 'focus')
  m.step(`${many(size, 'cell')} for each one`, 'They now look the same, so they are one arrangement and were counted too often.')
  a.mark(range(size), null)
  a.fold()
}

export const arrange: Views = {
  /** Copies get marks, everything is arranged, then the marks fade. */
  alike: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own word', tries: d.tries, max: 11 }],
    make(_, { w: raw }) {
      const w = raw.toUpperCase()
      if (!/^[A-Z]{2,11}$/.test(w)) throw new Error('Write 2 to 11 letters.')
      const n = w.length
      const kinds = count(w)
      const rep = kinds.filter(([, c]) => c > 1)
      const m = motion({ id: 'arrange-alike', eyebrow: EYE, title: 'Copies fall together' })
      const under = rep.map(([, c]) => `${c}!`)
      const total = arrangements(w)
      const line = `${n}!${rep.length ? ` / ${under.length > 1 ? `(${under.join(' × ')})` : under[0]}` : ''} = ${big(total)}`
      if (n <= 4 && rep.length < 2) {
        const seen: Record<string, number> = {}
        const marked = [...w].map((c) => (rep.some(([r]) => r === c) ? `${c}${sub((seen[c] = (seen[c] ?? 0) + 1))}` : c))
        const rows = picks(marked)
        const a = new Wall(m, 'a', rows.map((r) => r.join('')))
        m.step(`${n}! = ${fact(n)} rows of marked letters`, rep.length ? `The copies of ${rep.map(([c]) => c).join(' and ')} got small numbers, so for a moment all letters are different.` : 'All letters are different, so every row is a new word.')
        if (rep.length) {
          const key = new Map(a.ids.map((id, i) => [id, rows[i].map((x) => x[0]).join('')]))
          drop(m, a, key, 'Rows that differ only in the marks', 'They move together: without the small numbers they are the same word.', product(rep.map(([, c]) => fact(c))))
          m.step(line, `Every word was there ${times(under)} times${rep.length > 1 ? '' : ', once for each order of the copies'}. So divide.`)
        }
        return m.done()
      }
      const t = sheet(m, 't', ['letter', 'copies', 'divide by'])
      m.set({ rows: `${n}! = ${big(fact(n))}` })
      const ids = kinds.map(([c, k]) => t.add([c, k, '·']))
      m.step(`${n} letters: ${n}! rows if all differ`, 'First pretend that the copies are different.')
      kinds.forEach(([c, k], i) => {
        if (k === 1) return
        m.calm()
        t.set(ids[i], 2, `${k}! = ${fact(k)}`).mark(ids[i], 'active')
        m.step(`${c} stands there ${k} times: divide by ${k}!`, `The ${k} copies can trade places in ${fact(k)} ways, and the word stays the same.`)
      })
      m.calm()
      m.step(line, rep.length ? 'Letters that stand there once change nothing.' : 'No letter repeats, so nothing is divided.')
      return m.done()
    },
  }),

  /** An ordered choice, then the order is dropped. */
  subsets: view<{ n: number; r: number; letters?: string }>({
    controls: (d) => [
      { kind: 'number', key: 'n', label: 'Things', min: 3, max: 5, value: d.n },
      { kind: 'number', key: 'r', label: 'Take', min: 2, max: 3, value: d.r },
    ],
    make(d, i) {
      const [n, r] = [+i.n, +i.r]
      const names = [...(d.letters ?? 'ABCDE')].slice(0, n)
      const rows = picks(names, r)
      const m = motion({ id: 'arrange-subsets', eyebrow: 'Choosing', title: 'Drop the order' })
      if (rows.length > 24) {
        const t = sheet(m, 't', ['step', 'ways'])
        t.add([`take ${r} of ${n} in order`, `${times(range(r).map((k) => n - k))} = ${falling(n, r)}`])
        m.step(`${falling(n, r)} ordered choices`, `${n} for the first, then one fewer each time.`)
        t.add([`orders of the same ${r}`, `${r}! = ${fact(r)}`])
        m.step(`Each group was counted ${fact(r)} times`, 'Once for every order of its members.')
        t.add(['groups', `${falling(n, r)} / ${fact(r)} = ${choose(n, r)}`])
        m.step(`C(${n}, ${r}) = ${choose(n, r)}`, 'Divide by the orders that no longer matter.')
        return m.done()
      }
      const a = new Wall(m, 'a', rows.map((x) => x.join('')))
      m.step(`${times(range(r).map((k) => n - k))} = ${rows.length} in order`, `Take ${r} of ${names.join(', ')}, one after another. First ${rows[0].join(' then ')} is not the same as first ${[...rows[0]].reverse().join(' then ')}.`)
      const key = new Map(a.ids.map((id, k) => [id, [...rows[k]].sort().join('')]))
      drop(m, a, key, 'The same members stand together', `Now only who is chosen counts, not in which order.`, fact(r))
      m.step(`${rows.length} / ${fact(r)} = ${choose(n, r)} groups`, `Every group had ${r}! = ${fact(r)} orders. This is C(${n}, ${r}).`)
      return m.done()
    },
  }),

  /** One circle, read from every seat. */
  circle: view<{ tries: string[]; flip?: 'yes' | 'no' }>({
    controls: (d) => [
      { kind: 'text', key: 'w', label: 'Your own people', tries: d.tries, max: 6 },
      { kind: 'choice', key: 'f', label: 'The circle is', options: [['no', 'a round table'], ['yes', 'a necklace, may be turned over']], value: d.flip ?? 'no' },
    ],
    make(_, { w, f }) {
      const p = [...w.toUpperCase()]
      const n = p.length
      if (!/^[A-Z]{3,6}$/.test(w.toUpperCase()) || new Set(p).size < n) throw new Error('Write 3 to 6 different letters, one for each person.')
      const m = motion({ id: 'arrange-circle', eyebrow: EYE, title: 'One circle, many rows' })
      const g = new Net(m, circle(p), p.map((x, i) => [x, p[(i + 1) % n]]))
      const rows = new Wall(m, 'rows', [])
      const from = (i: number, back = false) => range(n).map((k) => p[(i + (back ? n - k : k)) % n]).join('')
      g.ring = p[0]
      rows.add(from(0))
      g.step(`Start at ${p[0]}: ${from(0)}`, 'Write the circle as a row by starting somewhere and going round once.')
      g.ring = p[1]
      rows.add(from(1))
      g.step(`Start at ${p[1]}: ${from(1)}`, 'Another row, but nobody moved. It is the same circle.')
      range(n - 2, 2).forEach((i) => rows.add(from(i)))
      g.ring = undefined
      g.step(`${n} rows, one circle`, `There are ${n} places to start. So every circle was counted ${n} times among the ${n}! rows.`)
      g.step(`${n}! / ${n} = ${n - 1}! = ${fact(n - 1)} circles`, 'Or: seat one person anywhere, since all chairs are alike, and arrange the others behind.')
      if (f === 'yes') {
        range(n).forEach((i) => rows.add(from(i, true)))
        g.step(`Turned over: ${rows.ids.length} rows, one necklace`, 'Read the other way round it is still the same necklace, so each one was counted twice.')
        g.step(`${n - 1}! / 2 = ${fact(n - 1) / 2} necklaces`, 'Halve the circles. This needs at least 3 beads, all different.')
      }
      return g.done()
    },
  }),

  /** A fixed share of all permutations keeps the wanted order. */
  order: view<{ n: number; tries: string[] }>({
    controls: (d) => [
      { kind: 'text', key: 'c', label: 'Your own order, such as a<b<c or ab|cd', tries: d.tries, max: 12 },
      { kind: 'number', key: 'n', label: 'All elements', min: 4, max: 8, value: d.n },
    ],
    make(_, i) {
      const { names, ok } = readOrder(i.c)
      const n = +i.n
      const s = names.length
      const rows = picks(names)
      const good = rows.filter(ok)
      const m = motion({ id: 'arrange-order', eyebrow: EYE, title: 'Only the special ones matter' })
      const show = good[0] ?? rows[0]
      const at = range(s).map((k) => Math.round((k * (n - 1)) / Math.max(1, s - 1)))
      const row = cells(m, 'row', range(n).map((k) => (at.includes(k) ? '?' : '·')))
      row.mark(at, 'focus')
      m.step(`Choose places for ${names.join(', ')}: C(${n}, ${s}) = ${choose(n, s)}`, 'The condition speaks only about these. The other elements do not care.')
      const a = new Wall(m, 'a', rows.map((r) => r.join('')), `orders of ${names.join(', ')}`)
      m.step(`They can stand in ${s}! = ${fact(s)} orders`, 'In all permutations together, each of these orders comes equally often.')
      rows.forEach((r, k) => a.mark(k, ok(r) ? 'focus' : 'muted'))
      at.forEach((p, k) => row.set(p, show[k]))
      m.step(`${good.length} of the ${fact(s)} ${good.length === 1 ? 'is' : 'are'} right`, good.length ? 'The pale ones break the condition.' : 'No order keeps all the conditions at once.')
      m.step(`${n}! × ${good.length} / ${fact(s)} = ${big((fact(n) * good.length) / fact(s))}`, `Or built in steps: ${choose(n, s)} choices of places × ${good.length} right ${good.length === 1 ? 'order' : 'orders'} × ${n - s}! = ${fact(n - s)} orders of the others.`)
      return m.done()
    },
  }),

  /** Neighbours are glued; strangers go into gaps. */
  near: view<{ all: string; group: string; how: 'together' | 'apart' }>({
    controls: (d) => [
      { kind: 'text', key: 'w', label: 'Your own group, out of ' + d.all, tries: [d.group], max: 4 },
      { kind: 'choice', key: 'h', label: 'They stand', options: [['together', 'all together'], ['apart', 'no two side by side']], value: d.how },
    ],
    make(d, { w, h }) {
      const all = [...d.all]
      const g = [...new Set(w.toUpperCase().replace(/\s/g, ''))]
      if (g.length < 2 || g.some((x) => !all.includes(x)) || g.length >= all.length) throw new Error(`Choose at least two of ${d.all}, but not all of them.`)
      const rest = all.filter((x) => !g.includes(x))
      const [n, s, r] = [all.length, g.length, rest.length]
      const m = motion({ id: 'arrange-near', eyebrow: EYE, title: h === 'together' ? 'Glue them' : 'Use the gaps' })
      if (h === 'together') {
        const a = cells(m, 'a', all)
        a.mark(g.map((x) => all.indexOf(x)), 'focus')
        m.step(`${g.join(', ')} must stay together`, `Without the condition there are ${n}! = ${big(fact(n))} rows.`)
        const b = cells(m, 'b', [g.join(''), ...rest], 'glued')
        b.mark(0, 'focus')
        m.step(`Glue them: ${r + 1} things`, `The group is now one thing. Arrange ${r + 1} things: ${r + 1}! = ${fact(r + 1)} ways.`)
        const c = new Wall(m, 'c', picks(g).map((x) => x.join('')), 'inside the glue')
        c.mark(range(fact(s)), 'focus')
        m.step(`Inside: ${s}! = ${fact(s)} orders`, 'The group itself can still be ordered.')
        m.calm()
        m.step(`${r + 1}! × ${s}! = ${big(fact(r + 1) * fact(s))}`, `Not together is the rest: ${big(fact(n))} − ${big(fact(r + 1) * fact(s))} = ${big(fact(n) - fact(r + 1) * fact(s))}.`)
        return m.done()
      }
      const a = cells(m, 'a', rest)
      m.step(`First the others: ${r}! = ${fact(r)}`, `${rest.join(', ')} have no condition. Put them in a row in any order.`)
      const gap = cells(m, 'gap', ['_', ...rest.flatMap((x) => [x, '_'])], 'with gaps')
      m.step(`${many(r + 1, 'gap')}, the two ends too`, `If ${s === 2 ? 'both' : 'all'} go into different gaps, at least one other stands between any two of them.`)
      if (s > r + 1) {
        m.step('0 ways', `${s} of them, but only ${many(r + 1, 'gap')}. Two would have to share one.`)
        return m.done()
      }
      g.forEach((x, k) => gap.set(2 * k, x).mark(2 * k, 'focus'))
      m.step(`Fill the gaps: ${times(range(s).map((k) => r + 1 - k))} = ${falling(r + 1, s)}`, `${g[0]} takes any gap, the next one any gap that is left. A gap that stays empty disappears.`)
      a.mark(range(r), null)
      m.calm()
      m.step(`${fact(r)} × ${falling(r + 1, s)} = ${big(fact(r) * falling(r + 1, s))}`, s === 2 ? `Check: ${big(fact(n))} − ${big(2 * fact(n - 1))} with the two together gives the same.` : `All ${big(fact(n))} minus “all together” would be wrong here: two of them could still be neighbours.`)
      return m.done()
    },
  }),

  /** The place of a word in the dictionary of its own letters. */
  rank: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own word', tries: d.tries, max: 6 }],
    make(_, { w: raw }) {
      const w = raw.toUpperCase()
      if (!/^[A-Z]{2,6}$/.test(w)) throw new Error('Write 2 to 6 letters.')
      const rows = rankRows(w)
      const m = motion({ id: 'arrange-rank', eyebrow: EYE, title: `Which place has ${w}?` })
      const a = cells(m, 'a', [...w])
      const t = sheet(m, 't', ['place', 'smaller', 'skipped'])
      m.step(`The letters in order: ${[...w].sort().join(' ')}`, 'A dictionary lists all words with a smaller first letter first. So count what stands before our word.')
      let before = 0
      rows.slice(0, -1).forEach((r, i) => {
        m.calm()
        a.mark(range(i), 'muted').mark(i, 'active')
        before += r.skip
        t.add([i + 1, r.less.join(', ') || 'none', r.skip])
        m.step(`Place ${i + 1} is ${r.c}: skip ${r.skip}`, r.less.length ? `${r.less.length === 1 ? 'One smaller letter is' : `${r.less.length} smaller letters are`} left: ${r.less.join(', ')}. With each of them here, the later letters can stand in any order.` : 'No smaller letter is left, so nothing is skipped.')
      })
      m.calm(false)
      m.step(`${before} words come before: place ${before + 1}`, 'Add what was skipped, and add 1 for the word itself.')
      return m.done()
    },
  }),

  /** Every element of the union is equally likely to get the smallest number. */
  smallest: view<{ a: string; b: string; n: number }>({
    controls: (d) => [
      { kind: 'text', key: 'a', label: 'Your own A, out of 1 to ' + d.n, tries: [d.a], max: 9 },
      { kind: 'text', key: 'b', label: 'Your own B', tries: [d.b], max: 9 },
    ],
    make(d, i) {
      const read = (t: string) => {
        const v = [...new Set(t.trim().split(/[\s,]+/).filter(Boolean).map(Number))].sort()
        if (!v.length || v.some((x) => !Number.isInteger(x) || x < 1 || x > d.n)) throw new Error(`Write some of the numbers 1 to ${d.n}, with spaces.`)
        return v
      }
      const [A, B] = [read(i.a), read(i.b)]
      const U = range(d.n, 1).filter((x) => A.includes(x) || B.includes(x))
      const both = U.filter((x) => A.includes(x) && B.includes(x))
      const m = motion({ id: 'arrange-smallest', eyebrow: 'Symmetry', title: 'Who gets the smallest number?' })
      const v = new Venn(m, { A: 'A', B: 'B' })
      for (const r of regions(['A', 'B'])) {
        const mine = range(d.n, 1).filter((x) => r === (A.includes(x) ? 'A' : '') + (B.includes(x) ? 'B' : '') || (r === '-' && !U.includes(x)))
        if (mine.length) v.text(r, mine.join(' '))
      }
      v.step(`${U.length} elements in A ∪ B`, 'A permutation gives every element a number. Look only at which element of A ∪ B gets the smallest one.')
      const share = fact(d.n) / U.length
      const t = sheet(m, 't', ['smallest at', 'permutations'])
      const rows = U.map((x) => t.add([x, share]))
      v.shade(regions(['A', 'B']).filter((r) => r !== '-' && (r === 'AB' ? both.length : U.some((x) => (r === 'A' ? A.includes(x) && !B.includes(x) : B.includes(x) && !A.includes(x))))), 'on')
      v.step(`Each of them equally often: ${d.n}! / ${U.length} = ${share}`, 'No element is special. Renaming the elements turns one case into the other.')
      v.clear()
      if (both.length) v.shade('AB', 'ok')
      U.forEach((x, k) => t.mark(rows[k], both.includes(x) ? 'focus' : 'muted'))
      v.step(both.length ? 'Good: the smallest one is in both' : 'A and B have nothing in common', both.length ? 'Then it is the minimum of A and of B. If it is in A only, the minimum of B is larger.' : 'The smallest one is in A or in B, never in both. So the minima always differ.')
      v.step(`${d.n}! × ${both.length} / ${U.length} = ${both.length * share}`, `|A ∩ B| = ${both.length} good places out of |A ∪ B| = ${U.length}.`)
      return v.done()
    },
  }),

  /** The reader chooses chairs round a table so that no two are neighbours. */
  chairs: view<{ n: number; k: number; answer: string }>({
    task(d) {
      const names = range(d.n, 1).map(String)
      const ring = names.map((x, i): [string, string] => [x, names[(i + 1) % d.n]])
      const m = motion({ id: 'arrange-chairs', eyebrow: EYE, title: 'Two neighbours' })
      const n = new Net(m, circle(names), ring)
      const tap: NetTap = { key: 'c', picture: n.picture(), pick: 'nodes' }
      return {
        ask: `${d.n} chairs stand round a table. Tap ${d.k} chairs so that no two of them are neighbours.`,
        clue: 'Chair 1 and the last chair are neighbours too.',
        tap,
        gaps: [],
        answer: { c: d.answer },
        check({ c }) {
          const on = [...tapped(c).keys()]
          if (on.length !== d.k) return { ok: false, say: `You chose ${on.length}. Choose ${d.k}.` }
          const bad = ring.find(([a, b]) => on.includes(a) && on.includes(b))
          const count = (d.n / (d.n - d.k)) * choose(d.n - d.k, d.k)
          if (!bad) return { ok: true, say: `Right. This is one of ${count} choices: chair 1 taken gives C(${d.n - d.k - 1}, ${d.k - 1}) = ${choose(d.n - d.k - 1, d.k - 1)}, chair 1 free gives C(${d.n - d.k}, ${d.k}) = ${choose(d.n - d.k, d.k)}.` }
          n.calm(true).mark(on, 'on').mark(bad, 'bad').markEdge(bad[0], bad[1], 'bad')
          n.step(`${bad[0]} and ${bad[1]} are neighbours`, 'Leave at least one free chair between any two that are taken.')
          return { ok: false, say: `Not yet: look at chairs ${bad[0]} and ${bad[1]}.`, show: n.done() }
        },
      }
    },
  }),
}
