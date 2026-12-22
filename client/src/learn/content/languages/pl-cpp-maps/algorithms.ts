import { trace, type TTree } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * Maps and sets: a search down the tree, counting with [], the first item not
 * below x, keys dropped into buckets, and what "the same key" means when you
 * bring your own order.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (inp: Inputs, d: number[], max: number) => (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, max) : d)
const words = (v: unknown, d: string, max: number) => {
  const w = String(v ?? d).split(/\s+/).filter(Boolean).map((x) => x.slice(0, 6)).slice(0, max)
  return w.length ? w : d.split(' ')
}
const distinct = (a: number[]) => [...new Set(a)].sort((x, y) => x - y)

/** A balanced tree of these sorted keys. */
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

/* ───────────── map: down the tree ───────────── */

export const search: Algorithm = {
  id: 'pl-cpp-map-find',
  title: 'Left if smaller, right if larger',
  blurb: 'A map keeps its keys in a balanced tree. Every comparison throws half of what is left away.',
  legend: { active: 'comparing with this key', done: 'passed', found: 'the key' },
  inputs: [
    { name: 'a', label: 'Keys', type: 'array', default: '12 25 31 40 57 63 78', maxLen: 7 },
    { name: 'x', label: 'Find', type: 'number', default: '57', min: 0, max: 99 },
  ],
  random: () => {
    const a = distinct(rarr(7, 1, 99))
    return { a: a.join(' '), x: String(rint(0, 2) ? a[rint(0, a.length - 1)] : rint(1, 99)) }
  },
  code: {},
  run: (inp) => {
    const keys = distinct(list(inp, [12, 25, 31, 40, 57, 63, 78], 7))
    const x = num(inp.x, 57, 0, 99)
    return trace((t) => {
      const T = t.tree('m', { binary: true, label: 'the keys of m' })
      plant(T, keys)
      t.step('start', `${keys.length} keys. To the left of a key are the smaller ones, to its right the larger ones.`)
      let at: string | null = T.root
      let looks = 0
      const root = T.v(at) as number
      t.ask({ q: `find(${x}) starts at ${root}. What does it do next?`, answer: x === root ? 'It is there already' : x < root ? 'Goes left' : 'Goes right', wrong: ['Goes left', 'Goes right', 'Looks at every key in turn'], why: 'One comparison tells it which half can hold the key.' })
      while (at) {
        const v = T.v(at) as number
        looks++
        if (v === x) {
          T.role(at, 'found')
          t.step('find', `${x} is here, after ${looks} look${looks === 1 ? '' : 's'}.`)
          t.print('found')
          t.step('hit', 'find hands back this place: the key, and the value stored with it.')
          return
        }
        T.role(at, 'active')
        const next: string | null = x < v ? T.left(at) : T.right(at)
        t.step('find', `${x} is ${x < v ? 'smaller' : 'larger'} than ${v}. Go ${x < v ? 'left' : 'right'}${next ? '' : ', but nothing is there'}.`)
        T.role(at, 'done')
        at = next
      }
      t.print('not there')
      t.step('miss', `${x} would have to be here. find hands back end. Only ${looks} of ${keys.length} keys were looked at.`)
    })
  },
}

/* ───────────── [] makes what is missing ───────────── */

