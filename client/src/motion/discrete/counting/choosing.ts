/* Nexora Motion, discrete: the figures of lesson 8.3, combinations, binomials and paths. */
import { parseTree } from '../../compiler/draw.ts'
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { columns } from '../graph.ts'
import { Net, type Places } from '../net/net.ts'
import { tapped, type NetTap } from '../net/picture.ts'
import { cells, sheet, Wall, whole } from './kit.ts'
import { catalan, choose, every, many, range, stirling, subsets, sum, sup } from './math.ts'

type XY = [number, number]
export interface Block { shut?: XY; cut?: [XY, XY]; via?: XY }
export function readBlock(text: string, w: number, h: number): Block {
  const t = text.trim().toLowerCase()
  const p = (s: string): XY => {
    const v = s.split(',').map(Number)
    if (v.length !== 2 || !(v[0] >= 0 && v[0] <= w && v[1] >= 0 && v[1] <= h) || v.some((x) => !Number.isInteger(x))) throw new Error(`Give a point such as 2,1, with x up to ${w} and y up to ${h}.`)
    return [v[0], v[1]]
  }
  if (t === 'free') return {}
  const [, verb, a, b] = /^(close|via|cut)\s+(\d,\d)(?:\s*-\s*(\d,\d))?$/.exec(t) ?? []
  if (!verb || (verb === 'cut') !== Boolean(b)) throw new Error('Write free, close 2,1, via 2,1 or cut 1,1-2,1.')
  if (verb === 'close') return { shut: p(a) }
  if (verb === 'via') return { via: p(a) }
  const [x, y] = [p(a), p(b)].sort((u, v) => u[0] + u[1] - v[0] - v[1])
  if (y[0] - x[0] + y[1] - x[1] !== 1 || y[0] < x[0] || y[1] < x[1]) throw new Error('A cut joins two neighbouring points, such as 1,1-2,1.')
  return { cut: [x, y] }
}
const same = (a: XY | undefined, x: number, y: number) => a?.[0] === x && a?.[1] === y
/** Paths from (0, 0) to every point, x + 1 or y + 1 at a time. With `via`, null where such a path cannot be. */
export function pathCounts(w: number, h: number, b: Block): (number | null)[][] {
  const n: (number | null)[][] = range(h + 1).map(() => range(w + 1).map(() => 0))
  for (const y of range(h + 1))
    for (const x of range(w + 1)) {
      const off = b.via && !((x <= b.via[0] && y <= b.via[1]) || (x >= b.via[0] && y >= b.via[1]))
      if (off) n[y][x] = null
      else if (same(b.shut, x, y)) n[y][x] = 0
      else if (!x && !y) n[y][x] = 1
      else {
        const step = (px: number, py: number) => (px < 0 || py < 0 || (b.cut && same(b.cut[0], px, py) && same(b.cut[1], x, y)) ? 0 : (n[py][px] ?? 0))
        n[y][x] = step(x - 1, y) + step(x, y - 1)
      }
    }
  return n
}

const level = (s: string) => [...s].reduce<number[]>((v, c) => [...v, v[v.length - 1] + (c === '0' ? 1 : -1)], [0])
/** The first place where the 1s are ahead, or −1. */
export const firstBad = (s: string) => level(s).indexOf(-1)
export const goodStrings = (n: number) => subsets(range(2 * n), n).map((z) => range(2 * n).map((i) => (z.includes(i) ? '0' : '1')).join('')).filter((s) => firstBad(s) < 0)

