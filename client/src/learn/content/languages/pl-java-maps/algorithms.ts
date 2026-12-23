import { trace, type TTree } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * Maps and sets: a key finds its bucket, two equal seats that miss each
 * other, a count in one line, three orders for the same keys, and the
 * nearest key below a number.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (inp: Inputs, d: number[], max: number) => (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, max) : d)
const words = (v: unknown, d: string, max: number) => {
  const w = String(v ?? '').split(/\s+/).filter(Boolean).map((x) => x.slice(0, 6)).slice(0, max)
  return w.length ? w : d.split(' ')
}
/** String.hashCode of Java: each character counts 31 times as much as the next. */
const hashOf = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 0)
/** What HashMap makes of a hash: the upper half is mixed in, then the last bits pick the bucket. */
const bucketOf = (h: number, size: number) => (h ^ (h >>> 16)) & (size - 1)
const WORDS = ['tea', 'milk', 'egg', 'rice', 'salt', 'fig', 'dal', 'corn']
const some = (n: number) => [...WORDS].sort(() => Math.random() - 0.5).slice(0, n)

/* ───────────── From key to bucket ───────────── */

export const buckets: Algorithm = {
  id: 'pl-java-map-hash',
  title: 'The key says where to look',
  blurb: 'hashCode turns the key into a number, and the number picks a bucket. No searching.',
  legend: { active: 'this key', found: 'found' },
  inputs: [
    { name: 's', label: 'put these', type: 'string', default: 'tea milk egg' },
    { name: 'k', label: 'then get', type: 'string', default: 'egg' },
  ],
  random: () => {
    const w = some(3)
    return { s: w.join(' '), k: rint(0, 2) ? w[rint(0, 2)] : 'nut' }
  },
  code: {},
  run: (inp) => {
    const w = [...new Set(words(inp.s, 'tea milk egg', 3))]
    const k = words(inp.k, 'egg', 1)[0]
    const m = 4
    return trace((t) => {
      const G = t.grid('b', Array.from({ length: Math.max(2, ...[0, 1, 2, 3].map((b) => w.filter((x) => bucketOf(hashOf(x), m) === b).length)) }, () => ['', '', '', '']), { label: 'buckets of the map, one under each number', colLabels: ['0', '1', '2', '3'] })
      const chains: string[][] = Array.from({ length: m }, () => [])
      t.step('start', 'An empty map with four buckets. (Java starts with 16.)')
      w.forEach((x, i) => {
        const h = hashOf(x)
        const b = bucketOf(h, m)
        G.clear()
        if (i === 1) t.ask({ q: `"${x}" has the hash ${h}. Who decides its bucket?`, answer: 'Only the key', wrong: ['The value', 'The order of the puts'], why: 'The same key must lead to the same bucket every time, or get would never find it.' })
        const crowd = chains[b].length
        G.set(crowd, b, x)
        G.role(crowd, b, 'active')
        chains[b].push(x)
        t.step('put', `"${x}" has the hash ${h}: bucket ${b}.${crowd ? ' Taken, so they share.' : ''}`)
      })
      const b = bucketOf(hashOf(k), m)
      G.clear().role(0, b, 'active')
      t.step('get', `get("${k}"): the same sum, so bucket ${b}.`)
      const at = chains[b].indexOf(k)
      G.clear()
      if (at >= 0) G.role(at, b, 'found')
      t.print(at >= 0 ? 'found' : 'null')
      t.step('look', at >= 0 ? `equals says yes${at ? `, to key ${at + 1} in here` : ''}. Out comes its value.` : `${chains[b].length ? 'No key here is equal' : 'It is empty'}: null. The others stay closed.`)
    })
  },
}

/* ───────────── equals and hashCode ───────────── */