export const count: Algorithm = {
  id: 'pl-cpp-map-count',
  title: 'Counting with one line',
  blurb: 'freq[w] hands you the number stored for w. If there is none, it makes one first, with 0 in it.',
  legend: { active: 'changed now', window: 'made just now' },
  inputs: [{ name: 's', label: 'Words', type: 'string', default: 'tea milk tea egg tea' }],
  random: () => ({ s: Array.from({ length: 5 }, () => ['tea', 'milk', 'egg', 'rice'][rint(0, 3)]).join(' ') }),
  code: {},
  run: (inp) => {
    const w = words(inp.s, 'tea milk tea egg tea', 6)
    const room = new Set(w).size
    return trace((t) => {
      const W = t.array('w', w, { label: 'words', index: false })
      const G = t.grid('f', Array.from({ length: room }, () => [null, null]), { label: 'freq', colLabels: ['key', 'value'] })
      const freq = new Map<string, number>()
      const draw = () => {
        const rows = [...freq].sort((a, b) => (a[0] < b[0] ? -1 : 1))
        for (let r = 0; r < room; r++) {
          G.set(r, 0, rows[r]?.[0] ?? null)
          G.set(r, 1, rows[r]?.[1] ?? null)
        }
        G.clear()
        return (k: string) => rows.findIndex((x) => x[0] === k)
      }
      t.step('start', 'The map is empty.')
      w.forEach((k, i) => {
        W.clear()
        for (let j = 0; j < i; j++) W.role(j, 'dim')
        W.ptr('w', i)
        if (!freq.has(k)) {
          if (!i) t.ask({ q: `"${k}" is not in the map yet. What does freq["${k}"]++ do?`, answer: 'Makes it with 0, then adds 1', wrong: ['Stops with an error', 'Does nothing'], why: 'Square brackets always hand you a value, so a missing key is made on the spot.' })
          freq.set(k, 0)
          G.role(draw()(k), 1, 'window')
          t.step('add', `"${k}" is new. The brackets make it, with 0.`)
        }
        freq.set(k, freq.get(k)! + 1)
        G.role(draw()(k), 1, 'active')
        t.step('add', `Then ++: "${k}" is at ${freq.get(k)}.`)
      })
      draw()
      W.clear().ptr('w', null)
      for (const [k, n] of [...freq].sort((a, b) => (a[0] < b[0] ? -1 : 1))) t.print(`${k} ${n}`)
      t.step('after', 'Printed in the order of the keys, not the order they came in.')
    })
  },
}

/* ───────────── set: the first one not below x ───────────── */

export const bound: Algorithm = {
  id: 'pl-cpp-map-bound',
  title: 'The first one that is not below x',
  blurb: 'lower_bound walks down the tree and remembers the best place so far.',
  legend: { active: 'comparing with this one', best: 'best so far', dim: 'too small' },
  inputs: [
    { name: 'a', label: 'Bus times', type: 'array', default: '8 15 22 30 41 55', maxLen: 7 },
    { name: 'x', label: 'Now', type: 'number', default: '25', min: 0, max: 99 },
  ],
  random: () => ({ a: distinct(rarr(7, 1, 60)).join(' '), x: String(rint(0, 65)) }),
  code: {},
  run: (inp) => {
    const keys = distinct(list(inp, [8, 15, 22, 30, 41, 55], 7))
    const x = num(inp.x, 25, 0, 99)
    return trace((t) => {
      const T = t.tree('s', { binary: true, label: 'buses' })
      plant(T, keys)
      t.step('start', `It is ${x}. Which is the first bus that has not left?`)
      const right = keys.find((k) => k >= x)
      t.ask({ q: `What will lower_bound(${x}) find?`, answer: right === undefined ? 'end: no bus is left' : String(right), wrong: [String(keys.filter((k) => k < x).at(-1) ?? keys.at(-1)), String(x), 'end: no bus is left'], why: 'The smallest item that is equal to x or larger.' })
      let at: string | null = T.root
      let best: string | null = null
      while (at) {
        const v = T.v(at) as number
        T.role(at, 'active')
        t.step('bound', v < x ? `${v} has left. Everything to its left has too, so go right.` : `${v} is possible. Is there an earlier one? Go left.`)
        T.role(at, v < x ? 'dim' : 'best')
        if (v >= x) {
          if (best) T.role(best, null)
          best = at
          at = T.left(at)
        } else at = T.right(at)
      }
      t.print(best ? String(T.v(best)) : 'no bus')
      t.step('after', best ? `Nothing below. The last possible one, ${T.v(best)}, is the answer.` : 'None was possible, so the answer is end.')
    })
  },
}

/* ───────────── unordered: buckets ───────────── */

