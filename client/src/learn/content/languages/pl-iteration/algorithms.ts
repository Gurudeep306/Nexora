import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Iterating and transforming: next() until nothing is left, two lists closed
 * like a zip, values that fall through filter, map and reduce, the same line
 * run lazily and eagerly, and a function that pauses. The code is in
 * in/<language>.ts.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : d)))
/** The list as it was typed; how many and how large is checked by the player (maxLen, min, max). */
const nums = (inp: Inputs, name: string) => {
  const xs = inp[name] as number[]
  if (xs.some((x) => !Number.isInteger(x))) throw new Error('Use whole numbers here.')
  return xs
}
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

/* ───────────── for-each is next() until nothing is left ───────────── */

const NO_MORE: Record<string, string> = {
  c: 'it has reached the end',
  cpp: 'it has reached end()',
  java: 'hasNext() says false',
  python: 'next raises StopIteration',
  js: 'next() gives done: true',
  go: 'ok is false',
  rust: 'next() gives None',
}

export const next: Algorithm = {
  id: 'pl-it-next',
  title: 'One item at a time',
  blurb: 'An iterator remembers where it is. That is all it does.',
  legend: { active: 'handed out now', done: 'handed out before' },
  inputs: [{ name: 'xs', label: 'list (up to 6)', type: 'array', default: '10 20 30', maxLen: 6, min: -999, max: 9999 }],
  random: () => ({ xs: pick(['10 20 30', '7', '4 8 15 16 23', '5 5']) }),
  code: {},
  run: (inp, lang = 'python') => {
    const xs = nums(inp, 'xs')
    const n = xs.length
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs', index: false })
      A.ptr('it', 0)
      t.step('start', 'The iterator stands at the first item. Nothing is handed out yet.', { asked: 0 })
      xs.forEach((x, i) => {
        if (i) A.role(i - 1, 'done')
        A.role(i, 'active')
        A.ptr('it', i + 1 < n ? i + 1 : null)
        t.print(String(x))
        t.step('next', `“Next?” Here is ${x}. ${i + 1 < n ? 'The iterator moves on.' : 'That was the last one.'}`, { x, asked: i + 1 })
      })
      t.ask({ q: 'How often will it have asked “next?” in the end?', answer: String(n + 1), wrong: [String(n), String(n + 2)] })
      A.role(n - 1, 'done')
      t.step('done', `“Next?” Nothing is left: ${NO_MORE[lang]}. The loop ends. ${many(n, 'item')}, ${n + 1} questions.`, { asked: n + 1 })
    })
  },
}

/* ───────────── Two lists, closed like a zip ───────────── */

