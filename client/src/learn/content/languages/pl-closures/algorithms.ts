import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint, rarr } from '../../../algorithms/util'

/*
 * Lambdas and closures — two counters with their own captured count,
 * functions made in a loop (one shared variable or one each), and a
 * filter → map → reduce pipeline.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── Two counters, two captured variables ───────────── */

export const cloCounter: Algorithm = {
  id: 'pl-clo-counter',
  title: 'Two counters',
  blurb: 'make_counter() returns a function that captured its own count. Each call of make_counter makes a new count, so c1 and c2 count separately.',
  legend: { new: 'just made', active: 'called now', write: 'being changed', dim: 'waiting' },
  inputs: [{ name: 'calls', label: 'which counter to call, in order (1 or 2)', type: 'array', default: '1 1 2 1', maxLen: 8 }],
  random: () => ({ calls: Array.from({ length: rint(3, 6) }, () => pick([1, 2])).join(' ') }),
  code: {
    pseudo: `
function make_counter():
    count ← 0
    return function: count ← count + 1; return count
c1 ← make_counter()                  // @make1
c2 ← make_counter()                  // @make2
print c1()   (or c2(), as chosen)    // @call
// each counter kept its own count       @done`,
    python: `
def make_counter():
    count = 0
    def next_value():
        nonlocal count
        count += 1
        return count
    return next_value
c1 = make_counter()                  # @make1
c2 = make_counter()                  # @make2
print(c1())                          # @call
# each counter kept its own count       @done`,
    js: `
function makeCounter() {
  let count = 0;
  return () => ++count;
}
const c1 = makeCounter();            // @make1
const c2 = makeCounter();            // @make2
console.log(c1());                   // @call
// each counter kept its own count       @done`,
  },
  run: (inp) => {
    const raw = Array.isArray(inp.calls) ? inp.calls.filter((v) => v === 1 || v === 2).slice(0, 8) : []
    const calls = raw.length ? raw : [1, 1, 2, 1]
    return trace((t) => {
      const G = t.graph('clo', [{ id: 'c1', label: 'c1', x: 16, y: 28 }, { id: 'e1', label: 'count = 0', x: 66, y: 28 }], [{ from: 'c1', to: 'e1' }], {
        label: 'functions | what they captured',
        directed: true,
      })
      const label = (id: string, text: string) => {
        const n = G.nodes.find((k) => k.id === id)
        if (n) n.label = text
      }
      const count = [0, 0]
      G.role('c1', 'new').role('e1', 'new').edgeRole('c1', 'e1', 'new')
      t.step('make1', 'make_counter() makes count = 0 and returns a new function that uses it. Its frame is wiped, but count lives on: the returned function, c1, holds on to it.', { c1: 0 })
      G.clear()
      G.addNode({ id: 'c2', label: 'c2', x: 16, y: 76 }).addNode({ id: 'e2', label: 'count = 0', x: 66, y: 76 })
      G.addEdge('c2', 'e2')
      G.role('c2', 'new').role('e2', 'new').edgeRole('c2', 'e2', 'new').role('c1', 'dim').role('e1', 'dim')
      t.step('make2', 'Calling make_counter() again runs it again: a new count = 0, and a new function, c2, holding that one. c1 and c2 share nothing.', { c1: 0, c2: 0 })
      for (const which of calls) {
        const k = which - 1
        const other = which === 1 ? 2 : 1
        count[k]++
        G.clear()
        label(`e${which}`, `count = ${count[k]}`)
        G.role(`c${which}`, 'active').edgeRole(`c${which}`, `e${which}`, 'active').role(`e${which}`, 'write')
        G.role(`c${other}`, 'dim').role(`e${other}`, 'dim')
        t.print(`c${which}: ${count[k]}`)
        t.step('call', `c${which}() adds 1 to its own count: ${count[k]}. c${other}'s count stays at ${count[other - 1]}.`, { c1: count[0], c2: count[1] })
      }
      G.clear()
      t.step('done', `c1 was called ${count[0]} time${count[0] === 1 ? '' : 's'} and c2 ${count[1]} time${count[1] === 1 ? '' : 's'}. Each remembered its own count between calls, with no global variable: that is a closure.`, { c1: count[0], c2: count[1] })
    })
  },
}

