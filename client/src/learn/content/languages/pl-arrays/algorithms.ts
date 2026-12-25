import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Arrays and lists: finding an item by its address, asking for one that isn't
 * there, inserting into the middle, and a full list moving to a bigger block.
 * The code beside each is the reader's own (in/<language>.ts).
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (inp: Inputs, d: number[], max: number) => (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, max) : d)
const items = (n: number) => `${n} item${n === 1 ? '' : 's'}`

/** How many bytes one place takes: the number itself, or (Python, JavaScript) an arrow to it. */
const sizeIn = (lang?: PlLang) => (lang === 'go' || lang === 'python' || lang === 'js' ? 8 : 4)

/* ───────────── a[i] is worked out, not searched for ───────────── */

export const index: Algorithm = {
  id: 'pl-arr-index',
  title: 'Finding a[i]',
  blurb: 'The places are side by side and all the same size, so one sum finds any of them.',
  legend: { active: 'the item asked for' },
  inputs: [
    { name: 'a', label: 'a', type: 'array', default: '3 1 4 1 5', maxLen: 5, min: -99, max: 999 },
    { name: 'i', label: 'i', type: 'number', default: '3', min: 0, max: 7 },
  ],
  random: () => ({ a: rarr(5, 1, 99).join(' '), i: String(rint(0, 4)) }),
  code: {},
  run: (inp, lang) => {
    const a = list(inp, [3, 1, 4, 1, 5], 5)
    const i = num(inp.i, 3, -999, 999)
    if (i < 0 || i >= a.length) throw new Error(`Position ${i} doesn’t exist here. Try 0${a.length > 1 ? ` to ${a.length - 1}` : ''}.`)
    const size = sizeIn(lang)
    const base = 1000
    return trace((t) => {
      const A = t.array('a', a, { label: 'a', address: { base, size } })
      t.step('start', `${items(a.length)} side by side. The first is at address ${base}, and each place takes ${size} bytes.`)
      A.ptr('i', i)
      t.ask({ q: `We want a[${i}]. How many places do we skip?`, answer: String(i), wrong: [String(i + 1), String(i + 2)] })
      t.step('where', `Where is a[${i}]? Start at ${base} and skip ${i} place${i === 1 ? '' : 's'}: ${base} + ${i} × ${size} = ${base + i * size}.`, { i })
      A.role(i, 'active')
      t.print(String(a[i]))
      t.step('read', `Go straight there: a[${i}] is ${a[i]}. No other item was looked at.`, { i })
      t.step('after', 'Any other position takes the same one sum, in a list of five or of five million.', { i })
    })
  },
}

/* ───────────── One step past the end ───────────── */

/** What each language does with a position that isn't there. */
const REFUSED: Partial<Record<PlLang, string>> = {
  java: 'an ArrayIndexOutOfBoundsException',
  python: 'an IndexError',
  go: 'a panic',
  rust: 'a panic',
}

