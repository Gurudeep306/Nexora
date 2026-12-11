import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint, rarr } from '../../../algorithms/util'

/*
 * Iterating and transforming — what a for-each loop does underneath (an
 * iterator and next()), a generator that pauses at each yield, and a lazy
 * pipeline that sends one item at a time through every stage.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : d)))
const list = (v: unknown, d: number[], max: number) => {
  const raw = Array.isArray(v) ? v.filter((x) => Number.isFinite(x)).slice(0, max).map((x) => Math.trunc(x)) : []
  return raw.length ? raw : d
}

/* ───────────── for-each is next() until done ───────────── */

export const itNext: Algorithm = {
  id: 'pl-it-next',
  title: 'What for-each does',
  blurb: 'A for-each loop asks an iterator for the next item, again and again, until the iterator says there are no more.',
  legend: { active: 'the item next() hands back', done: 'already handed out' },
  inputs: [{ name: 'xs', label: 'The list', type: 'array', default: '10 20 30', maxLen: 7 }],
  random: () => ({ xs: rarr(rint(2, 5), 1, 50).join(' ') }),
  code: {
    pseudo: `
it ← an iterator over xs                  // @start
x ← next(it): one item, then move on      // @next
no items left: next says "done"           // @done`,
    python: `
it = iter(xs)                             # @start
x = next(it)        # for x in xs does this # @next
# next raises StopIteration at the end      @done`,
    java: `
Iterator<Integer> it = xs.iterator();     // @start
int x = it.next();  // while it.hasNext()  // @next
// hasNext() is false at the end          @done`,
    js: `
const it = xs[Symbol.iterator]();         // @start
let r = it.next();  // { value, done }    // @next
// r.done is true at the end              @done`,
    cpp: `
auto it = xs.begin();                     // @start
int x = *it; ++it;  // read, then move on // @next
// it == xs.end() at the end              @done`,
  },
  run: (inp) => {
    const xs = list(inp.xs, [10, 20, 30], 7)
    const n = xs.length
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs' })
      A.ptr('it', 0)
      t.step('start', `Make an iterator over the ${n} item${n === 1 ? '' : 's'}. It is a small object that remembers one thing: where it is. It starts before the first item.`, { position: 0 })
      const got: number[] = []
      for (let i = 0; i < n; i++) {
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.role(i, 'active')
        got.push(xs[i])
        A.ptr('it', i + 1 < n ? i + 1 : null)
        t.print(String(xs[i]))
        t.step('next', `next() hands back ${xs[i]} and moves the iterator one place on${i + 1 < n ? `, to ${xs[i + 1]}` : ', past the end'}. The loop body runs with x = ${xs[i]}.`, { x: xs[i], position: i + 1, handed: got.length })
      }
      A.clear()
      for (let k = 0; k < n; k++) A.role(k, 'done')
      t.step('done', `The next call finds no item left and says so: Python raises StopIteration, Java's hasNext() is false, JavaScript returns { done: true }, Rust returns None, C++'s iterator equals end(). The for-each loop stops there. ${n} item${n === 1 ? '' : 's'}, ${n + 1} asks: the last one only to learn it is over.`, { handed: n, asks: n + 1 })
    })
  },
}

/* ───────────── A generator pauses at yield ───────────── */

