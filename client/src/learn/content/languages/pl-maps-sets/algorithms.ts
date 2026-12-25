import { trace } from '../../../engine/tracer'
import type { TGrid, Tracer } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Maps and sets: a key is hashed to its bucket and two keys collide, a set
 * drops repeats, counting with a map, keys in order (a search tree in some
 * languages, sorting the keys in others), and hash first, == second. The
 * code is in in/<language>.ts.
 */

/** A toy hash that can be checked by eye: how many letters the key has. */
const M = 5
const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
/** The words as they were typed. What the picture can't show gets a sentence, never a quiet change. */
const words = (v: unknown, max: number, long = 6) => {
  const ws = String(v ?? '').split(/[\s,]+/).filter(Boolean)
  if (!ws.length) throw new Error(max === 1 ? 'Type a word first.' : 'Type a few words first.')
  if (ws.length > max) throw new Error(max === 1 ? 'Type one word only.' : `Type at most ${max} words.`)
  if (ws.some((w) => !/^[A-Za-z]+$/.test(w) || w.length > long)) throw new Error(`Use words of 1 to ${long} English letters.`)
  return ws
}
const bucketOf = (w: string) => w.length % M
/** More than three in one bucket, and the picture is too small to read on a phone. */
const spread = (ws: string[]) => {
  const n = Array(M).fill(0) as number[]
  for (const w of new Set(ws)) if (++n[bucketOf(w)] > 3) throw new Error(`Bucket ${bucketOf(w)} would get more than 3 keys. Use words of different lengths.`)
  return ws
}
const why = (w: string) => `"${w}" has ${w.length} letter${w.length === 1 ? '' : 's'}${w.length >= M ? `, and ${w.length} mod ${M} is ${bucketOf(w)}` : ''}`

/** The five buckets as five rows: the keys of a bucket stand side by side, and a free place is empty. */
class Buckets {
  keys: string[][] = Array.from({ length: M }, () => [])
  g: TGrid
  constructor(t: Tracer, id: string, all: string[]) {
    const wide = Math.max(2, ...Array.from({ length: M }, (_, b) => new Set(all.filter((w) => bucketOf(w) === b)).size))
    this.g = t.grid(id, Array.from({ length: M }, () => Array.from({ length: wide }, () => '')), { label: 'five buckets', rowLabels: Array.from({ length: M }, (_, b) => String(b)), dense: true })
    this.clear()
  }
  /** Every free place is drawn dimmed. */
  clear() {
    this.g.clear()
    this.g.rows.forEach((row, b) => row.forEach((v, i) => this.g.role(b, i, v === '' ? 'dim' : null)))
  }
  open(b: number) {
    this.clear()
    this.g.rows[b].forEach((_, i) => this.g.role(b, i, 'window'))
  }
  put(w: string, shown = w) {
    const b = bucketOf(w)
    let i = this.keys[b].indexOf(w)
    if (i < 0) i = this.keys[b].push(w) - 1
    this.g.set(b, i, shown)
    return i
  }
}

/* ───────────── A key goes to its bucket ───────────── */