/* ───────────── Functions made in a loop ───────────── */

export const cloLoop: Algorithm = {
  id: 'pl-clo-loop',
  title: 'Functions made in a loop',
  blurb: 'Three functions are made in a loop, each returning i. Do they share one i, or does each pass of the loop have its own?',
  legend: { new: 'just made', active: 'called now', write: 'being changed', found: 'what it returns', dim: 'waiting' },
  inputs: [{ name: 'how', label: 'the loop variable is: shared or separate', type: 'string', default: 'shared' }],
  random: () => ({ how: pick(['shared', 'separate']) }),
  code: {
    pseudo: `
fs ← empty list
for i from 0 to 2:                       // @loop
    add (function: return i) to fs       // @make
for each f in fs: print f()              // @call
// shared i: 2 2 2; separate i: 0 1 2     @done`,
    python: `
fs = []
for i in range(3):                       # @loop
    fs.append(lambda: i)                 # @make
for f in fs: print(f(), end=" ")         # @call
# prints 2 2 2: one shared i              @done`,
    js: `
const fs = [];
for (let i = 0; i < 3; i++) {            // @loop
  fs.push(() => i);                      // @make
}
for (const f of fs) console.log(f());    // @call
// prints 0, 1, 2: let gives each pass its own i   @done`,
  },
  run: (inp) => {
    const shared = !(typeof inp.how === 'string' && inp.how.trim().toLowerCase().startsWith('sep'))
    return trace((t) => {
      const G = t.graph('loop', [], [], { label: shared ? 'one i for the whole loop' : 'a new i for every pass', directed: true })
      const label = (id: string, text: string) => {
        const n = G.nodes.find((k) => k.id === id)
        if (n) n.label = text
      }
      if (shared) G.addNode({ id: 'i', label: 'i = 0', x: 66, y: 50 })
      for (let k = 0; k < 3; k++) {
        G.clear()
        if (shared) {
          label('i', `i = ${k}`)
          G.role('i', 'write')
          t.step('loop', k === 0 ? 'The loop makes one variable i and changes it on every pass. (Python, and JavaScript with var, work like this.)' : `Next pass: the same i is changed to ${k}.`, { i: k })
        } else {
          G.addNode({ id: `i${k}`, label: `i = ${k}`, x: 66, y: 16 + 34 * k })
          G.role(`i${k}`, 'new')
          t.step('loop', k === 0 ? 'Each pass of the loop gets a fresh variable i. (JavaScript with let, Go 1.22 and later, and C# foreach work like this.)' : `Next pass: a new i, set to ${k}. The earlier ones are untouched.`, { i: k })
        }
        G.clear()
        G.addNode({ id: `f${k}`, label: `f${k}`, x: 16, y: 16 + 34 * k })
        const target = shared ? 'i' : `i${k}`
        G.addEdge(`f${k}`, target)
        G.role(`f${k}`, 'new').edgeRole(`f${k}`, target, 'new')
        t.step('make', shared ? `f${k} is made. It does not copy i's value; it captures the variable i itself, the same one as ${k === 0 ? 'every later function' : 'the functions before it'}.` : `f${k} is made and captures this pass's own i, which holds ${k}.`, { i: k })
      }
      G.clear()
      t.step('call', shared ? 'The loop is over. i was last set to 2 and stays 2. Now each function is called.' : 'The loop is over. Three functions, three separate i variables. Now each function is called.', {})
      const outs: number[] = []
      for (let k = 0; k < 3; k++) {
        G.clear()
        const target = shared ? 'i' : `i${k}`
        const v = shared ? 2 : k
        outs.push(v)
        G.role(`f${k}`, 'active').edgeRole(`f${k}`, target, 'active').role(target, 'found')
        t.step('call', `f${k}() follows its arrow and reads i: ${v}.${shared && k < 2 ? ` Not ${k}: i is read now, when f${k} runs, not when f${k} was made.` : ''}`, { [`f${k}()`]: v })
      }
      G.clear()
      t.print(outs.join(' '))
      t.step(
        'done',
        shared
          ? 'All three print 2. A closure captures the variable, not its value at that moment ("late binding"). In Python, write lambda i=i: i to copy the value into each function.'
          : 'They print 0 1 2: each function kept its own i. This is what most people expect, and why JavaScript\'s let and Go 1.22 changed the rule.',
        {},
      )
    })
  },
}

