import { trace } from '../../../engine/tracer'
import type { Algorithm, Role } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Defining and calling functions — a call replaced by its result, the call
 * stack for max3 built from max2, and how Java picks an overload.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── A call is replaced by its result ───────────── */

export const callValue: Algorithm = {
  id: 'pl-fn-call',
  title: 'A call becomes its result',
  blurb: 'y = square(a) + square(b): each call pushes a frame, runs, returns a value and is replaced by it. Then the + can happen.',
  legend: { active: 'being worked out', found: 'a returned value', new: 'the running call' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '3', min: -20, max: 20 },
    { name: 'b', label: 'b', type: 'number', default: '4', min: -20, max: 20 },
  ],
  random: () => ({ a: String(rint(-9, 9)), b: String(rint(-9, 9)) }),
  code: {
    pseudo: `
function square(x): return x * x     // @run
y ← square(a) + square(b)            // @start,call,ret,add`,
    c: `
int square(int x) { return x * x; }  // @run
int y = square(a) + square(b);       // @start,call,ret,add`,
    python: `
def square(x): return x * x          # @run
y = square(a) + square(b)            # @start,call,ret,add`,
    java: `
static int square(int x) { return x * x; } // @run
int y = square(a) + square(b);       // @start,call,ret,add`,
    js: `
const square = (x) => x * x;         // @run
const y = square(a) + square(b);     // @start,call,ret,add`,
  },
  run: (inp) => {
    const a = num(inp.a, 3, -20, 20)
    const b = num(inp.b, 4, -20, 20)
    return trace((t) => {
      const E = t.array('expr', [`square(${a})`, '+', `square(${b})`], { label: 'y = …' })
      const S = t.stack('frames', 'call stack')
      S.push('main')
      t.step('start', `To work out y, the program needs the value of each call first.`, { a, b })
      const call = (slot: number, arg: number) => {
        E.clear()
        E.role(slot, 'active')
        S.clear()
        S.push(`square  x = ${arg}`)
        S.role(S.length - 1, 'new')
        t.step('call', `Call square(${arg}): a new frame goes on top of the stack, and its parameter x is set to the argument, ${arg}. main waits.`, { x: arg })
        const r = arg * arg
        S.set(S.length - 1, `square  x = ${arg}  → ${r}`)
        t.step('run', `Inside square: x * x = ${arg} * ${arg} = ${r}. return hands ${r} back.`, { x: arg, result: r })
        S.pop()
        S.clear()
        E.set(slot, r)
        E.clear()
        E.role(slot, 'found')
        t.step('ret', `The frame is popped and x is gone. In main, the call square(${arg}) is replaced by its value, ${r}.`, { result: r })
        return r
      }
      const ra = call(0, a)
      const rb = call(2, b)
      E.clear()
      E.role(0, 'found')
      E.role(2, 'found')
      t.step('add', `Both calls are now plain numbers: ${ra} + ${rb}.`, { 'square(a)': ra, 'square(b)': rb })
      E.remove(2)
      E.remove(1)
      E.set(0, ra + rb)
      E.clear()
      E.role(0, 'found')
      t.print(`y = ${ra + rb}`)
      t.step('add', `y = ${ra + rb}. A call is an expression: once it has returned, it is just its value.`, { y: ra + rb })
    })
  },
}

/* ───────────── The call stack for max3 ───────────── */