export const zip: Algorithm = {
  id: 'pl-it-zip',
  title: 'Two lists side by side',
  blurb: 'One position, two lists. The shorter one decides when it is over.',
  legend: { compare: 'the same position', new: 'the new pair', dim: 'nobody to pair with' },
  inputs: [
    { name: 'a', label: 'names (up to 5)', type: 'string', default: 'asha ravi tom' },
    { name: 'b', label: 'marks (up to 5)', type: 'array', default: '91 78 85 60', maxLen: 5, min: -99, max: 999 },
  ],
  random: () => pick([{ a: 'asha ravi tom', b: '91 78 85 60' }, { a: 'tom ann bob eve', b: '5 9' }, { a: 'x y z', b: '1 2 3' }, { a: 'solo', b: '7 8 9' }]),
  code: {},
  run: (inp, lang) => {
    const a = String(inp.a ?? '').split(/[\s,]+/).filter(Boolean)
    if (!a.length) throw new Error('Type at least one name.')
    if (a.length > 5) throw new Error('Type at most 5 names.')
    if (a.some((w) => [...w].length > 6)) throw new Error('Keep each name to 6 letters.')
    const b = nums(inp, 'b')
    const n = Math.min(a.length, b.length)
    const long = Math.max(a.length, b.length)
    const places = Array.from({ length: long }, (_, i) => i)
    return trace((t) => {
      // One grid, so the same position stands under itself; a place without an item is empty.
      const G = t.grid('lists', [places.map((i) => a[i] ?? ''), places.map((i) => b[i] ?? '')], { rowLabels: ['names', 'marks'], colLabels: places.map(String), dense: true })
      const P = t.array('pairs', [], { label: 'pairs', index: false, dense: true })
      t.step('start', 'Two lists that belong together. Walk them with one position.')
      for (let i = 0; i < n; i++) {
        G.clear()
        P.clear()
        if (i === n - 1) {
          t.ask({ q: `One list has ${a.length}, the other ${b.length}. How many pairs?`, answer: String(n), wrong: long > n ? [String(long), String(n - 1)] : [String(n - 1), String(n * 2)] })
        }
        G.role(0, i, 'compare').role(1, i, 'compare')
        P.push(`${a[i]} ${b[i]}`)
        P.role(i, 'new')
        if (lang === 'c') t.print(`${a[i]} ${b[i]}`)
        t.step('pair', `Position ${i}: ${a[i]} and ${b[i]} become one pair.`, { i })
      }
      G.clear()
      P.clear()
      const left = long - n
      for (let k = n; k < long; k++) G.role(0, k, 'dim').role(1, k, 'dim')
      t.print(String(n))
      t.step('stop', left ? `One list is over, so the walk is over. ${many(left, 'item')} left out, and nobody complains.` : 'Both lists end together. Everybody has a partner.', { pairs: n })
    })
  },
}

/* ───────────── The line: filter, map, reduce ───────────── */

const ROWS = ['xs', 'odd only', 'squared']

export const ride: Algorithm = {
  id: 'pl-it-ride',
  title: 'Filter, map, reduce',
  blurb: 'Each number falls through the same three stations.',
  legend: { active: 'on the move', removed: 'stopped by the filter', dim: 'not here, or not yet' },
  inputs: [{ name: 'xs', label: 'numbers (up to 6)', type: 'array', default: '3 4 1 2 5', maxLen: 6, min: 0, max: 20 }],
  random: () => ({ xs: pick(['3 4 1 2 5', '2 4 6', '1 3 5', '7 0 9 8']) }),
  code: {},
  run: (inp, lang) => {
    const xs = nums(inp, 'xs')
    const n = xs.length
    const odd = xs.map((x) => x % 2 === 1)
    return trace((t) => {
      const G = t.grid('line', [xs, xs.map(() => ''), xs.map(() => '')], { rowLabels: ROWS, dense: true })
      const S = t.array('total', [0], { label: 'total', inline: true })
      const rest = () => {
        for (let c = 0; c < n; c++) for (let r = 0; r < 3; r++) G.role(r, c, G.rows[r][c] === '' || (r === 0 && gone[c]) ? 'dim' : null)
        S.clear()
      }
      const gone = xs.map(() => false)
      let total = 0
      const filter = (c: number) => {
        rest()
        if (c === n - 1) {
          const say = ['The end', 'The filter', 'The square']
          t.ask({ q: `${xs[c]} comes last. How far does it get?`, answer: say[odd[c] ? 0 : 1], wrong: [say[odd[c] ? 1 : 0], say[2]] })
        }
        if (odd[c]) {
          G.set(1, c, xs[c])
          G.role(1, c, 'active')
          t.step('filter', `${xs[c]} is odd. It may go on.`, { x: xs[c], total })
        } else {
          G.role(0, c, 'removed')
          gone[c] = true
          t.step('skip', `${xs[c]} is even. For ${xs[c]}, the ride ends here.`, { x: xs[c], total })
        }
      }
      const map = (c: number) => {
        rest()
        G.set(2, c, xs[c] ** 2)
        G.role(2, c, 'active')
        t.step('map', `${xs[c]} × ${xs[c]}: ${xs[c]} becomes ${xs[c] ** 2}.`, { x: xs[c], total })
      }
      const reduce = (c: number) => {
        rest()
        const was = total
        total += xs[c] ** 2
        S.set(0, total)
        S.role(0, 'active')
        t.step('reduce', `${was} + ${xs[c] ** 2} = ${total}. Many values become one.`, { x: xs[c], total })
      }
      rest()
      t.step('start', lang === 'js' ? 'Each station does the whole list first.' : 'Three stations, one number at a time.', { total })
      const all = xs.map((_, c) => c)
      if (lang === 'js') {
        all.forEach(filter)
        all.filter((c) => odd[c]).forEach(map)
        all.filter((c) => odd[c]).forEach(reduce)
      } else {
        for (const c of all) {
          filter(c)
          if (odd[c]) {
            map(c)
            reduce(c)
          }
        }
      }
      rest()
      t.print(String(total))
      const k = odd.filter(Boolean).length
      t.step('after', k ? `${n} went in, ${k} came through, 1 total came out.` : 'Nothing came through, so the total is still its start: 0.', { total })
    })
  },
}