export const itGen: Algorithm = {
  id: 'pl-it-gen',
  title: 'A generator pauses at yield',
  blurb: 'A generator is a function that hands out one value at yield and then waits, with its local variables kept, until it is asked for the next one.',
  legend: { new: 'the value just yielded', done: 'taken earlier' },
  inputs: [{ name: 'k', label: 'How many Fibonacci numbers to take', type: 'number', default: '6', min: 1, max: 9 }],
  random: () => ({ k: String(rint(3, 9)) }),
  code: {
    pseudo: `
a, b ← 0, 1                               // @start
loop forever: yield a                     // @yield
    a, b ← b, a + b   (runs when asked)   // @resume
the caller stops asking                   // @stop`,
    python: `
def fib():
    a, b = 0, 1                           # @start
    while True:
        yield a      # pause, hand out a  # @yield
        a, b = b, a + b                   # @resume
# islice(fib(), k) asks only k times       @stop`,
    js: `
function* fib() {
  let [a, b] = [0, 1];                    // @start
  while (true) {
    yield a;         // pause, hand out a // @yield
    [a, b] = [b, a + b];                  // @resume
  }
} // fib().take(k) asks only k times      @stop`,
  },
  run: (inp) => {
    const k = num(inp.k, 6, 1, 9)
    return trace((t) => {
      const out = t.array('taken', [], { label: 'values the caller has taken', capacity: k })
      let a = 0
      let b = 1
      t.step('start', `Calling fib() runs nothing yet: it makes a paused generator. The first ask runs it from the top: a = 0, b = 1, up to the first yield.`, { a, b, asks: 0 })
      for (let i = 0; i < k; i++) {
        if (i > 0) {
          const na = b
          b = a + b
          a = na
          out.clear()
          for (let j = 0; j < i; j++) out.role(j, 'done')
          t.step('resume', `Ask number ${i + 1}: the generator carries on right after its yield, with its own a and b still there. a, b = b, a + b makes a = ${a}, b = ${b}. Then it loops back to yield.`, { a, b, asks: i + 1 })
        }
        out.push(a)
        out.clear()
        for (let j = 0; j < i; j++) out.role(j, 'done')
        out.role(i, 'new')
        t.print(String(a))
        t.step('yield', `yield ${a}: the value goes to the caller and the generator pauses on this line. Nothing more is worked out until the caller asks again.`, { a, b, yielded: a, asks: i + 1 })
      }
      out.clear()
      t.step('stop', `The caller asked ${k} time${k === 1 ? '' : 's'} and stops. The loop inside is "while True", so the generator could go on for ever, but it only ever did ${k} round${k === 1 ? '' : 's'} of work: values are made on demand. This is laziness.`, { a, b, asks: k })
    })
  },
}

/* ───────────── Lazy versus eager pipelines ───────────── */

/** The work the lazy pipeline does over 1 to 20 before it finds an odd square over limit. */
const lazyWork = (limit: number) => {
  let w = 0
  for (let n = 1; n <= 20; n++) {
    w++
    if (n % 2 === 0) continue
    w += 2
    if (n * n > limit) return w
  }
  return w
}