export const stack: Algorithm = {
  id: 'pl-fn-stack',
  title: 'The call stack, frame by frame',
  blurb: 'max3(a, b, c) calls max2 twice. Each call pushes a frame; each return pops it and hands a value to the frame below.',
  legend: { new: 'the frame running now', dim: 'waiting for the call above it', found: 'returning a value' },
  inputs: [{ name: 'abc', label: 'a b c', type: 'array', default: '4 9 2', maxLen: 3 }],
  random: () => ({ abc: [rint(1, 20), rint(1, 20), rint(1, 20)].join(' ') }),
  code: {
    pseudo: `
function max2(a, b): return a > b ? a : b   // @m2,ret2
function max3(a, b, c):
    return max2(max2(a, b), c)              // @m3,ret3
print max3(a, b, c)                         // @start,done`,
    c: `
int max2(int a, int b) { return a > b ? a : b; }   // @m2,ret2
int max3(int a, int b, int c) {
    return max2(max2(a, b), c);                     // @m3,ret3
}
printf("%d\\n", max3(a, b, c));                      // @start,done`,
    python: `
def max2(a, b): return a if a > b else b    # @m2,ret2
def max3(a, b, c):
    return max2(max2(a, b), c)              # @m3,ret3
print(max3(a, b, c))                        # @start,done`,
    java: `
static int max2(int a, int b) { return a > b ? a : b; }  // @m2,ret2
static int max3(int a, int b, int c) {
    return max2(max2(a, b), c);                           // @m3,ret3
}
System.out.println(max3(a, b, c));                        // @start,done`,
  },
  run: (inp) => {
    const raw = Array.isArray(inp.abc) ? inp.abc : []
    const [a, b, c] = [raw[0] ?? 4, raw[1] ?? 9, raw[2] ?? 2]
    return trace((t) => {
      const S = t.stack('frames', 'call stack')
      const top = (role: Role) => {
        S.clear()
        for (let i = 0; i < S.length - 1; i++) S.role(i, 'dim')
        S.role(S.length - 1, role)
      }
      S.push('main')
      top('new')
      t.step('start', `main is running: its frame is the only one on the stack.`, { a, b, c })
      S.push(`max3  a=${a} b=${b} c=${c}`)
      top('new')
      t.step('m3', `main calls max3(${a}, ${b}, ${c}): a frame for max3 is pushed. main waits underneath.`, { a, b, c })
      const m2 = (x: number, y: number) => {
        S.push(`max2  a=${x} b=${y}`)
        top('new')
        t.step('m2', `max3 needs max2(${x}, ${y}) first: another frame on top. This max2 has its own a and b; max3's a and b are untouched below it.`, { a: x, b: y, depth: S.length })
        const r = x > y ? x : y
        S.set(S.length - 1, `max2  a=${x} b=${y} → ${r}`)
        top('found')
        t.step('ret2', `${x} > ${y} is ${x > y}, so max2 returns ${r}.`, { a: x, b: y, result: r })
        S.pop()
        top('new')
        t.step('m3', `The max2 frame is popped. max3 carries on from where it waited, now holding ${r}.`, { got: r, depth: S.length })
        return r
      }
      const first = m2(a, b)
      const best = m2(first, c)
      S.set(S.length - 1, `max3  a=${a} b=${b} c=${c} → ${best}`)
      top('found')
      t.step('ret3', `max3 returns ${best} to main.`, { result: best })
      S.pop()
      top('new')
      t.print(String(best))
      t.step('done', `Back in main with ${best}. At its deepest the stack held 3 frames: main, max3 and one max2. The two max2 calls never existed at the same time.`, { result: best })
    })
  },
}

/* ───────────── Picking an overload (Java) ───────────── */

type JT = 'int' | 'long' | 'double' | 'char'
const WIDEN: Record<JT, JT[]> = {
  char: ['char', 'int', 'long', 'double'],
  int: ['int', 'long', 'double'],
  long: ['long', 'double'],
  double: ['double'],
}
const OVERLOADS: { sig: string; params: JT[] }[] = [
  { sig: 'area(int side)', params: ['int'] },
  { sig: 'area(int w, int h)', params: ['int', 'int'] },
  { sig: 'area(double r)', params: ['double'] },
]
const typeOf = (s: string): JT | null => {
  const x = s.trim()
  if (/^'.'$/.test(x)) return 'char'
  if (/^-?\d+[lL]$/.test(x)) return 'long'
  if (/^-?\d+$/.test(x)) return 'int'
  if (/^-?(\d+\.\d*|\.\d+|\d+)([eE]-?\d+)?[dD]?$/.test(x) && /[.eEdD]/.test(x)) return 'double'
  return null
}

