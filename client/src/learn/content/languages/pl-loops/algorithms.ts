import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * Loops — a while loop peeling digits off a number, the order of events in
 * a for loop, and the invariant of "largest so far".
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── while: peel the digits off a number ───────────── */

export const digits: Algorithm = {
  id: 'pl-loop-digits',
  title: 'A while loop over the digits',
  blurb: 'While n is above 0: take its last digit with n % 10, use it, and drop it with n / 10. Nobody says in advance how many passes that takes.',
  legend: { active: 'the last digit, n % 10', new: 'just added', done: 'loop over' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '4721', min: 0, max: 99999999 }],
  random: () => ({ n: String(pick([4721, 90, 7, 0, 123456, 1000])) }),
  code: {
    pseudo: `
count ← 0; sum ← 0             // @start
while n > 0:                   // @test,stop
    d ← n % 10                 // @take
    count ← count + 1; sum ← sum + d
    n ← n / 10 (whole part)    // @drop
print count, sum               // @done`,
    c: `
int count = 0, sum = 0;        // @start
while (n > 0) {                // @test,stop
    int d = n % 10;            // @take
    count++; sum += d;
    n /= 10;                   // @drop
}
printf("%d %d\\n", count, sum); // @done`,
    python: `
count = total = 0              # @start
while n > 0:                   # @test,stop
    d = n % 10                 # @take
    count += 1; total += d
    n //= 10                   # @drop
print(count, total)            # @done`,
    java: `
int count = 0, sum = 0;        // @start
while (n > 0) {                // @test,stop
    int d = n % 10;            // @take
    count++; sum += d;
    n /= 10;                   // @drop
}
System.out.println(count + " " + sum); // @done`,
  },
  run: (inp) => {
    let n = num(inp.n, 4721, 0, 99999999)
    const start = n
    return trace((t) => {
      const A = t.array('n', n === 0 ? [] : String(n).split('').map(Number), { label: 'n', dense: true, capacity: Math.max(1, String(start).length) })
      const D = t.array('seen', [], { label: 'digits taken, in order', dense: true, capacity: Math.max(1, String(start).length) })
      let count = 0
      let sum = 0
      t.step('start', `n = ${n}. The loop will keep taking the last digit until nothing is left.`, { n, count, sum })
      for (;;) {
        if (!(n > 0)) {
          A.clear()
          t.step('stop', start === 0 ? 'n is 0 before the first pass, so the test is false at once and the body never runs: count stays 0. (0 has one digit; a do-while would run once and get that right.)' : `n is 0, so the test n > 0 is false and the loop ends. It ran ${count} times: once per digit.`, { n, count, sum })
          break
        }
        t.step('test', `Test: is n > 0? ${n} > 0, yes, so run the body.`, { n, count, sum })
        const d = n % 10
        A.role(A.length - 1, 'active')
        count += 1
        sum += d
        t.step('take', `d = n % 10 = ${d}, the last digit. count is now ${count}, sum is ${sum}.`, { n, d, count, sum })
        A.remove(A.length - 1)
        D.clear()
        D.push(d)
        D.role(D.length - 1, 'new')
        n = Math.trunc(n / 10)
        t.step('drop', `n = n / 10 keeps the whole part: n is now ${n}. The digit is gone from n.`, { n, d, count, sum })
      }
      D.clear()
      for (let i = 0; i < D.length; i++) D.role(i, 'done')
      t.print(`${count} ${sum}`)
      t.step('done', start === 0 ? 'The body never ran, so this loop reports 0 digits and sum 0 for the number 0.' : `${start} has ${count} digit${count === 1 ? '' : 's'} adding up to ${sum}. They came out last digit first.`, { count, sum })
    })
  },
}

/* ───────────── for: start, test, body, step ───────────── */