export const itLazy: Algorithm = {
  id: 'pl-it-lazy',
  title: 'Lazy and eager pipelines',
  blurb: 'Find the first odd square over a limit. An eager pipeline finishes each stage for every item; a lazy one sends one item through every stage, and stops at the first answer.',
  legend: { active: 'the item being worked on', dim: 'dropped by the filter', found: 'the answer', done: 'finished' },
  inputs: [
    { name: 'mode', label: 'lazy or eager', type: 'string', default: 'lazy' },
    { name: 'limit', label: 'first odd square over', type: 'number', default: '50', min: 1, max: 99 },
  ],
  random: () => ({ mode: rint(0, 1) ? 'lazy' : 'eager', limit: String(rint(5, 99)) }),
  code: {
    pseudo: `
numbers 1 to 20                            // @start
keep the odd ones                          // @filter
square them                                // @map
take the first square over the limit       // @find,done`,
    java: `
IntStream.rangeClosed(1, 20)   // lazy      // @start
    .filter(n -> n % 2 == 1)               // @filter
    .map(n -> n * n)                       // @map
    .filter(s -> s > limit).findFirst();   // @find,done`,
    js: `
Array.from({ length: 20 }, (_, i) => i + 1)  // eager  @start
  .filter((n) => n % 2 === 1)              // @filter
  .map((n) => n * n)                       // @map
  .find((s) => s > limit);                 // @find,done`,
    python: `
nums = range(1, 21)                        # @start
odd = (n for n in nums if n % 2 == 1)  # lazy  @filter
sq = (n * n for n in odd)                  # @map
next(s for s in sq if s > limit)           # @find,done`,
  },
  run: (inp) => {
    const lazy = String(inp.mode ?? 'lazy').trim().toLowerCase() !== 'eager'
    const limit = num(inp.limit, 50, 1, 99)
    const nums = Array.from({ length: 20 }, (_, i) => i + 1)
    return trace((t) => {
      const N = t.array('nums', nums, { label: 'numbers', dense: true })
      const O = t.array('odd', [], { label: 'odd ones', capacity: 10, dense: true })
      const S = t.array('sq', [], { label: 'squares', capacity: 10 })
      let work = 0
      t.step('start', `${lazy ? 'Lazy' : 'Eager'} pipeline over 1 to 20: keep the odd numbers, square them, and find the first square over ${limit}. Count every time a stage handles an item.`, { mode: lazy ? 'lazy' : 'eager', work })
      if (lazy) {
        for (let i = 0; i < nums.length; i++) {
          const n = nums[i]
          N.clear()
          for (let j = 0; j < i; j++) N.role(j, nums[j] % 2 ? 'done' : 'dim')
          N.role(i, 'active')
          work++
          if (n % 2 === 0) {
            N.role(i, 'dim')
            t.step('filter', `${n} goes into the filter: even, so it is dropped. It never reaches the map.`, { n, work })
            continue
          }
          O.push(n)
          O.clear()
          O.role(O.length - 1, 'active')
          work++
          const s = n * n
          S.push(s)
          S.clear()
          S.role(S.length - 1, 'active')
          t.step('map', `${n} is odd, so it passes the filter and goes straight on to the map: ${n} × ${n} = ${s}.`, { n, square: s, work })
          work++
          if (s > limit) {
            S.role(S.length - 1, 'found')
            t.print(String(s))
            t.step('find', `${s} > ${limit}: found. The pipeline stops here: ${nums.length - i - 1} number${nums.length - i - 1 === 1 ? ' was' : 's were'} never even looked at. ${work} pieces of work in all.`, { answer: s, work })
            return
          }
          t.step('find', `${s} is not over ${limit}. Only now does the next number start down the pipeline.`, { square: s, work })
        }
        t.print('none')
        t.step('done', `No odd square up to 19² is over ${limit}. ${work} pieces of work.`, { work })
        return
      }
      for (let i = 0; i < nums.length; i++) {
        work++
        N.clear()
        for (let j = 0; j <= i; j++) N.role(j, nums[j] % 2 ? 'done' : 'dim')
        if (nums[i] % 2) O.push(nums[i])
      }
      N.clear()
      for (let j = 0; j < nums.length; j++) N.role(j, nums[j] % 2 ? 'done' : 'dim')
      t.step('filter', `filter runs over all ${nums.length} numbers first and builds a whole new array of the ${O.length} odd ones. ${nums.length} pieces of work, before map has started.`, { work, odd: O.length })
      for (let i = 0; i < O.length; i++) {
        work++
        S.push(O.get(i) as number * (O.get(i) as number))
      }
      O.clear()
      for (let j = 0; j < O.length; j++) O.role(j, 'done')
      t.step('map', `map squares every one of them into another new array: ${O.length} more pieces of work, ${work} so far.`, { work, squares: S.length })
      for (let i = 0; i < S.length; i++) {
        work++
        const s = S.get(i) as number
        S.clear()
        for (let j = 0; j < i; j++) S.role(j, 'done')
        if (s > limit) {
          S.role(i, 'found')
          t.print(String(s))
          t.step('find', `find checks the squares from the start: ${s} > ${limit}, found. ${work} pieces of work in all, and two arrays were built that are now thrown away. The lazy version does ${lazyWork(limit)}: it stops at the answer.`, { answer: s, work })
          return
        }
        S.role(i, 'active')
        t.step('find', `find checks ${s}: not over ${limit}.`, { square: s, work })
      }
      t.print('none')
      t.step('done', `No square is over ${limit}. ${work} pieces of work.`, { work })
    })
  },
}

export const algorithms: Algorithm[] = [itNext, itGen, itLazy]