export const same: Algorithm = {
  id: 'pl-java-map-same',
  title: 'Equal seats that miss each other',
  blurb: 'A HashSet asks two questions: which bucket? Then: are you equal? A key has to answer both.',
  legend: { active: 'being worked out', found: 'found', removed: 'goes wrong here' },
  inputs: [{ name: 's', label: 'Seat overrides', type: 'string', default: 'only equals', hint: 'only equals, only hashCode, both or none' }],
  random: () => ({ s: ['only equals', 'only hashCode', 'both', 'none'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const s = String(inp.s ?? '').toLowerCase()
    const eq = s.includes('equals') || s.includes('both')
    const hc = s.includes('hash') || s.includes('both')
    const ok = eq && hc
    return trace((t) => {
      const G = t.grid('g', [['', '', ''], ['', '', '']], { rowLabels: ['a', 'b'], colLabels: ['hash', 'bucket', 'equal?'] })
      // Without hashCode, each object has a number of its own.
      const h = hc ? [96, 96] : [73, 42]
      t.step('start', 'Two Seat objects, both row 3, number 2. a goes into the set. Then we ask for b.')
      G.set(0, 0, h[0])
      G.set(0, 1, h[0] % 16)
      G.role(0, 1, 'active')
      t.step('add', hc ? `a works out its hash from row and number: ${h[0]}. It lands in bucket ${h[0] % 16}.` : `Seat has no hashCode of its own, so a gets some number: ${h[0]}. It lands in bucket ${h[0] % 16}.`)
      t.ask({ q: `Seat overrides ${ok ? 'both' : eq ? 'only equals' : hc ? 'only hashCode' : 'neither'}. Will the set find b?`, answer: ok ? 'Yes' : 'No', wrong: ['Yes', 'No'], why: ok ? 'Same bucket, and equal.' : hc ? 'It finds the bucket, but there a and b are not equal.' : 'b is sent to another bucket.' })
      G.clear().set(1, 0, h[1])
      G.set(1, 1, h[1] % 16)
      G.role(1, 1, hc ? 'active' : 'removed')
      t.step('hash', hc ? 'b has the same row and number, so the same hash and the same bucket.' : `b is another object, so it gets another number: ${h[1]}. That is bucket ${h[1] % 16}, and nobody is there.`)
      G.clear()
      if (hc) {
        G.set(1, 2, eq ? 'yes' : 'no')
        G.role(1, 2, eq ? 'found' : 'removed')
        t.step('equal', eq ? 'In the bucket, equals compares row and number: equal.' : 'In the bucket sits a. Without an equals of its own, Seat compares objects: a and b are two.')
        G.clear()
      }
      t.print(String(ok))
      t.step('after', ok ? 'Found. Both questions had the right answer.' : `contains says false${eq && !hc ? '. equals was never even asked' : ''}. Override both, always.`)
    })
  },
}

/* ───────────── merge ───────────── */

export const merge: Algorithm = {
  id: 'pl-java-map-merge',
  title: 'merge: put it in, or add it on',
  blurb: 'merge(w, 1, Integer::sum) stores 1 for a new key. For a known one, it adds 1 to what is there.',
  legend: { active: 'written now', dim: 'counted' },
  inputs: [{ name: 's', label: 'Words', type: 'string', default: 'tea milk tea egg tea' }],
  random: () => ({ s: Array.from({ length: 5 }, () => WORDS[rint(0, 3)]).join(' ') }),
  code: {},
  run: (inp) => {
    const w = words(inp.s, 'tea milk tea egg tea', 6)
    const rows = [...new Set(w)]
    const again = w.findIndex((k, i) => w.indexOf(k) < i)
    return trace((t) => {
      const W = t.array('w', w, { label: 'words', index: false })
      const G = t.grid('m', [rows.map(() => ''), rows.map(() => '')], { label: 'count', rowLabels: ['key', 'value'] })
      const n = new Map<string, number>()
      t.step('start', 'The map is empty.')
      w.forEach((k, i) => {
        W.clear().ptr('w', i)
        for (let j = 0; j < i; j++) W.role(j, 'dim')
        G.clear()
        const old = n.get(k)
        if (i === (again < 0 ? 0 : again)) t.ask({ q: `"${k}" comes${old ? ' again' : ''}. What will its value be?`, answer: String((old ?? 0) + 1), wrong: ['1', '0', String((old ?? 0) + 2)], why: old ? `${old} is there, and sum adds 1.` : 'Nothing is there yet, so the 1 itself is stored.' })
        n.set(k, (old ?? 0) + 1)
        const r = rows.indexOf(k)
        G.set(0, r, k)
        G.set(1, r, n.get(k)!)
        G.role(1, r, 'active')
        t.step('merge', old ? `"${k}" has ${old}. Integer::sum makes ${old} + 1 = ${old + 1}.` : `"${k}" is new: store 1.`)
      })
      W.clear().ptr('w', null)
      G.clear()
      t.step('after', 'One line, no if, and never a null.')
    })
  },
}

/* ───────────── Three orders ───────────── */

export const orders: Algorithm = {
  id: 'pl-java-map-order',
  title: 'The same keys, three orders',
  blurb: 'All three maps get the same keys. Then we walk through each.',
  legend: { active: 'the new key', done: 'walked now' },
  inputs: [{ name: 'a', label: 'Keys, in this order', type: 'array', default: '20 3 17 8', maxLen: 5 }],
  random: () => ({ a: [...new Set(rarr(5, 1, 40))].join(' ') }),
  code: {},
  run: (inp) => {
    const a = [...new Set(list(inp, [20, 3, 17, 8], 5).map((x) => Math.abs(x)))]
    const hash = a.map((x, i) => ({ x, i })).sort((p, q) => bucketOf(p.x, 16) - bucketOf(q.x, 16) || p.i - q.i).map((p) => p.x)
    const up = [...a].sort((p, q) => p - q)
    return trace((t) => {
      const G = t.grid('g', ['Linked', 'Tree', 'Hash'].map(() => a.map(() => '')), { rowLabels: ['Linked', 'Tree', 'Hash'], colLabels: a.map((_, i) => String(i + 1)) })
      t.step('start', `Put in ${a.join(', ')}, in this order. How will they come out?`)
      const fill = (row: number, xs: number[]) => {
        G.clear()
        xs.forEach((x, i) => {
          G.set(row, i, x)
          G.role(row, i, 'done')
        })
      }
      t.step('linked', 'LinkedHashMap also ties its keys to a line, each one behind the last.')
      fill(0, a)
      t.step('linked', 'It hands them out as they came.')
      t.ask({ q: 'Which key does the TreeMap give first?', answer: String(up[0]), wrong: a.filter((x) => x !== up[0]).slice(0, 3).map(String).concat(a.length < 2 ? ['none'] : []), why: 'A TreeMap keeps its keys sorted.' })
      fill(1, up)
      t.step('tree', 'TreeMap: from small to large, whatever came first.')
      fill(2, hash)
      t.step('hash', 'HashMap goes from bucket to bucket. There are 16, and the bucket of a small number is what is left after dividing by 16.')
      G.clear()
      t.step('after', 'The order of a HashMap is a side effect. It changes when the map grows, so never count on it.')
    })
  },
}

/* ───────────── TreeMap: the nearest key ───────────── */

function plant(T: TTree, keys: number[]) {
  const grow = (lo: number, hi: number): string | null => {
    if (lo > hi) return null
    const mid = (lo + hi) >> 1
    const id = T.node(keys[mid])
    T.setChild(id, 0, grow(lo, mid - 1))
    T.setChild(id, 1, grow(mid + 1, hi))
    return id
  }
  T.setRoot(grow(0, keys.length - 1))
}

export const floor: Algorithm = {
  id: 'pl-java-map-floor',
  title: 'The last key that is not above x',
  blurb: 'A taxi has a price from 0 km, from 5 km, and so on. floorKey finds the step you are on.',
  legend: { active: 'comparing with this key', best: 'best so far', dim: 'too large' },
  inputs: [
    { name: 'a', label: 'Price steps, km', type: 'array', default: '0 5 10 20 40', maxLen: 7 },
    { name: 'x', label: 'Your trip, km', type: 'number', default: '12', min: 0, max: 99 },
  ],
  random: () => ({ a: [0, ...new Set(rarr(5, 2, 60))].join(' '), x: String(rint(0, 70)) }),
  code: {},
  run: (inp) => {
    const keys = [...new Set(list(inp, [0, 5, 10, 20, 40], 7))].sort((p, q) => p - q)
    const x = num(inp.x, 12, 0, 99)
    return trace((t) => {
      const T = t.tree('m', { binary: true, label: 'fares, by km' })
      plant(T, keys)
      const right = keys.filter((k) => k <= x).at(-1)
      const next = keys.find((k) => k > x)
      t.step('start', `A trip of ${x} km. Which price step counts? The last one that you have reached.`)
      t.ask({ q: `What will floorKey(${x}) give?`, answer: String(right ?? 'null'), wrong: [String(next ?? keys[0]), String(x), 'null'].filter((w) => w !== String(right ?? 'null')).slice(0, 2), why: 'The largest key that is equal to x or smaller.' })
      let at: string | null = T.root
      let best: string | null = null
      while (at) {
        const v = T.v(at) as number
        T.role(at, 'active')
        t.step('look', v <= x ? `${v} is possible. Is there a larger one that fits? Go right.` : `${v} is above ${x}. So is everything to its right. Go left.`)
        T.role(at, v <= x ? 'best' : 'dim')
        if (v <= x) {
          if (best) T.role(best, null)
          best = at
          at = T.right(at)
        } else at = T.left(at)
      }
      t.print(best ? String(T.v(best)) : 'null')
      t.step('after', best ? `Nothing below. The best so far, ${T.v(best)}, is the answer. A HashMap could not tell you: it does not know who is near.` : 'No key was small enough, so the answer is null.')
    })
  },
}

export const algorithms: Algorithm[] = [buckets, same, merge, orders, floor]