export const put: Algorithm = {
  id: 'pl-map-put',
  title: 'Every key has its bucket',
  blurb: 'A sum on the key itself says where it lives. Here: count its letters.',
  legend: { window: 'the bucket', new: 'a new key', write: 'a new value', dim: 'free' },
  inputs: [{ name: 'ws', label: 'keys (up to 6)', type: 'string', default: 'tom ravi meena asha ravi' }],
  random: () => ({ ws: pick(['tom ravi meena asha ravi', 'red blue green pink', 'a bb ccc dd a', 'tea milk tea cocoa']) }),
  code: {},
  run: (inp) => {
    const ws = spread(words(inp.ws, 6, 5))
    return trace((t) => {
      const H = new Buckets(t, 'm', ws)
      t.step('start', 'An empty map. Count a key’s letters: that is its bucket.')
      const seen = new Set<string>()
      ws.forEach((w, k) => {
        const b = bucketOf(w)
        const value = (k + 1) * 10
        H.open(b)
        t.step('hash', `${why(w)}. Go straight to bucket ${b}.`, { key: w, bucket: b })
        if (k === ws.length - 1) {
          const keys = new Set(ws).size
          t.ask({ q: `How many keys, once "${w}" is in?`, answer: String(keys), wrong: [String(keys === seen.size ? keys + 1 : keys - 1), String(keys + 2)] })
        }
        const i = H.put(w, `${w}: ${value}`)
        H.clear()
        if (seen.has(w)) {
          H.g.role(b, i, 'write')
          t.step('put', `"${w}" is already here. A key is kept once, so only its value changes.`, { key: w, bucket: b, keys: seen.size })
          return
        }
        seen.add(w)
        H.g.role(b, i, 'new')
        t.step('put', i ? `Another key lives here already: a collision. "${w}" goes in beside it.` : `The bucket is empty. "${w}" moves in with its value.`, { key: w, bucket: b, keys: seen.size })
      })
      H.clear()
      t.print(String(seen.size))
      t.step('after', `${seen.size} key${seen.size === 1 ? '' : 's'}. Nobody ever searched the whole map. Real maps mix all the letters, so the keys spread out better.`, { keys: seen.size })
    })
  },
}

/* ───────────── A set drops repeats ───────────── */

export const setAdd: Algorithm = {
  id: 'pl-set-add',
  title: 'One of each',
  blurb: 'Put everything in. What is there already stays out.',
  legend: { active: 'going in', compare: 'already there', new: 'new' },
  inputs: [{ name: 'xs', label: 'numbers (up to 7)', type: 'array', default: '3, 1, 3, 2, 1', maxLen: 7, min: 0, max: 99 }],
  random: () => ({ xs: pick(['3, 1, 3, 2, 1', '5, 5, 5', '1, 2, 3, 4', '7, 2, 7, 2, 9, 7']) }),
  code: {},
  run: (inp) => {
    const raw = Array.isArray(inp.xs) ? inp.xs : [3, 1, 3, 2, 1]
    const xs = raw.map(Number).filter(Number.isFinite).map((x) => Math.trunc(Math.max(0, Math.min(99, x)))).slice(0, 7)
    if (!xs.length) xs.push(3, 1, 3, 2, 1)
    return trace((t) => {
      const X = t.array('xs', xs, { label: 'xs', index: false, dense: true })
      const S = t.array('seen', [], { label: 'the set', index: false, dense: true })
      t.step('start', 'Some numbers, and an empty set.', { size: 0 })
      const seen: number[] = []
      const repeat = xs.findIndex((x, i) => xs.indexOf(x) < i)
      const askAt = repeat < 0 ? xs.length - 1 : repeat
      xs.forEach((x, i) => {
        X.clear()
        S.clear()
        const at = seen.indexOf(x)
        if (i === askAt) {
          const size = seen.length + (at >= 0 ? 0 : 1)
          t.ask({ q: `${x} goes in next. How large is the set then?`, answer: String(size), wrong: [String(size + 1), String(size - 1)] })
        }
        X.role(i, 'active')
        if (at >= 0) {
          S.role(at, 'compare')
          t.step('add', `${x} is in there. Nothing changes.`, { x, size: seen.length })
          return
        }
        seen.push(x)
        S.push(x)
        t.step('add', `${x} is new. In it goes.`, { x, size: seen.length })
      })
      X.clear()
      S.clear()
      t.print(String(seen.length))
      t.step('after', `${xs.length} number${xs.length === 1 ? '' : 's'}, ${seen.length} different. A real set uses buckets, so each question takes one step, however big it is.`, { size: seen.length })
    })
  },
}

/* ───────────── Counting ───────────── */