export const buckets: Algorithm = {
  id: 'pl-cpp-map-hash',
  title: 'Straight to the right bucket',
  blurb: 'A hash turns the key into a bucket number. No comparing on the way, and no order either.',
  legend: { active: 'the new key', found: 'found', dim: 'its bucket' },
  inputs: [
    { name: 'a', label: 'Keys', type: 'array', default: '12 7 22 9', maxLen: 6 },
    { name: 'x', label: 'Then find', type: 'number', default: '22', min: 0, max: 99 },
  ],
  random: () => {
    const a = [...new Set(rarr(5, 1, 60))]
    return { a: a.join(' '), x: String(a[rint(0, a.length - 1)]) }
  },
  code: {},
  run: (inp) => {
    const keys = [...new Set(list(inp, [12, 7, 22, 9], 6))].map((k) => Math.abs(k))
    const x = num(inp.x, 22, 0, 99)
    const m = 5
    return trace((t) => {
      const H = t.hash('s', m, { label: 's' })
      t.step('start', 'Five buckets. For a whole number, the bucket is the remainder after dividing by 5.')
      keys.forEach((k, i) => {
        const b = k % m
        const crowd = H.buckets[b].length
        if (i === 1) t.ask({ q: `Which bucket will ${k} go to?`, answer: String(b), wrong: [String((b + 1) % m), String((b + 3) % m), 'The next empty one'], why: `${k} divided by 5 leaves ${b}.` })
        const at = H.insert(b, k)
        H.clear().role(b, at, 'active')
        t.step('insert', crowd ? `${k} leaves ${b} too. The bucket is taken, so ${k} joins the chain.` : `${k} divided by 5 leaves ${b}: bucket ${b}.`)
      })
      const b = x % m
      H.clear().role(b, null, 'active')
      t.step('find', `Find ${x}: bucket ${b}, at once. The other four are never opened.`)
      const at = H.find(b, x)
      H.clear()
      if (at >= 0) H.role(b, at, 'found')
      t.print(at >= 0 ? 'yes' : 'no')
      t.step('find', at >= 0 ? `Then walk its short chain: ${at + 1} look${at ? 's' : ''}.` : `${x} is not in this chain, so it is nowhere.`)
      H.clear()
      t.step('after', 'When the chains get long, the container takes more buckets and puts every key in again.')
    })
  },
}

/* ───────────── Your own order decides what is "the same" ───────────── */

export const same: Algorithm = {
  id: 'pl-cpp-map-same',
  title: 'Neither is smaller? Then they are the same',
  blurb: 'A set never asks "are these equal". It asks your order twice.',
  legend: { compare: 'being compared', new: 'went in', removed: 'turned away' },
  inputs: [{ name: 's', label: 'Words', type: 'string', default: 'fig banana pear kiwi' }],
  random: () => ({ s: ['fig', 'pear', 'kiwi', 'mango', 'banana', 'plum'].sort(() => Math.random() - 0.5).slice(0, 4).join(' ') }),
  code: {},
  run: (inp) => {
    const w = words(inp.s, 'fig banana pear kiwi', 5)
    return trace((t) => {
      const S = t.array('s', [], { label: 'the set, shortest first', capacity: w.length, index: false })
      const N = t.array('n', [''], { label: 'coming in', index: false })
      t.step('start', 'The order you gave: a word is smaller when it is shorter.')
      const clash = w.findIndex((k, i) => w.slice(0, i).some((o) => o.length === k.length))
      w.forEach((k, i) => {
        N.clear().set(0, k)
        S.clear()
        const items = S.values() as string[]
        const twin = items.findIndex((o) => o.length === k.length)
        if (i === clash) t.ask({ q: `"${k}" comes in, and "${items[twin]}" is as long. What happens?`, answer: `"${k}" is turned away`, wrong: ['Both are kept', `"${k}" takes the place of "${items[twin]}"`], why: 'Neither is shorter than the other. For this set that means: the same item.' })
        if (twin >= 0) {
          N.role(0, 'compare')
          S.role(twin, 'compare')
          t.step('insert', `Is "${k}" shorter than "${items[twin]}"? No. Is "${items[twin]}" shorter? No.`)
          S.clear()
          N.clear().role(0, 'removed')
          t.step('insert', `Then they count as the same, and "${k}" stays out.`)
        } else {
          let at = items.findIndex((o) => o.length > k.length)
          if (at < 0) at = items.length
          S.insert(at, k)
          S.role(at, 'new')
          t.step('insert', `"${k}" has ${k.length} letters. ${items.length ? 'No item is as long, so it goes to its place.' : 'It is the first item.'}`)
        }
      })
      S.clear()
      N.clear().set(0, '')
      t.print(String(S.length))
      t.step('after', S.length < w.length ? 'To keep both, the order must tell them apart: length first, then the alphabet.' : 'All lengths were different, so everyone got in.')
    })
  },
}

export const algorithms: Algorithm[] = [search, count, bound, buckets, same]