export const forOrder: Algorithm = {
  id: 'pl-loop-for',
  title: 'The order of a for loop',
  blurb: 'for (i = 0; i < n; i++): the start runs once, then test, body, step, test, body, step… until the test is false.',
  legend: { active: 'running now', done: 'ran before', removed: 'test was false', found: 'after the loop' },
  inputs: [{ name: 'n', label: 'n (0 to 4)', type: 'number', default: '3', min: 0, max: 4 }],
  random: () => ({ n: String(rint(0, 4)) }),
  code: {
    pseudo: `
i ← 0                          // @start
while i < n:                   // @test,exit
    print i                    // @body
    i ← i + 1                  // @step
// after the loop              @after`,
    c: `
for (int i = 0;                // @start
     i < n;                    // @test,exit
     i++)                      // @step
    printf("%d\\n", i);         // @body
// after the loop                 @after`,
    python: `
for i in range(n):             # @start,test,exit,step
    print(i)                   # @body
# after the loop                  @after`,
    java: `
for (int i = 0;                // @start
     i < n;                    // @test,exit
     i++)                      // @step
    System.out.println(i);     // @body
// after the loop                 @after`,
    js: `
for (let i = 0;                // @start
     i < n;                    // @test,exit
     i++)                      // @step
  console.log(i);              // @body
// after the loop                 @after`,
  },
  run: (inp) => {
    const n = num(inp.n, 3, 0, 4)
    return trace((t) => {
      const g = t.graph(
        'for',
        [
          { id: 'start', label: 'i = 0', x: 14, y: 50 },
          { id: 'test', label: 'i < n?', x: 42, y: 50 },
          { id: 'body', label: 'body', x: 68, y: 16 },
          { id: 'step', label: 'i++', x: 68, y: 84 },
          { id: 'after', label: 'after', x: 92, y: 50 },
        ],
        [
          { from: 'start', to: 'test' },
          { from: 'test', to: 'body' },
          { from: 'body', to: 'step' },
          { from: 'step', to: 'test' },
          { from: 'test', to: 'after' },
        ],
        { label: `for (i = 0; i < ${n}; i++)`, directed: true },
      )
      let tests = 0
      let bodies = 0
      const ran = new Set<string>()
      const show = (id: string, from?: string) => {
        g.clear()
        for (const r of ran) g.role(r, 'done')
        g.role(id, 'active')
        if (from) g.edgeRole(from, id, 'active')
        ran.add(id)
      }
      show('start')
      t.step('start', `The start part runs exactly once, before anything else: i = 0.`, { i: 0, n })
      let i = 0
      let prev = 'start'
      for (;;) {
        show('test', prev)
        tests++
        if (!(i < n)) {
          g.clear()
          for (const r of ran) g.role(r, 'done')
          g.role('test', 'removed')
          g.role('after', 'found')
          g.edgeRole('test', 'after', 'active')
          t.step('exit', `Test: ${i} < ${n} is false, so the loop ends and the program goes on after it.`, { i, n, tests, bodies })
          break
        }
        t.step('test', `Test: ${i} < ${n} is true, so the body runs.`, { i, n, tests, bodies })
        show('body', 'test')
        bodies++
        t.print(String(i))
        t.step('body', `The body runs with i = ${i}.`, { i, n, tests, bodies })
        show('step', 'body')
        i++
        t.step('step', `After the body, the step: i++ makes i = ${i}. Then back to the test.`, { i, n, tests, bodies })
        prev = 'step'
      }
      t.step('after', `The body ran ${bodies} time${bodies === 1 ? '' : 's'} and the test ran ${tests} time${tests === 1 ? "" : "s"}: one more, because the last test is the one that said false.${n === 0 ? ' With n = 0 the first test is already false, so the body never runs.' : ''}`, { i, n, tests, bodies })
    })
  },
}

/* ───────────── The invariant of "largest so far" ───────────── */

export const largest: Algorithm = {
  id: 'pl-loop-max',
  title: 'Largest so far: the invariant',
  blurb: 'Before each pass, best is the largest of a[0..i-1]. Each pass keeps that true for one more item; at the end it covers the whole array.',
  legend: { window: 'a[0..i-1]: already looked at', best: 'best so far', compare: 'a[i], being compared' },
  inputs: [{ name: 'a', label: 'Array', type: 'array', default: '31 74 12 74 55 90 8', maxLen: 10 }],
  random: () => ({ a: rarr(rint(5, 8), 1, 99).join(' ') }),
  code: {
    pseudo: `
best ← a[0]; at ← 0                 // @start
for i from 1 to n − 1:              // @hold
    if a[i] > best:                 // @cmp
        best ← a[i]; at ← i         // @new
// best is the largest of all of a     @done`,
    c: `
int best = a[0], at = 0;            // @start
for (int i = 1; i < n; i++) {       // @hold
    if (a[i] > best) {              // @cmp
        best = a[i]; at = i;        // @new
    }
}                                   // @done`,
    python: `
best, at = a[0], 0                  # @start
for i in range(1, len(a)):          # @hold
    if a[i] > best:                 # @cmp
        best, at = a[i], i          # @new
# best is the largest of a             @done`,
    java: `
int best = a[0], at = 0;            // @start
for (int i = 1; i < a.length; i++) { // @hold
    if (a[i] > best) {              // @cmp
        best = a[i]; at = i;        // @new
    }
}                                   // @done`,
  },
  run: (inp) => {
    const raw = Array.isArray(inp.a) && inp.a.length > 0 ? inp.a.slice(0, 10) : [31, 74, 12, 74, 55, 90, 8]
    return trace((t) => {
      const A = t.array('a', raw, { label: 'a' })
      let best = raw[0]
      let at = 0
      const paint = (upto: number, cmp?: number) => {
        A.clear()
        A.range([{ from: 0, to: upto - 1, role: 'window', label: 'looked at' }])
        A.role(at, 'best')
        if (cmp != null) A.role(cmp, 'compare')
      }
      paint(1)
      A.ptr('best', at)
      t.step('start', `Start with best = a[0] = ${best}. The invariant already holds: best is the largest of a[0..0], the one item looked at.`, { best, at, i: 1 })
      for (let i = 1; i < raw.length; i++) {
        paint(i, i)
        A.ptr('i', i)
        t.step('cmp', `Compare a[${i}] = ${raw[i]} with best = ${best}.`, { best, at, i, 'a[i]': raw[i] })
        if (raw[i] > best) {
          best = raw[i]
          at = i
          paint(i + 1)
          A.ptr('best', at)
          t.step('new', `${raw[i]} is larger: best = ${best}, at = ${at}. Now best is the largest of a[0..${i}].`, { best, at, i })
        } else {
          paint(i + 1)
          t.step('hold', `${raw[i]} is not larger${raw[i] === best ? ' (equal does not count with >, so the first place stays)' : ''}: best stays ${best}. It is still the largest of a[0..${i}].`, { best, at, i })
        }
      }
      paint(raw.length)
      A.ptr('i', null)
      t.print(`largest ${best} at index ${at}`)
      t.step('done', `i reached n = ${raw.length}, so the loop stops. The invariant now covers a[0..${raw.length - 1}], the whole array: best = ${best} is the largest, first found at index ${at}.`, { best, at })
    })
  },
}

export const algorithms: Algorithm[] = [digits, forOrder, largest]