export const count: Algorithm = {
  id: 'pl-map-count',
  title: 'Counting with a map',
  blurb: 'The letter is the key. How often it came is the value.',
  legend: { active: 'this letter', compare: 'one more', new: 'first time' },
  inputs: [{ name: 'word', label: 'word (up to 6 letters)', type: 'string', default: 'banana' }],
  random: () => ({ word: pick(['banana', 'level', 'coffee', 'abc', 'zzz']) }),
  code: {},
  run: (inp) => {
    const typed = (typeof inp.word === 'string' ? inp.word : '').trim()
    if (!typed) throw new Error('Type a word first.')
    if (!/^[A-Za-z]{1,6}$/.test(typed)) throw new Error('Type one word of 1 to 6 English letters.')
    const word = [...typed]
    return trace((t) => {
      const W = t.array('word', word, { label: 'word', index: false, dense: true })
      const K = t.array('count', [], { label: 'count', index: false, dense: true })
      t.step('start', 'No key yet. Take the letters one by one.')
      const n = new Map<string, number>()
      word.forEach((c, i) => {
        W.clear()
        K.clear()
        W.role(i, 'active')
        const old = n.get(c)
        n.set(c, (old ?? 0) + 1)
        if (i === word.length - 1) t.ask({ q: `What will the count of '${c}' be?`, answer: String((old ?? 0) + 1), wrong: [String(old ?? 0), String((old ?? 0) + 2)] })
        if (old === undefined) {
          K.push(`${c}: 1`)
          t.step('count', `'${c}' has no count yet. It starts at 0, and one more makes 1.`, { c, count: 1 })
        } else {
          const at = [...n.keys()].indexOf(c)
          K.set(at, `${c}: ${old + 1}`)
          K.role(at, 'compare')
          t.step('count', `'${c}' again: ${old} and one more is ${old + 1}.`, { c, count: old + 1 })
        }
      })
      W.clear()
      K.clear()
      t.step('after', `${word.length} letter${word.length === 1 ? '' : 's'}, ${n.size} key${n.size === 1 ? '' : 's'}. One walk was enough.`)
    })
  },
}

/* ───────────── Keys in order ───────────── */

export const ordered: Algorithm = {
  id: 'pl-map-tree',
  title: 'Keys in order',
  blurb: 'The names arrive in any order and come out sorted.',
  legend: { active: 'printed now', new: 'the new key', done: 'already printed', compare: 'the smallest left', dim: 'taken already' },
  inputs: [{ name: 'ws', label: 'keys (up to 4, each up to 4 letters)', type: 'string', default: 'mina asha ravi dev' }],
  random: () => ({ ws: pick(['mina asha ravi dev', 'lime fig pear kiwi', 'dog cat emu ant', 'd b e a']) }),
  code: {},
  run: (inp, lang) => {
    const ws = [...new Set(words(inp.ws, 4, 4))]
    const tree = lang === 'java' || lang === 'cpp' || lang === 'rust'
    return trace((t) => {
      const first = () => {
        const low = [...ws].sort((a, b) => (a < b ? -1 : 1))[0]
        t.ask({ q: 'Which key will come out first?', answer: low, wrong: [...ws.filter((w) => w !== low).slice(0, 2), ...(ws.length === 1 ? ['None'] : [])] })
      }
      if (!tree) {
        const A = t.array('keys', ws, { label: 'the keys, as they came', index: false, dense: true })
        const S = t.array('sorted', [], { label: 'sorted', index: false, dense: true })
        t.step('start', lang === 'c' || lang === 'go' ? 'The map gives no order you can use. So take its keys and sort them.' : 'The map keeps the order of arrival. So sort the keys.')
        first()
        const left = ws.map((w, i) => ({ w, i })).sort((a, b) => (a.w < b.w ? -1 : 1))
        left.forEach(({ w, i }, k) => {
          if (k) A.role(left[k - 1].i, 'dim')
          A.role(i, 'compare')
          S.push(w)
          t.step('sort', k ? `Of those that are left, "${w}" is the smallest.` : `"${w}" is the smallest. It goes first.`)
        })
        A.clear()
        for (const { w } of left) t.print(w)
        t.step('after', 'Now walk the sorted keys, one on each line. The map itself has not changed.')
        return
      }
      const T = t.tree('m', { binary: true })
      t.step('start', 'An empty tree. Small keys will go left, large keys right.')
      for (const w of ws) {
        for (const id of T.nodes.keys()) T.role(id, null)
        const node = T.node(w)
        T.role(node, 'new')
        if (!T.root) {
          T.setRoot(node)
          t.step('put', `"${w}" is the first key: it stands on top.`, { key: w })
          continue
        }
        let cur: string = T.root
        const path: string[] = []
        for (;;) {
          const v = String(T.v(cur))
          const left = w < v
          path.push(`${left ? 'before' : 'after'} "${v}"`)
          const next = left ? T.left(cur) : T.right(cur)
          if (!next) {
            T.setChild(cur, left ? 0 : 1, node)
            break
          }
          cur = next
        }
        t.step('put', `"${w}" comes ${path.join(' and ')}. ${path.length === 1 ? 'One comparison' : `${path.length} comparisons`}, and it has its place.`, { key: w })
      }
      for (const id of T.nodes.keys()) T.role(id, null)
      const order: string[] = []
      const visit = (id: string | null) => {
        if (!id) return
        visit(T.left(id))
        order.push(String(T.v(id)))
        T.role(id, 'active')
        t.print(String(T.v(id)))
        t.step('walk', `Everything smaller is done. Next is "${String(T.v(id))}".`, { printed: order.length })
        T.role(id, 'done')
        visit(T.right(id))
      }
      first()
      visit(T.root)
      t.step('after', lang === 'rust' ? 'Left to right, the keys are sorted. A BTreeMap keeps several keys in each place, but the idea is this one.' : 'Left to right, the keys are sorted. The library also keeps the tree flat, so no path gets long.')
    })
  },
}