/* ───────────── filter → map → reduce ───────────── */

export const cloPipeline: Algorithm = {
  id: 'pl-clo-pipeline',
  title: 'filter, map, reduce',
  blurb: 'Three higher-order functions, each given a small function: keep the even numbers, square them, add them up.',
  legend: { compare: 'being tested', found: 'kept', removed: 'dropped', write: 'just made', done: 'added in' },
  inputs: [{ name: 'xs', label: 'the list', type: 'array', default: '1 2 3 4 5 6', maxLen: 8 }],
  random: () => ({ xs: rarr(rint(5, 8), 1, 12).join(' ') }),
  code: {
    pseudo: `
evens ← filter(xs, x → x is even)        // @filter
squares ← map(evens, x → x * x)          // @map
sum ← reduce(squares, (a, b) → a + b, 0) // @reduce
print sum                                // @done`,
    python: `
evens = [x for x in xs if x % 2 == 0]    # @filter
squares = [x * x for x in evens]         # @map
total = sum(squares)                     # @reduce
print(total)                             # @done`,
    js: `
const evens = xs.filter((x) => x % 2 === 0);        // @filter
const squares = evens.map((x) => x * x);            // @map
const sum = squares.reduce((a, b) => a + b, 0);     // @reduce
console.log(sum);                                   // @done`,
    java: `
int sum = Arrays.stream(xs)
    .filter(x -> x % 2 == 0)             // @filter
    .map(x -> x * x)                     // @map
    .sum();                              // @reduce
System.out.println(sum);                 // @done`,
  },
  run: (inp) => {
    const raw = Array.isArray(inp.xs) ? inp.xs.filter((v) => Number.isFinite(v)).slice(0, 8).map((v) => Math.trunc(v)) : []
    const xs = raw.length ? raw : [1, 2, 3, 4, 5, 6]
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs' })
      const E = t.array('evens', [], { label: 'evens' })
      const Q = t.array('squares', [], { label: 'squares' })
      const evens: number[] = []
      for (let i = 0; i < xs.length; i++) {
        A.role(i, 'compare')
        const keep = xs[i] % 2 === 0
        t.step('filter', `filter calls x → x is even on ${xs[i]}: ${keep ? 'true, so it is kept' : 'false, so it is dropped'}.`, { x: xs[i] })
        A.role(i, keep ? 'found' : 'removed')
        if (keep) {
          evens.push(xs[i])
          E.push(xs[i])
          E.role(E.length - 1, 'write')
        }
      }
      E.clear()
      t.step('filter', evens.length ? `filter returns a new list of the ${evens.length} kept: [${evens.join(', ')}]. xs itself is not changed.` : 'No number passed the test, so filter returns an empty list.', { kept: evens.length })
      const sq: number[] = []
      for (let i = 0; i < evens.length; i++) {
        E.clear()
        E.role(i, 'compare')
        sq.push(evens[i] * evens[i])
        Q.push(sq[i])
        Q.clear()
        Q.role(i, 'write')
        t.step('map', `map calls x → x * x on ${evens[i]}: ${sq[i]}.`, { x: evens[i], 'x * x': sq[i] })
      }
      E.clear()
      Q.clear()
      let sum = 0
      t.step('reduce', `reduce starts from 0 and folds the list into one number with (a, b) → a + b.`, { a: 0 })
      for (let i = 0; i < sq.length; i++) {
        const before = sum
        sum += sq[i]
        Q.role(i, 'done')
        t.step('reduce', `a + b = ${before} + ${sq[i]} = ${sum}.`, { a: sum, b: sq[i] })
      }
      t.print(String(sum))
      t.step('done', `The result is ${sum}. Each step was a library function doing the looping, given a small function that says what to do with one item.`, { sum })
    })
  },
}

export const algorithms: Algorithm[] = [cloCounter, cloLoop, cloPipeline]