export const overload: Algorithm = {
  id: 'pl-fn-overload',
  title: 'Which overload is called?',
  blurb: 'Java keeps the versions with the right number of parameters, then those each argument can be passed to, then the most specific one.',
  legend: { compare: 'being checked', removed: 'ruled out', found: 'chosen', window: 'fits, but less specific' },
  inputs: [{ name: 'args', label: "arguments: 4 / 3, 5 / 1.0 / 7L / 'x' / 3, 5.0", type: 'string', default: '7L' }],
  random: () => ({ args: pick(['4', '3, 5', '1.0', '7L', "'x'", '3, 5.0']) }),
  code: {
    pseudo: `
candidates ← every area(…)                        // @start
keep those with the right number of parameters    // @count
keep those every argument can be passed to        // @types
pick the most specific (exact beats widening)     // @pick,error`,
    java: `
static int area(int side)        { … }   // @start
static int area(int w, int h)    { … }   // @count,types
static double area(double r)     { … }
area(args);                              // @pick,error`,
  },
  run: (inp) => {
    const text = typeof inp.args === 'string' ? inp.args : '7L'
    const parts = text.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3)
    const types = parts.map(typeOf)
    return trace((t) => {
      const g = t.grid('ov', OVERLOADS.map((o) => [o.sig, '']), { label: `area(${parts.join(', ')})`, colLabels: ['candidate', 'verdict'] })
      const paint = (r: number, role: Role) => {
        g.role(r, 0, role)
        g.role(r, 1, role)
      }
      const known = parts.length > 0 && types.every((x) => x != null)
      t.step('start', known ? `The call passes ${parts.length} argument${parts.length === 1 ? '' : 's'} of type ${types.join(', ')}. Three methods are named area.` : `"${text}" is not a literal this animation knows. Try 4, 3, 5, 1.0, 7L or 'x'.`, { args: parts.join(', '), types: types.map((x) => x ?? '?').join(', ') })
      if (!known) return
      const alive: number[] = []
      OVERLOADS.forEach((o, i) => {
        paint(i, 'compare')
        if (o.params.length !== parts.length) {
          g.set(i, 1, `needs ${o.params.length}`)
          paint(i, 'removed')
        } else {
          g.set(i, 1, 'count ok')
          alive.push(i)
        }
      })
      t.step('count', `Step 1: the call has ${parts.length} argument${parts.length === 1 ? '' : 's'}, so only versions with ${parts.length} parameter${parts.length === 1 ? '' : 's'} stay.`, { left: alive.length })
      const fits: number[] = []
      for (const i of alive) {
        const o = OVERLOADS[i]
        const ok = o.params.every((p, k) => WIDEN[types[k] as JT].includes(p))
        if (ok) {
          const exact = o.params.every((p, k) => p === types[k])
          g.set(i, 1, exact ? 'exact match' : `widens ${types.join(', ')} → ${o.params.join(', ')}`)
          paint(i, 'compare')
          fits.push(i)
        } else {
          const bad = o.params.findIndex((p, k) => !WIDEN[types[k] as JT].includes(p))
          g.set(i, 1, `${types[bad]} can't become ${o.params[bad]}`)
          paint(i, 'removed')
        }
      }
      t.step('types', `Step 2: each argument must be passable to its parameter, exactly or by widening (char → int → long → double). Narrowing, such as double to int, is never automatic.`, { fits: fits.length })
      if (fits.length === 0) {
        t.step('error', `Nothing fits, so this call does not compile: "no suitable method found for area(${types.join(',')})". Java will not narrow a double to an int for you.`, { chosen: 'none' })
        return
      }
      // Most specific: a version whose every parameter type widens to the other's.
      const rank: Record<JT, number> = { char: 0, int: 1, long: 2, double: 3 }
      const score = (i: number) => OVERLOADS[i].params.reduce((s, p) => s + rank[p], 0)
      fits.sort((x, y) => score(x) - score(y))
      const win = fits[0]
      paint(win, 'found')
      for (const i of fits.slice(1)) {
        paint(i, 'window')
        g.set(i, 1, 'fits, less specific')
      }
      const w = OVERLOADS[win]
      t.print(`calls ${w.sig}`)
      t.step('pick', fits.length > 1 ? `Step 3: two versions fit. ${w.sig} is more specific (an int can be passed to a double parameter, not the other way round), so it is chosen.${types[0] === 'char' ? " A char is a number in Java: 'x' is 120." : ''}` : `Step 3: only ${w.sig} is left, so it is called${types[0] === 'long' ? ': a long does not fit an int, but widens to double' : types[0] === 'char' ? ": a char is a number in Java ('x' is 120)" : ''}.`, { chosen: w.sig.replace(/ \w+(?=[,)])/g, '') })
    })
  },
}

export const algorithms: Algorithm[] = [callValue, stack, overload]