/* ───────────── Hash first, == second ───────────── */

export const get: Algorithm = {
  id: 'pl-map-get',
  title: 'Two questions for every key',
  blurb: 'Which bucket? And then: is it really you?',
  legend: { active: 'equal: this is it', window: 'the bucket', compare: 'another key', dim: 'free' },
  inputs: [
    { name: 'ws', label: 'keys in the map (up to 6)', type: 'string', default: 'tom ravi meena asha' },
    { name: 'q', label: 'look up', type: 'string', default: 'asha' },
  ],
  random: () => pick([
    { ws: 'tom ravi meena asha', q: 'asha' },
    { ws: 'tom ravi meena asha', q: 'john' },
    { ws: 'red blue green pink', q: 'gold' },
    { ws: 'tea milk cocoa', q: 'juicy' },
  ]),
  code: {},
  run: (inp) => {
    const ws = [...new Set(spread(words(inp.ws, 6, 5)))]
    const q = words(inp.q, 1, 5)[0]
    return trace((t) => {
      const H = new Buckets(t, 'm', ws)
      for (const w of ws) H.put(w)
      H.clear()
      t.step('start', `Is "${q}" in this map?`)
      const b = bucketOf(q)
      H.open(b)
      t.step('hash', `First question: which bucket? ${why(q)}. The other four are never opened.`, { bucket: b })
      const here = H.keys[b]
      const asked = here.includes(q) ? here.indexOf(q) + 1 : here.length
      t.ask({ q: `How many keys will it compare?`, answer: String(asked), wrong: [...new Set([ws.length, asked + 1, 0])].filter((x) => x !== asked).slice(0, 2).map(String) })
      for (let i = 0; i < here.length; i++) {
        H.clear()
        const k = here[i]
        if (k === q) {
          H.g.role(b, i, 'active')
          t.print('yes')
          t.step('found', `Second question: is "${k}" equal to "${q}"? Yes. Found.`, { bucket: b })
          return
        }
        H.g.role(b, i, 'compare')
        t.step('equal', `Second question: is "${k}" equal to "${q}"? No. Same bucket, another key.`, { bucket: b })
      }
      H.clear()
      t.print('no')
      t.step('missing', `Nothing${here.length ? ' more' : ''} in bucket ${b}. So "${q}" is not in the map at all.`, { bucket: b })
    })
  },
}

export const algorithms: Algorithm[] = [...stories, put, setAdd, count, ordered, get]