export const bounds: Algorithm = {
  id: 'pl-arr-bounds',
  title: 'Asking for an item that is not there',
  blurb: 'Memory goes on after the array. What happens there depends on the language.',
  legend: { active: 'the item asked for', removed: 'no such item', dim: 'not part of a' },
  inputs: [{ name: 'i', label: 'i', type: 'number', default: '5', min: -1, max: 5 }],
  random: () => ({ i: String([-1, 0, 4, 5][rint(0, 3)]) }),
  code: {},
  run: (inp, lang = 'python') => {
    const a = [3, 1, 4, 1, 5]
    const n = a.length
    const i = num(inp.i, 5, -1, 5)
    const size = sizeIn(lang)
    const unchecked = lang === 'c' || lang === 'cpp'
    return trace((t) => {
      const M = t.grid('memory', [['?', ...a, '?']], { label: 'a, and the memory around it', colLabels: Array.from({ length: n + 2 }, (_, k) => String(k - 1)), dense: true })
      M.role(0, 0, 'dim').role(0, n + 1, 'dim')
      t.step('start', `a has 5 items${unchecked ? ', from address 1000 on' : ''}. Around it lies memory that is not part of a.`)
      const inside = i >= 0 && i < n
      const read = (at: number, note: string) => {
        t.ask({ q: `What does a[${i}] give here?`, answer: String(a[at]), wrong: ['3', '4', '5', '1'].filter((v) => v !== String(a[at])).slice(0, 2) })
        M.role(0, at + 1, 'active')
        t.print(String(a[at]))
        t.step('read', note, { i })
      }
      if (unchecked) {
        t.step('where', `The sum works for any number: 1000 + ${i} × ${size} = ${1000 + i * size}.`, { i })
        if (inside) return read(i, `That is inside a: the value is ${a[i]}.`)
        t.ask({ q: `There is no item ${i}. What comes out?`, answer: 'Anything', wrong: ['An error', 'Always 0'] })
        M.role(0, i + 1, 'removed')
        t.print('?')
        t.step('read', 'Nobody checks. You get whatever lies there: a strange number, or a crash. The language promises nothing.', { i })
        return
      }
      if (lang === 'python' && i < 0) {
        t.step('ask', `${i} is below 0, so Python counts from the end: 5 − ${-i} = ${n + i}.`, { i })
        return read(n + i, `a[${i}] is the last item, ${a[n + i]}.`)
      }
      t.step('ask', inside ? `Is there a position ${i}? Yes.` : `Is there a position ${i}? No: they go from 0 to 4.`, { i })
      if (inside) return read(i, `Read it: ${a[i]}.`)
      t.ask({ q: `There is no item ${i}. What happens?`, answer: lang === 'js' ? 'It goes on' : 'It stops', wrong: [lang === 'js' ? 'It stops' : 'It goes on', 'It gives 0'] })
      M.role(0, i + 1, 'removed')
      if (lang === 'js') {
        t.print('undefined')
        t.step('stop', 'No error. The answer is undefined, and the program carries on with it.', { i })
      } else {
        t.print('error')
        t.step('stop', `The program stops here with ${REFUSED[lang] ?? 'an error'}. The memory outside is never read.`, { i })
      }
    })
  },
}

/* ───────────── Inserting shifts everything after it ───────────── */

/** What the last line of each language's code prints. C's code prints nothing. */
const SHOWN: Record<string, (xs: number[]) => string> = {
  cpp: (xs) => String(xs.length),
  java: (xs) => `[${xs.join(', ')}]`,
  python: (xs) => `[${xs.join(', ')}]`,
  js: (xs) => xs.join(' '),
  go: (xs) => `[${xs.join(' ')}]`,
  rust: (xs) => `[${xs.join(', ')}]`,
}

export const insert: Algorithm = {
  id: 'pl-arr-insert',
  title: 'Making room in the middle',
  blurb: 'The items stay side by side, so everything after the new one first moves one place right.',
  legend: { active: 'moving, or just put in', done: 'never moved', dim: 'free' },
  inputs: [
    { name: 'a', label: 'xs', type: 'array', default: '10 20 30 40', maxLen: 6, min: -9, max: 99 },
    { name: 'at', label: 'Insert at', type: 'number', default: '1', min: 0, max: 7 },
  ],
  random: () => {
    const n = rint(3, 6)
    return { a: rarr(n, 1, 50).join(' '), at: String(rint(0, 3)) }
  },
  code: {},
  run: (inp, lang) => {
    const a = list(inp, [10, 20, 30, 40], 6)
    const n = a.length
    const at = num(inp.at, 1, -999, 999)
    if (at < 0 || at > n) throw new Error(`Position ${at} is not in this list. Try 0 to ${n}.`)
    return trace((t) => {
      const A = t.array('xs', [...a, ''], { label: 'xs', dense: true })
      const paint = (hot?: number, gap?: number) => {
        A.clear()
        for (let k = 0; k < at; k++) A.role(k, 'done')
        if (gap !== undefined) A.role(gap, 'dim')
        if (hot !== undefined) A.role(hot, 'active')
      }
      A.role(n, 'dim').ptr('here', at)
      t.step('start', `Put 15 at position ${at}. There is one free place, at the end.`, { moved: 0 })
      t.ask(at < n ? { q: `Room is needed at position ${at}. Which item moves first?`, answer: String(a[n - 1]), wrong: [String(a[at]), 'All at once'] } : { q: `Room is needed at position ${at}. Which item moves first?`, answer: 'None', wrong: ['The last', 'All'] })
      let moved = 0
      for (let j = n - 1; j >= at; j--) {
        A.move(j + 1, j)
        A.set(j, '')
        moved++
        paint(j + 1, j)
        t.step('shift', moved === 1 ? `Start from the end: ${a[j]} moves one place right.` : `Then ${a[j]}.`, { moved })
      }
      A.set(at, 15)
      paint(at)
      t.step('put', `Position ${at} is free. Put 15 in it.`, { moved })
      paint()
      A.ptr('here', null)
      const all = [...a.slice(0, at), 15, ...a.slice(at)]
      const said = SHOWN[lang ?? '']?.(all)
      if (said) t.print(said)
      t.step('after', moved ? `${items(moved)} moved for one new one. In a long list, the front is the slowest place to insert.` : 'At the end, nothing moved. Adding there is cheap.', { moved })
    })
  },
}