/* ───────────── The same line, lazy and eager ───────────── */

/** What is printed when no square fits. The other languages print nothing at all. */
const NOTHING: Record<string, string> = { js: 'undefined', rust: 'None' }

export const lazy: Algorithm = {
  id: 'pl-it-lazy',
  title: 'Everything, or just enough',
  blurb: 'Find the first odd square above a limit, in two ways.',
  legend: { active: 'worked on now', window: 'done in one go', removed: 'stopped by the filter', dim: 'not here, or not yet' },
  inputs: [
    { name: 'mode', label: 'lazy or eager', type: 'string', default: 'lazy' },
    { name: 'limit', label: 'square above', type: 'number', default: '5', min: 0, max: 64 },
  ],
  random: () => ({ mode: pick(['lazy', 'eager']), limit: String(pick([0, 5, 20, 40, 60])) }),
  code: {},
  run: (inp, lang) => {
    const mode = String(inp.mode ?? '').trim().toLowerCase()
    if (mode !== 'lazy' && mode !== 'eager') throw new Error('Type lazy or eager.')
    const eager = mode === 'eager'
    const limit = num(inp.limit, 5, 0, 64)
    const COUNT = 7
    const xs = Array.from({ length: COUNT }, (_, i) => i + 1)
    return trace((t) => {
      const G = t.grid('line', [xs, xs.map(() => ''), xs.map(() => '')], { label: eager ? 'eager: station by station' : 'lazy: number by number', rowLabels: ['n', 'odd', 'n × n'], dense: true })
      let work = 0
      let seen = 0
      const rest = () => {
        for (let c = 0; c < COUNT; c++) for (let r = 0; r < 3; r++) G.role(r, c, r === 0 ? (c < seen ? null : 'dim') : G.rows[r][c] === '' ? 'dim' : null)
      }
      rest()
      // Only JavaScript has both ways in its code: the other six show the lazy line, so say that this is a what-if.
      const start = eager && lang !== 'js' ? 'What if each step made its whole list first? The code here never does: it is lazy.' : `Wanted: the first odd square above ${limit}. Count the work.`
      t.step('start', start, { work })
      if (eager) {
        seen = COUNT
        work += COUNT
        for (const x of xs) if (x % 2) G.set(1, x - 1, x)
        rest()
        for (const x of xs) if (x % 2) G.role(1, x - 1, 'window')
        t.step('filter', `The filter runs over all ${COUNT} numbers and builds a new list.`, { work })
        work += 4
        for (const x of xs) if (x % 2) G.set(2, x - 1, x * x)
        rest()
        for (const x of xs) if (x % 2) G.role(2, x - 1, 'window')
        t.step('map', 'Then the map squares all 4 of them: one more list.', { work })
      }
      for (const x of xs) {
        if (!eager) {
          seen = x
          work++
          rest()
          if (x % 2 === 0) {
            G.role(0, x - 1, 'removed')
            t.step('skip', `${x} is even. Take the next number.`, { work })
            continue
          }
          G.set(1, x - 1, x)
          G.set(2, x - 1, x * x)
          work++
        } else if (x % 2 === 0) continue
        rest()
        G.role(2, x - 1, 'active')
        work++
        if (x * x > limit) {
          const spared = eager ? 0 : COUNT - x
          t.ask({ q: `${x * x} is the answer. How many numbers were never touched?`, answer: spared ? String(spared) : 'None', wrong: [spared ? 'None' : String(COUNT - x || 4), spared === 4 ? '3' : '4'] })
          t.print(lang === 'rust' ? `Some(${x * x})` : String(x * x))
          const never = COUNT - x
          t.step('find', eager ? `${x * x} is above ${limit}. Found, after ${work} pieces of work. Most of them were for nothing.` : `${x * x} is above ${limit}. Stop, after ${work} pieces of work.${never ? ` ${never === 1 ? 'One number was' : `${never} numbers were`} never touched.` : ''}`, { work })
          return
        }
        t.step('look', `${x * x} is not above ${limit}. ${eager ? 'Look at the next square.' : 'Only now, take the next number.'}`, { work })
      }
      t.ask({ q: `All ${COUNT} numbers are through. What is the answer?`, answer: 'None', wrong: ['64', '49'] })
      rest()
      if (NOTHING[lang ?? '']) t.print(NOTHING[lang ?? ''])
      t.step('none', `None of these squares is odd and above ${limit}.${NOTHING[lang ?? ''] ? '' : ' So nothing is printed.'}`, { work })
    })
  },
}