export const choosing: Views = {
  /** Which numbers go to C is chosen; sorting then leaves one way. */
  merge: view<{ n: number; tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'c', label: `Your own C, out of 1 to ${d.n}`, tries: d.tries, max: 15 }],
    make(d, { c }) {
      const C = [...new Set(whole(c, `Write numbers from 1 to ${d.n}.`))].sort((a, b) => a - b)
      if (C.some((x) => x < 1 || x > d.n) || C.length >= d.n) throw new Error(`Write some of the numbers 1 to ${d.n}, but not all.`)
      const all = range(d.n, 1)
      const m = motion({ id: 'choose-merge', eyebrow: 'Choosing', title: 'Choose, then everything is fixed' })
      const a = cells(m, 'A', all, 'A, sorted')
      m.step(`${d.n} numbers in order`, 'We split them into B and C. Both must be sorted, and merging them must give A back.')
      a.mark(C.map((x) => x - 1), 'focus')
      m.step(`Choose ${C.length} for C: ${C.join(', ')}`, 'This is the only decision.')
      cells(m, 'C', C, 'C')
      cells(m, 'B', all.filter((x) => !C.includes(x)), 'B')
      m.step('The order leaves one way each', 'Sorted means there is nothing left to arrange. What is not in C is in B.')
      a.mark(range(d.n), null)
      m.step(`C(${d.n}, ${C.length}) = ${choose(d.n, C.length)} splits`, `One split for each choice of ${C.length} out of ${d.n}. Choosing the ${d.n - C.length} for B gives the same number.`)
      return m.done()
    },
  }),

  /** Zeros make gaps; every one takes a gap of its own. */
  gaps: view<{ zeros: number; ones: number }>({
    controls: (d) => [
      { kind: 'number', key: 'z', label: 'Zeros', min: 1, max: 6, value: d.zeros },
      { kind: 'number', key: 'o', label: 'Ones', min: 1, max: 4, value: d.ones },
    ],
    make(_, i) {
      const [z, k] = [+i.z, +i.o]
      const G = z + 1
      const m = motion({ id: 'choose-gaps', eyebrow: 'Choosing', title: 'No two ones side by side' })
      const g = cells(m, 'g', range(2 * z + 1).map((j) => (j % 2 ? '0' : '_')), 'zeros and gaps')
      m.step(`${many(z, 'zero')}, ${G} gaps`, 'One gap before the first zero, one after each zero. The two ends count.')
      const str = (s: number[]) => range(2 * z + 1).map((j) => (j % 2 ? '0' : s.includes(j / 2) ? '1' : '')).join('')
      const all = subsets(range(G), k)
      if (!all.length) {
        m.step('0 strings', `${k} ones need ${k} different gaps, and there are only ${G}.`)
        return m.done()
      }
      const show = (s: number[]) => range(G).forEach((j) => g.set(2 * j, s.includes(j) ? '1' : '_').mark(2 * j, s.includes(j) ? 'focus' : null))
      show(all[0])
      m.step(`Put the ones into ${many(k, 'gap')}: ${str(all[0])}`, 'At most one in each gap. Then a zero stands between any two ones.')
      const last = all[all.length - 1]
      if (all.length > 1) {
        show(last)
        m.step(`Other gaps, another string: ${str(last)}`, 'Every choice of gaps gives one string, and every good string comes from one choice.')
      }
      if (all.length <= 20 && 2 * z + 1 <= 11) new Wall(m, 'l', all.map(str), 'all of them')
      m.step(`C(${G}, ${k}) = ${all.length}`, `Choose ${k} of the ${G} gaps. The gaps are one more than the zeros.`)
      return m.done()
    },
  }),

  /** A table of members, added by rows and by columns. */
  incidence: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own sets, such as 123 124 34', tries: d.tries, max: 34 }],
    make(_, { s }) {
      const sets = s.trim().split(/[\s,]+/).filter(Boolean)
      if (!sets.length || sets.length > 8 || sets.some((x) => x !== '∅' && x !== '-' && (!/^[1-5]{1,5}$/.test(x) || new Set(x).size < x.length))) throw new Error('Write 1 to 8 sets, each with different digits 1 to 5. Write - for the empty set.')
      const rows = sets.map((x) => (x === '-' ? '∅' : x))
      const M = Math.max(1, ...rows.flatMap((x) => (x === '∅' ? [] : [...x].map(Number))))
      const has = (x: string, e: number) => x.includes(`${e}`)
      const m = motion({ id: 'choose-incidence', eyebrow: 'Counting twice', title: 'One table, two ways to add' })
      const g = m.grid('g', [...rows.map((x) => [...range(M, 1).map((e) => (has(x, e) ? '1' : '')), '']), [...range(M).map(() => ''), '']], { rowHeads: [...rows, 'sum'], colHeads: [...range(M, 1).map(String), 'sum'] })
      g.s.dense = true
      const T = sum(rows.map((x) => (x === '∅' ? 0 : x.length)))
      m.step('One row for each set, one column for each element', 'A 1 means: this element is in this set. We count the 1s.')
      rows.forEach((x, r) => m.mark((g.set(r, M, x === '∅' ? 0 : x.length), g.at(r, M)), 'focus'))
      m.step(`By rows: ${rows.map((x) => (x === '∅' ? 0 : x.length)).join(' + ')} = ${T}`, 'The sum of a row is the size of that set.')
      m.calm()
      const cs = range(M, 1).map((e) => rows.filter((x) => has(x, e)).length)
      cs.forEach((v, c) => m.mark((g.set(rows.length, c, v), g.at(rows.length, c)), 'focus'))
      m.step(`By columns: ${cs.join(' + ')} = ${T}`, 'The sum of a column says how many sets hold that element.')
      m.calm()
      g.set(rows.length, M, T)
      m.mark(g.at(rows.length, M), 'active')
      m.step(`Both ways ${T}`, 'The same 1s were counted, so the two totals must agree. That equality is the whole proof.')
      return m.done()
    },
  }),

  /** Put element 1 in or take it out: odd and even subsets pair up. */
  toggle: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Elements', min: 2, max: 4, value: d.n }],
    make(_, i) {
      const n = +i.n
      const name = (v: number[]) => v.join('') || '∅'
      const all = every(range(n).map(() => [0, 1])).map((b) => b.flatMap((x, k) => (x ? [k + 1] : [])))
      const odd = all.filter((v) => v.length % 2).sort((a, b) => a.length - b.length || +name(a) - +name(b))
      const twin = (v: number[]) => (v.includes(1) ? v.filter((x) => x !== 1) : [1, ...v])
      const m = motion({ id: 'choose-toggle', eyebrow: 'Pairing', title: 'As many odd as even' })
      const g = new Net(m, columns(odd.map(name), odd.map((v) => name(twin(v)))))
      g.step(`All ${2 ** n} subsets of ${n} elements`, 'One column has the subsets of odd size, the other those of even size. 13 stands for {1, 3}.')
      const first = odd[odd.length - 1]
      g.join(name(first), name(twin(first)), { tone: 'now' }).mark([name(first), name(twin(first))], 'now')
      g.step(`${name(first)} and ${name(twin(first))}: change only the 1`, 'If 1 is in, take it out. If it is not, put it in. The size changes by one, so odd becomes even.')
      g.calm(true)
      for (const v of odd) if (v !== first) g.join(name(v), name(twin(v)))
      g.step('Every subset has exactly one partner', 'Doing it twice brings you back. So nobody is left over and nobody has two.')
      g.mark(odd.map(name), 'on')
      g.step(`Half of 2${sup(n)}: ${2 ** (n - 1)} odd subsets`, `And ${2 ** (n - 1)} even ones. This works for every n from 1 on.`)
      return g.done()
    },
  }),

  /** Pascal's triangle, or the Stirling triangle, built by its rule; then what is asked of it. */
  triangle: view<{ of?: 'C' | 'S'; n: number; k: number; show?: 'rule' | 'row' | 'stick' }>({
    controls: (d) => [
      { kind: 'number', key: 'n', label: 'Row n', min: Math.max(2, d.k), max: d.of === 'S' ? 5 : 6, value: d.n },
      { kind: 'number', key: 'k', label: 'k', min: 1, max: Math.min(5, d.n), value: d.k },
      ...(d.of === 'S' ? [] : [{ kind: 'choice' as const, key: 's', label: 'Show', options: [['rule', 'the rule'], ['row', 'a whole row'], ['stick', 'a column added up']] as [string, string][], value: d.show ?? 'rule' }]),
    ],
    make(d, i) {
      const S = d.of === 'S'
      const n = +i.n
      const k = i.s === 'stick' ? Math.min(+i.k, n - 1) : +i.k
      if (k > n) throw new Error(`k is at most n. Choose k up to ${n}.`)
      const f = S ? stirling : choose
      const name = (a: number, b: number) => `${S ? 'S' : 'C'}(${a}, ${b})`
      const m = motion({ id: 'choose-triangle', eyebrow: S ? 'Groups' : 'Choosing', title: S ? 'The Stirling triangle' : "Pascal's triangle" })
      const from = S ? 1 : 0
      const rows = range(n + 1 - from, from)
      const g = m.grid('g', rows.map((r) => rows.map((c) => (c <= r ? '·' : null))), { rowHeads: rows.map((r) => `${r}`), colHeads: rows.map(String) })
      g.s.dense = true
      const at = (r: number, c: number): [number, number] => [r - from, c - from]
      rows.forEach((r) => rows.forEach((c) => (c === from || c === r) && c <= r && g.set(...at(r, c), 1)))
      m.step('The edges are 1', S ? 'One way to put everything into one group, and one way to give everyone a group of their own.' : 'One way to take nothing, and one way to take all.')
      rows.forEach((r) => range(Math.max(0, r - from - 1), from + 1).forEach((c) => g.set(...at(r, c), f(r, c))))
      const [a, b] = [f(n - 1, k - 1), f(n - 1, k)]
      const show = S ? 'rule' : i.s
      if (show === 'rule') {
        m.mark(g.at(...at(n, k)), 'active')
        if (k > from) m.mark(g.at(...at(n - 1, k - 1)), 'focus')
        if (k < n) m.mark(g.at(...at(n - 1, k)), 'focus')
        m.step(`${name(n, k)} = ${S && k < n ? `${a} + ${k} × ${b}` : `${a} + ${b}`} = ${f(n, k)}`, S ? `Look at the last thing. Alone in a group: the others make ${k - 1}. Not alone: the others make ${k} groups, and it joins any of the ${k}.` : `Look at the last thing. Taken: ${k - 1} more out of ${n - 1}. Not taken: all ${k} out of ${n - 1}.`)
        m.calm()
        m.mark(g.at(...at(n, k)), 'active')
        m.step(`${name(n, k)} = ${f(n, k)}`, 'Every inner number is made this way from the row before it.')
      } else if (show === 'row') {
        const row = range(n + 1).map((c) => choose(n, c))
        range(n + 1).forEach((c) => g.mark(n, c, 'focus'))
        m.step(`${row.join(' + ')} = ${2 ** n}`, `Subsets of size 0, 1, …, ${n}. Together they are all 2${sup(n)} subsets.`)
        range(n + 1).forEach((c) => g.mark(n, c, c % 2 ? 'focus' : null))
        m.step(`Every second one: ${2 ** (n - 1)}`, `${row.filter((_, c) => c % 2).join(' + ')} = ${2 ** (n - 1)}, half of the row. The odd sizes and the even sizes balance.`)
      } else {
        const col = range(n - k, k).map((r) => choose(r, k))
        range(n - k, k).forEach((r) => g.mark(r, k, 'focus'))
        m.step(`Add column ${k} down to n = ${n - 1}`, `${col.join(' + ')} = ${sum(col)}.`)
        g.mark(n, k + 1, 'active')
        m.step(`The sum stands at C(${n}, ${k + 1}) = ${choose(n, k + 1)}`, `Choose ${k + 1} out of ${n} and ask which is the largest. If it is r + 1, the other ${k} come from the first r: C(r, ${k}) ways. Add over r.`)
      }
      return m.done()
    },
  }),

  /** Each point gets the sum of its two sources. */
  paths: view<{ w: number; h: number; tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'b', label: 'Yours: free, close 2,1, via 2,1 or cut 1,1-2,1', tries: d.tries, max: 14 }],
    make(d, { b: text }) {
      const { w, h } = d
      const b = readBlock(text, w, h)
      const n = pathCounts(w, h, b)
      const m = motion({ id: 'choose-paths', eyebrow: 'Lattice paths', title: `From (0, 0) to (${w}, ${h})` })
      const g = m.grid('g', range(h + 1).map(() => range(w + 1).map(() => '')), { rowHeads: range(h + 1).map((r) => `y=${h - r}`), colHeads: range(w + 1).map((x) => `${x}`) })
      g.s.dense = true
      const row = (y: number) => h - y
      const [sx, sy] = [b.shut, b.via]
      if (sx) g.set(row(sx[1]), sx[0], '✕').mark(row(sx[1]), sx[0], 'muted')
      if (sy) g.set(row(sy[1]), sy[0], '○')
      if (b.cut) g.arrow('cut', [row(b.cut[0][1]), b.cut[0][0]], [row(b.cut[1][1]), b.cut[1][0]], 'error')
      m.step(b.shut ? `(${b.shut.join(', ')}) is closed` : b.via ? `Every path must visit (${b.via.join(', ')})` : b.cut ? `The step (${b.cut[0].join(', ')}) to (${b.cut[1].join(', ')}) is closed` : 'Each move adds 1 to x or 1 to y', b.via ? `Points from which (${b.via.join(', ')}) cannot be on the path stay blank.` : 'Write at each point how many paths reach it.')
      for (const y of range(h + 1)) {
        m.calm(true)
        for (const x of range(w + 1)) {
          if (same(b.shut, x, y) || n[y][x] === null) continue
          g.set(row(y), x, n[y][x])
          g.mark(row(y), x, 'focus')
        }
        m.step(`Row y = ${y}: ${n[y].map((v, x) => (same(b.shut, x, y) ? '✕' : v)).filter((v) => v !== null).join(', ')}`, y === 0 ? (b.shut?.[1] === 0 ? 'Only one way along this row, and nothing gets past the closed point.' : 'Only one way: x + 1 every time.') : same(b.shut, b.shut?.[0] ?? -1, y) || (b.cut && b.cut[1][1] === y) ? 'Add the two points a path can come from. What is closed sends 0 onward.' : 'Add the two points a path can come from: one x less, or one y less.')
      }
      for (const r of range(h + 1)) for (const c of range(w + 1)) g.mark(r, c, null)
      if (sx) g.mark(row(sx[1]), sx[0], 'muted')
      g.mark(0, w, 'active')
      const T = n[h][w]!
      const C = (x: number, y: number) => choose(x + y, x)
      const all = C(w, h)
      const say = sx ? [`${all} − ${C(sx[0], sx[1])} × ${C(w - sx[0], h - sx[1])} = ${T}`, `All paths, minus those through (${sx.join(', ')}): paths to it times paths from it.`]
        : b.cut ? [`${all} − ${C(...b.cut[0])} × ${C(w - b.cut[1][0], h - b.cut[1][1])} = ${T}`, `All paths, minus those that use the step: paths to (${b.cut[0].join(', ')}) times paths from (${b.cut[1].join(', ')}).`]
        : sy ? [`${C(...sy)} × ${C(w - sy[0], h - sy[1])} = ${T}`, `Paths to (${sy.join(', ')}) times paths from it.`]
        : [`C(${w + h}, ${w}) = ${T}`, `Every path has ${w + h} moves, and ${w} of them add to x. Choose which.`]
      m.step(say[0], say[1])
      return m.done()
    },
  }),

  /** One path is one string of moves. */
  route: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own moves, X and Y', tries: d.tries, max: 7 }],
    make(_, { s: raw }) {
      const s = raw.toUpperCase().replace(/\s/g, '')
      if (!/^[XY]{2,7}$/.test(s)) throw new Error('Write 2 to 7 moves: X for x + 1, Y for y + 1.')
      const [w, h] = ['X', 'Y'].map((c) => [...s].filter((x) => x === c).length)
      if (w > 5 || h > 5) throw new Error('Use at most 5 moves of each kind.')
      const id = (x: number, y: number) => `${x},${y}`
      const at: Places = Object.fromEntries(range(h + 1).flatMap((y) => range(w + 1).map((x) => [id(x, y), [x * 0.62, -y * 0.62] as XY])))
      const m = motion({ id: 'choose-route', eyebrow: 'Lattice paths', title: 'A path is a string' })
      const g = new Net(m, at, range(h + 1).flatMap((y) => range(w + 1).flatMap((x) => [...(x < w ? [[id(x, y), id(x + 1, y)] as [string, string]] : []), ...(y < h ? [[id(x, y), id(x, y + 1)] as [string, string]] : [])])))
      for (const v of Object.keys(at)) g.label(v, '')
      const row = cells(m, 'a', [...s])
      g.ring = id(0, 0)
      g.step(`${w} moves X and ${h} moves Y`, `The path to (${w}, ${h}) is written as a string of ${s.length} moves.`)
      let [x, y] = [0, 0]
      ;[...s].forEach((c, i) => {
        const from = id(x, y)
        if (c === 'X') x++
        else y++
        m.calm(false)
        row.mark(i, 'active')
        g.markEdge(from, id(x, y), 'on').mark([from, id(x, y)], 'on')
        g.ring = id(x, y)
        g.step(`${c}: now at (${x}, ${y})`, c === 'X' ? 'X adds 1 to x.' : 'Y adds 1 to y.')
      })
      m.calm(false)
      range(s.length).filter((i) => s[i] === 'X').forEach((i) => row.mark(i, 'focus'))
      g.step(`C(${s.length}, ${w}) = ${choose(s.length, w)} strings, so as many paths`, `Choose which ${w} of the ${s.length} moves are X. The others are Y.`)
      return g.done()
    },
  }),

  /** The reader draws a path past a closed step. */
  draw: view<{ w: number; h: number; cut: string; answer: string }>({
    task(d) {
      const id = (x: number, y: number) => `${x},${y}`.replace(',', '')
      const { w, h } = d
      const at: Places = Object.fromEntries(range(h + 1).flatMap((y) => range(w + 1).map((x) => [id(x, y), [x * 0.7, -y * 0.7] as XY])))
      const edges = range(h + 1).flatMap((y) => range(w + 1).flatMap((x) => [...(x < w ? [[id(x, y), id(x + 1, y)] as [string, string]] : []), ...(y < h ? [[id(x, y), id(x, y + 1)] as [string, string]] : [])]))
      const cut = readBlock(`cut ${d.cut}`, w, h).cut!
      const shut = [id(...cut[0]), id(...cut[1])] as const
      const m = motion({ id: 'choose-draw', eyebrow: 'Lattice paths', title: 'Not a path yet' })
      const g = new Net(m, at, edges)
      for (const v of Object.keys(at)) if (v !== id(0, 0) && v !== id(w, h)) g.label(v, '')
      g.cut(...shut)
      const tap: NetTap = { key: 'e', picture: g.picture(), pick: 'edges' }
      const all = choose(w + h, w)
      const lost = choose(cut[0][0] + cut[0][1], cut[0][0]) * choose(w - cut[1][0] + h - cut[1][1], w - cut[1][0])
      return {
        ask: `Draw a path from 00 to ${id(w, h)}. Every move adds 1 to x or 1 to y. The step (${cut[0].join(', ')}) to (${cut[1].join(', ')}) is closed. Tap the lines to use.`,
        clue: `A path has ${w + h} moves: ${w} along x and ${h} along y.`,
        tap,
        gaps: [],
        answer: { e: d.answer },
        check({ e }) {
          const on = [...tapped(e).keys()].map((k) => k.split('>'))
          g.calm(true)
          let here = id(0, 0)
          const used: string[][] = []
          for (;;) {
            const next = on.filter(([a, b]) => a === here || b === here).filter((x) => !used.includes(x))
            const ahead = next.filter((x) => x.includes(here) && x.every((v) => +v[0] >= +here[0] && +v[1] >= +here[1]))
            if (ahead.length !== 1 || next.length !== 1) break
            used.push(ahead[0])
            here = ahead[0].find((v) => v !== here)!
          }
          if (here === id(w, h) && used.length === on.length) return { ok: true, say: `Right. It is one of ${all} − ${lost} = ${all - lost} paths.` }
          for (const [a, b] of on) g.markEdge(a, b, 'on')
          g.mark(here, 'bad')
          g.step(`The path stops at (${here[0]}, ${here[1]})`, on.length ? 'From here exactly one chosen line must go on, to a larger x or a larger y.' : 'Tap a line that starts at 00.')
          return { ok: false, say: `Not yet: look at the point (${here[0]}, ${here[1]}).`, show: g.done() }
        },
      }
    },
  }),

  /** A bad string is mirrored up to its first bad place. */
  mirror: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own 0s and 1s, as many of each', tries: d.tries, max: 8 }],
    make(_, { s }) {
      const n = s.length / 2
      if (!/^[01]{2,8}$/.test(s) || [...s].filter((c) => c === '0').length !== n) throw new Error('Write 2 to 8 symbols with as many 0s as 1s.')
      const v = level(s)
      const bad = firstBad(s)
      const id = (i: number) => `d${i}`
      const pos = (h: number[]): Places => Object.fromEntries(h.map((y, i) => [id(i), [i * 0.34, -y * 0.34] as XY]))
      const m = motion({ id: 'choose-mirror', eyebrow: 'Catalan', title: 'Mirror the first bad part' })
      const g = new Net(m, pos(v), [...s].map((_, i) => [id(i), id(i + 1)]))
      for (let i = 0; i <= s.length; i++) g.label(id(i), '')
      const row = cells(m, 'a', [...s])
      g.step('0 climbs one, 1 falls one', 'The path starts and ends at height 0, because there are as many 0s as 1s.')
      if (bad < 0) {
        g.mark(range(s.length + 1).map(id), 'ok')
        g.step('It never falls below the start', 'Every beginning has at least as many 0s as 1s. This is a good string.')
        g.step(`Good ones: ${choose(2 * n, n)} − ${choose(2 * n, n + 1)} = ${catalan(n)}`, `All C(${2 * n}, ${n}) strings, minus the bad ones C(${2 * n}, ${n + 1}). Try a string that starts with 1 to see why.`)
        return g.done()
      }
      g.mark(id(bad), 'bad')
      row.mark(bad - 1, 'error')
      g.step(`First bad place: after symbol ${bad}`, 'Here the 1s are ahead for the first time, so the path is one below its start.')
      m.calm(false)
      const flip = [...s].map((c, i) => (i < bad ? (c === '0' ? '1' : '0') : c)).join('')
      g.move(pos(v.map((y, i) => (i <= bad ? -2 - y : y)))).calm(true)
      range(bad).forEach((i) => {
        row.set(i, flip[i])
        row.mark(i, 'focus')
        g.markEdge(id(i), id(i + 1), 'on')
      })
      g.step(`Mirror everything up to there: ${flip}`, `0 and 1 trade places in that part. The path now starts 2 lower, so it has ${n + 1} 0s and ${n - 1} 1s.`)
      g.step(`Bad strings: C(${2 * n}, ${n + 1}) = ${choose(2 * n, n + 1)}`, `Each string with ${n + 1} 0s must cross that height too. Mirror it back at the first crossing and you get one bad string. So the two lists are equally long.`)
      g.step(`Good ones: ${choose(2 * n, n)} − ${choose(2 * n, n + 1)} = ${catalan(n)}`, `The Catalan number: C(${2 * n}, ${n}) / ${n + 1} = ${catalan(n)}.`)
      return g.done()
    },
  }),

  /** All balanced strings, the bad ones struck out. */
  balanced: view<{ pair: [string, string]; n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: `Pairs of ${d.pair.join(' ')}`, min: 1, max: 3, value: d.n }],
    make(d, i) {
      const n = +i.n
      const list = subsets(range(2 * n), n).map((z) => range(2 * n).map((k) => (z.includes(k) ? '0' : '1')).join(''))
      const m = motion({ id: 'choose-balanced', eyebrow: 'Catalan', title: 'Good and bad strings' })
      const a = new Wall(m, 'a', list.map((s) => s.replace(/0/g, d.pair[0]).replace(/1/g, d.pair[1])))
      m.step(`C(${2 * n}, ${n}) = ${list.length} strings with ${n} of each`, `Choose the places of ${d.pair[0]}.`)
      list.forEach((s, k) => a.mark(k, s[0] === '1' ? 'muted' : null))
      m.step(`Those that start with ${d.pair[1]} are bad`, `There is no ${d.pair[0]} before it to go with.`)
      list.forEach((s, k) => a.mark(k, firstBad(s) >= 0 ? 'muted' : 'focus'))
      m.step(`${many(catalan(n), 'string')} never ${catalan(n) === 1 ? 'has' : 'have'} ${d.pair[1]} ahead`, `${list.length} − ${list.length - catalan(n)} = ${catalan(n)}, which is C(${2 * n}, ${n}) / ${n + 1}.`)
      return m.done()
    },
  }),

  /** The root splits the keys: Catalan numbers from smaller ones. */
  roots: view<{ n: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Keys', min: 2, max: 6, value: d.n }],
    make(_, i) {
      const n = +i.n
      const m = motion({ id: 'choose-roots', eyebrow: 'Catalan', title: 'The root splits the rest' })
      const a = cells(m, 'a', range(n, 1))
      const t = sheet(m, 't', ['root', 'two sides', 'trees'])
      m.step(`Search trees on 1 to ${n}`, 'Choose the root. Smaller keys go to one side, larger keys to the other, and the two sides do not touch each other.')
      const each = range(n).map((r) => catalan(r) * catalan(n - 1 - r))
      range(n).forEach((r) => {
        m.calm(false)
        a.mark(r, 'active')
        const id = t.add([r + 1, `${r} and ${n - 1 - r}`, `${catalan(r)} × ${catalan(n - 1 - r)} = ${each[r]}`])
        t.mark(id, 'focus', 2)
        m.step(`Root ${r + 1}: ${each[r]} ${each[r] === 1 ? 'tree' : 'trees'}`, `${many(r, 'smaller key')} in ${many(catalan(r), 'tree')}, ${many(n - 1 - r, 'larger key')} in ${many(catalan(n - 1 - r), 'tree')}. Multiply.`)
      })
      m.calm(false)
      m.step(`${each.join(' + ')} = ${catalan(n)}`, `Different roots give different trees, so add. This is C(${2 * n}, ${n}) / ${n + 1} = ${catalan(n)}.`)
      return m.done()
    },
  }),

  /** Keys put into a search tree: a chain needs the smallest or the largest every time. */
  chain: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own order of 1 to 5', tries: d.tries, max: 11 }],
    make(_, { s }) {
      const v = whole(s, 'Write the numbers 1, 2, … in any order.')
      const n = v.length
      if (n < 2 || n > 5 || [...v].sort((a, b) => a - b).some((x, i) => x !== i + 1)) throw new Error('Write 1, 2, … up to at most 5, each once, in any order.')
      const m = motion({ id: 'choose-chain', eyebrow: 'Search trees', title: 'A tree as high as it can be' })
      const a = cells(m, 'a', range(n, 1), 'keys that are left')
      const t = parseTree(m, 't')
      const id = (x: number) => `k${x}`
      let left = range(n, 1)
      m.step(`Insert ${v.join(', ')}`, `A tree of ${n} keys has height ${n - 1} only if it is one chain. Watch which keys keep it a chain.`)
      const height = (x: number | null): number => (x === null ? -1 : 1 + Math.max(...[0, 1].map((k) => { const c = t.kids(id(x))[k]; return c ? height(+String(c).slice(1)) : -1 })))
      let good = true
      v.forEach((x, i) => {
        m.calm(false)
        const end = x === left[0] || x === left[left.length - 1]
        t.node(x, id(x))
        if (!i) t.setRoot(id(x))
        else
          for (let p = v[0]; ; ) {
            const side = x < p ? 0 : 1
            const c = t.kids(id(p))[side]
            if (!c) { t.attach(id(p), id(x), side); break }
            p = +String(c).slice(1)
          }
        left = left.filter((y) => y !== x)
        a.mark(x - 1, 'active')
        range(n, 1).filter((y) => !left.includes(y) && y !== x).forEach((y) => a.mark(y - 1, 'muted'))
        m.mark(id(x), 'active')
        if (!end) good = false
        m.step(`${x} is ${end ? (left.length ? 'an end of what is left' : 'the last key') : 'in the middle'}`, end ? (left.length ? 'So all later keys go to one side of it, and the chain goes on.' : 'There is only one choice for it.') : 'Smaller and larger keys are both still to come. They go to different sides, and the chain breaks.')
      })
      m.calm(false)
      m.step(good ? `Height ${n - 1}. Such orders: 2${sup(n - 1)} = ${2 ** (n - 1)}` : `Height ${height(v[0])}, not ${n - 1}`, good ? 'Smallest or largest: 2 choices each time, and 1 for the last key.' : `Only orders that take the smallest or the largest every time work: 2${sup(n - 1)} = ${2 ** (n - 1)} of them.`)
      return m.done()
    },
  }),
}