/* ───────────── A full list moves house ───────────── */

/** The next size, by the rule each language's list really uses (checked with its own compiler or source). */
const nextSize = (cap: number, lang?: PlLang) => (lang === 'java' ? cap + (cap >> 1) : cap * 2)

export const grow: Algorithm = {
  id: 'pl-arr-grow',
  title: 'A full list moves house',
  blurb: 'No free place left: get a bigger block, copy everything over, give the old block back.',
  legend: { active: 'just added', dim: 'free, or left behind' },
  inputs: [{ name: 'n', label: 'Items to add', type: 'number', default: '6', min: 1, max: 8 }],
  random: () => ({ n: String(rint(5, 8)) }),
  code: {},
  run: (inp, lang) => {
    const n = num(inp.n, 6, 1, 10)
    return trace((t) => {
      let cap = 4
      let len = 0
      let copied = 0
      let blocks = 0
      // The label carries the address of the block: a new block has a new one.
      const block = (name: string) => {
        blocks++
        return t.array(`block${blocks}`, Array.from({ length: cap }, () => ''), { label: `${name}, at ${1000 * blocks}`, dense: true, index: false })
      }
      let A = block('xs')
      /** The free places are drawn as empty dashed ones. */
      const paint = (hot?: number) => {
        A.clear()
        for (let k = len; k < cap; k++) A.role(k, 'dim')
        if (hot !== undefined) A.role(hot, 'active')
      }
      const vars = () => ({ length: len, capacity: cap, copied })
      paint()
      t.step('start', 'An empty list with room for 4.', vars())
      for (let x = 1; x <= n; x++) {
        if (len === cap) {
          paint()
          t.step('full', `Add ${x}? The block is full, and the memory after it may belong to something else.`, vars())
          const old = A
          cap = nextSize(cap, lang)
          A = block('new block')
          for (let k = 0; k < cap; k++) A.role(k, 'dim')
          t.step('bigger', `So get a new block somewhere else, with room for ${cap}.${lang === 'js' ? ' (The engine picks the size. Here it doubles.)' : ''}`, vars())
          if (!copied) t.ask({ q: `How many items are copied over?`, answer: `All ${len}`, wrong: ['Only 1', 'None'] })
          for (let k = 0; k < len; k++) {
            A.set(k, old.get(k) ?? '')
            old.role(k, 'dim')
          }
          paint()
          copied += len
          t.step('copy', `Copy all ${len} items across. This is the slow part.`, vars())
          t.drop(old)
          A.opts.label = `xs, at ${1000 * blocks}`
          t.step('free', `Give the old block back. The list has moved, from ${1000 * (blocks - 1)} to ${1000 * blocks}.`, vars())
        }
        A.set(len++, x)
        paint(len - 1)
        t.step('push', `Add ${x} in the next free place.`, vars())
      }
      paint()
      t.print(String(n))
      t.step('after', copied ? `${items(n)} added, ${copied} copied. The bigger the list, the rarer the moves.` : `${items(n)} added, and nothing had to move yet.`, vars())
    })
  },
}

export const algorithms: Algorithm[] = [...stories, index, bounds, insert, grow]