/* ───────────── A function that pauses ───────────── */

export const gen: Algorithm = {
  id: 'pl-it-gen',
  title: 'Asked, answered, paused',
  blurb: 'It could go on for ever. It only works when it is asked.',
  legend: { new: 'handed out now', window: 'changed now' },
  inputs: [{ name: 'k', label: 'how many to take', type: 'number', default: '5', min: 0, max: 8 }],
  random: () => ({ k: String(rint(0, 8)) }),
  code: {},
  run: (inp, lang) => {
    const k = num(inp.k, 5, 0, 8)
    const pauses = lang === 'python' || lang === 'js' || lang === 'go'
    return trace((t) => {
      let a = 0
      let b = 1
      const S = t.array('state', [a, b], { label: pauses ? 'inside the paused function: a, b' : 'what it remembers: a, b', index: false, dense: true })
      const O = t.array('taken', [], { label: 'taken by the program', index: false, dense: true })
      t.step('start', 'It is ready, and nothing has happened yet. It waits.', { asked: 0 })
      for (let i = 0; i < k; i++) {
        if (pauses && i) {
          const s = a + b
          a = b
          b = s
          S.set(0, a)
          S.set(1, b)
          O.clear()
          S.range([{ from: 0, to: 1, role: 'window' }])
          t.step('resume', `Asked again. It wakes up where it stopped: a is ${a}, b is ${b}.`, { asked: i + 1 })
          S.range([])
        }
        O.clear()
        O.push(a)
        O.role(i, 'new')
        t.print(String(a))
        const given = a
        if (!pauses) {
          const s = a + b
          a = b
          b = s
          S.set(0, a)
          S.set(1, b)
        }
        t.step('yield', pauses ? `It hands out ${given} and stops right there. a and b stay as they are.` : `Asked: it hands out ${given}. It keeps ${a} and ${b} for the next time.`, { asked: i + 1 })
      }
      t.ask({ q: 'Nobody asks again. What does it do now?', answer: 'It waits', wrong: ['It goes on', 'It restarts'] })
      O.clear()
      t.step('stop', k ? `Nobody asks any more, so nothing more is worked out. ${many(k, 'question')}, ${many(k, 'number')}.` : 'Nobody asked, so not one number was worked out.', { asked: k })
    })
  },
}

export const algorithms: Algorithm[] = [next, zip, ride, lazy, gen]
