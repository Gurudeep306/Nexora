import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Defining and calling functions: a call becomes its result, arguments go to
 * parameters by position, the call stack, two functions with one name, and a
 * default filled in. Their code is in in/<language>.ts. The last two take
 * different steps in different languages, because the languages differ.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
/** What the bottom frame is called: Python and JavaScript run the file itself. */
const home = (lang: PlLang) => (lang === 'python' || lang === 'js' ? 'program' : 'main')

/* ───────────── A call becomes its result ───────────── */

export const call: Algorithm = {
  id: 'pl-fn-call',
  title: 'A call becomes its result',
  legend: { active: 'new or handed back' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '3', min: -20, max: 20 },
    { name: 'b', label: 'b', type: 'number', default: '4', min: -20, max: 20 },
  ],
  random: () => ({ a: String(rint(-9, 9)), b: String(rint(-9, 9)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const a = num(inp.a, 3, -20, 20)
    const b = num(inp.b, 4, -20, 20)
    const base = home(lang)
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(base, { a, b })
      t.step('start', 'To add, it first needs a value from each call.')
      const one = (from: 'a' | 'b', arg: number) => {
        S.clear().push('square', { x: arg }).copy(from, 'x').role('x', 'active')
        t.step('call', `square gets its own frame: x = ${arg}. The caller waits.`)
        S.clear().gives(arg * arg)
        t.step('run', `${arg} × ${arg} = ${arg * arg}. That is handed back.`)
        S.pop(`square(${from})`)
        t.step('ret', `The frame is gone. ${arg * arg} stands where the call was.`)
        return arg * arg
      }
      const sum = one('a', a) + one('b', b)
      S.clear().forget('square(a)').forget('square(b)').set('y', sum).role('y', 'active')
      // The square of the sum, the sum, one square alone: real mix-ups. Numbers next to the answer only when those are all the same as it.
      const mixed = [(a + b) ** 2, a + b, a * a].filter((v) => v !== sum)
      t.ask({ q: 'Both calls are done. What is y?', answer: String(sum), wrong: (mixed.length ? mixed : [sum + 1, sum + 2]).map(String) })
      t.step('add', `Two plain numbers are left to add. y is ${sum}.`)
      S.clear()
      t.print(String(sum))
      t.step('done', 'A finished call is just its value.')
    })
  },
}

/* ───────────── Arguments go to parameters ───────────── */

export const args: Algorithm = {
  id: 'pl-fn-args',
  title: 'Two in, two out',
  legend: { active: 'filled in now' },
  inputs: [
    { name: 'a', label: 'first argument', type: 'number', default: '17', min: 0, max: 99 },
    { name: 'b', label: 'second argument', type: 'number', default: '5', min: 1, max: 99 },
  ],
  random: () => ({ a: String(rint(0, 40)), b: String(rint(1, 9)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const a = num(inp.a, 17, 0, 99)
    const b = num(inp.b, 5, 1, 99)
    const field = lang === 'java' || lang === 'c'
    const [qn, rn] = field ? ['p.q', 'p.r'] : ['q', 'r']
    return trace((t) => {
      const I = t.grid('in', [[a, 'total = ?'], [b, 'size = ?']], { label: 'Going in', colLabels: ['argument', 'parameter'] })
      t.step('start', `The call passes two values: ${a}, then ${b}.`)
      I.arrow([0, 0], [0, 1], undefined, 'active').set(0, 1, `total = ${a}`)
      I.role(0, 1, 'active')
      t.step('bind', `First to first: total becomes ${a}.`)
      I.clear()
      I.arrow([1, 0], [1, 1], undefined, 'active').set(1, 1, `size = ${b}`)
      I.role(1, 1, 'active')
      t.step('bind', `Second to second: size becomes ${b}.`)
      I.clear()
      t.drop(I)
      const O = t.grid('out', [['?', `${qn} = ?`], ['?', `${rn} = ?`]], { label: 'Coming back', colLabels: ['result', 'caller'] })
      const q = Math.trunc(a / b)
      const r = a % b
      O.set(0, 0, q)
      O.role(0, 0, 'active')
      t.step('work1', `How many whole times does ${b} go into ${a}? ${q}.`)
      O.clear()
      O.set(1, 0, r)
      O.role(1, 0, 'active')
      t.ask({ q: `${b} fits ${q} times. What is left over?`, answer: String(r), wrong: [String(q), String(b)] })
      t.step('work2', `What is left over? ${r}.`)
      O.clear()
      t.step('pack', lang === 'go' ? 'Go hands both values back, side by side.' : field ? 'One value goes back: a record holding both numbers.' : 'Both numbers go back together, in this order.')
      O.arrow([0, 0], [0, 1], undefined, 'active').set(0, 1, `${qn} = ${q}`)
      O.role(0, 1, 'active')
      t.step('unpack', `The first result is ${qn}.`)
      O.clear()
      O.arrow([1, 0], [1, 1], undefined, 'active').set(1, 1, `${rn} = ${r}`)
      O.role(1, 1, 'active')
      t.step('unpack', `The second result is ${rn}.`)
      O.clear()
      t.print(`${q} ${r}`)
      t.step('done', `Check: ${b} × ${q} + ${r} = ${a}.`)
    })
  },
}

/* ───────────── The call stack ───────────── */

export const stack: Algorithm = {
  id: 'pl-fn-stack',
  title: 'Frame by frame',
  legend: { active: 'handed back' },
  inputs: [{ name: 'abc', label: 'three numbers', type: 'array', default: '4 9 2', maxLen: 3 }],
  random: () => ({ abc: [rint(1, 20), rint(1, 20), rint(1, 20)].join(' ') }),
  code: {},
  run: (inp, lang = 'python') => {
    const raw = Array.isArray(inp.abc) ? inp.abc : []
    const [a, b, c] = [raw[0] ?? 4, raw[1] ?? 9, raw[2] ?? 2]
    const base = home(lang)
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(base, { a, b, c })
      t.step('start', 'One frame: the program itself is running.')
      S.push('max3', { a, b, c })
      t.step('m3', `max3 goes on top. ${base === 'program' ? 'The program' : base} waits below.`)
      const m2 = (x: number, y: number) => {
        S.clear().push('max2', { a: x, b: y })
        t.step('m2', `max2 goes on top. Its a and b are ${x} and ${y}.`)
        const r = x > y ? x : y
        S.gives(r)
        t.step('ret2', `The larger one is ${r}. max2 hands it back.`)
        return r
      }
      const first = m2(a, b)
      S.pop('first')
      t.ask({ q: 'max2 is done. Who goes on now?', answer: 'max3', wrong: [base, 'max2'] })
      t.step('got1', `max2 is gone. max3 wakes up with first = ${first}.`)
      const best = m2(first, c)
      S.passOn()
      t.step('got2', `max2 is gone again. max3 hands the same ${best} on.`)
      S.pop()
      t.print(String(best))
      t.step('done', `max3 is gone too, and its ${best} is printed. Last in, first out.`)
    })
  },
}

/* ───────────── Two functions, one name ───────────── */

type Ty = 'int' | 'long' | 'double' | 'char'
const VERSIONS: { sig: string; params: Ty[] }[] = [
  { sig: 'area(int side)', params: ['int'] },
  { sig: 'area(int w, int h)', params: ['int', 'int'] },
  { sig: 'area(double r)', params: ['double'] },
]
const typeOf = (x: string): Ty | null =>
  /^'.'$/.test(x) ? 'char' : /^-?\d+[lL]$/.test(x) ? 'long' : /^-?\d+$/.test(x) ? 'int' : /^-?(\d+\.\d*|\.\d+)$/.test(x) ? 'double' : null
/** How well a type fits a parameter: 0 exact, 1 promoted, 2 converted; null: refused. Java never narrows; C++ converts any number. */
const fit = (lang: PlLang, from: Ty, to: Ty): number | null => {
  if (from === to) return 0
  if (lang === 'cpp') return from === 'char' && to === 'int' ? 1 : 2
  const order: Ty[] = ['char', 'int', 'long', 'double']
  const up = order.indexOf(to) - order.indexOf(from)
  return up > 0 ? up : null
}

export const overload: Algorithm = {
  id: 'pl-fn-overload',
  title: 'Two functions, one name',
  legend: { active: 'chosen or new', compare: 'being checked', dim: 'out', removed: 'refused' },
  inputs: [{ name: 'args', label: 'arguments', type: 'string', default: '4', hint: 'One or two numbers, such as 4 or 3, 5' }],
  random: () => ({ args: pick(['4', '3, 5', '6', '2, 8']) }),
  code: {},
  run: (inp, lang = 'python') => {
    const text = typeof inp.args === 'string' && inp.args.trim() ? inp.args : '4'
    const parts = text.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3)
    const said = `area(${parts.join(', ')})`
    return lang === 'java' || lang === 'cpp' ? choose(lang, parts, said) : lang === 'python' || lang === 'js' ? replace(lang, parts, said) : refuse(lang)
  },
}

/** A number the way std::cout writes it: six digits, and from a million on (or below 0.0001) with an exponent. */
const coutNum = (v: number) => {
  const [digits, exp] = v.toExponential(5).split('e')
  const e = Number(exp)
  return v && (e < -4 || e >= 6) ? `${Number(digits)}e${e < 0 ? '-' : '+'}${String(Math.abs(e)).padStart(2, '0')}` : String(Number(v.toPrecision(6)))
}
/** And the way Java writes a double: with an exponent from ten million on, or below 0.001. */
const javaNum = (v: number) => {
  if (v && (Math.abs(v) >= 1e7 || Math.abs(v) < 1e-3)) {
    const [digits, exp] = v.toExponential().split('e')
    return `${digits.includes('.') ? digits : `${digits}.0`}E${Number(exp)}`
  }
  return Number.isInteger(v) ? v.toFixed(1) : String(v)
}

/** What the chosen version gives, printed the way the language prints it. */
const area = (lang: PlLang, version: number, parts: string[]) => {
  const n = parts.map((p) => (p.startsWith("'") ? p.charCodeAt(1) : parseFloat(p)))
  if (version === 2) {
    const v = 3.14 * n[0] * n[0]
    return lang === 'cpp' ? coutNum(v) : javaNum(v)
  }
  return String(Math.imul(n[0], n[version === 1 ? 1 : 0]))
}

/** C++ and Java: the arguments choose. */
function choose(lang: PlLang, parts: string[], said: string) {
  return trace((t) => {
    const g = t.grid('ov', VERSIONS.map((o) => [o.params.join(', '), '']), { label: said, colLabels: ['area takes', 'does it fit?'] })
    const types = parts.map(typeOf)
    if (!parts.length || types.some((x) => x === null)) {
      t.step('start', "Type whole numbers (4), decimals (4.0), 7L or 'x'.")
      return
    }
    t.step('start', `Three functions called area. The arguments: ${types.join(', ')}.`)
    const alive: number[] = []
    VERSIONS.forEach((o, i) => {
      const ok = o.params.length === parts.length
      g.set(i, 1, ok ? 'count fits' : `needs ${o.params.length}`)
      if (ok) alive.push(i)
      else g.role(i, 0, 'dim').role(i, 1, 'dim')
    })
    t.step('count', `First the number of arguments: ${parts.length}. ${alive.length === 0 ? 'No version takes that many.' : `${alive.length} of 3 stay.`}`)
    const cost = (i: number) => VERSIONS[i].params.map((p, k) => fit(lang, types[k]!, p))
    const fits: number[] = []
    for (const i of alive) {
      const c = cost(i)
      if (c.some((x) => x === null)) {
        g.set(i, 1, 'wrong type')
        g.role(i, 0, 'dim').role(i, 1, 'dim')
      } else {
        g.set(i, 1, c.every((x) => x === 0) ? 'exact' : 'converts')
        fits.push(i)
      }
    }
    if (alive.length) t.step('types', `Then the types. ${lang === 'java' ? 'Java widens a number, never narrows it.' : 'C++ prefers an exact match to a conversion.'}`)
    const total = (i: number) => cost(i).reduce<number>((s, x) => s + x!, 0)
    const best = Math.min(...fits.map(total))
    const wins = fits.filter((i) => total(i) === best)
    t.ask({ q: `${said}: which one runs?`, answer: wins.length === 1 ? VERSIONS[wins[0]].params.join(', ') : 'none', wrong: [...VERSIONS.map((o) => o.params.join(', ')), 'none'] })
    if (wins.length !== 1) {
      t.print(lang === 'java' ? 'error: no suitable method found' : wins.length ? 'error: call of overloaded area is ambiguous' : 'error: no matching function for call to area')
      t.step('error', wins.length ? 'Two versions fit equally well. The compiler will not guess, so it refuses.' : 'No version fits, so the program is refused.')
      return
    }
    for (const i of fits) if (i !== wins[0]) g.role(i, 0, 'dim').role(i, 1, 'dim')
    g.role(wins[0], 0, 'active')
    t.print(area(lang, wins[0], parts))
    t.step('pick', `${VERSIONS[wins[0]].sig} is the closest match, so it runs.`)
  })
}

/** Python and JavaScript: the name moves to the newer function. */
function replace(lang: PlLang, parts: string[], said: string) {
  const js = lang === 'js'
  return trace((t) => {
    const F = t.array('fns', ['area(side)'], { label: 'Functions', capacity: 2 })
    F.ptr('area', 0)
    F.role(0, 'active')
    t.step('one', 'The first definition: the name area points at it.')
    F.push('area(w, h)')
    F.clear()
    F.ptr('area', 1)
    F.role(0, 'dim').role(1, 'active')
    t.step('two', js ? 'The second takes the name. JavaScript does this before any line runs.' : 'The second takes the name. Nothing points at the first any more.')
    const n = parts.length
    t.ask({ q: `Which one does ${said} call?`, answer: 'the second', wrong: ['the first', 'both'] })
    F.role(1, 'compare')
    t.step('call', `${said} follows the name to area(w, h), which wants 2 values. It gets ${n}.`)
    const v = parts.map(Number)
    if (n === 2 || (js && n > 2)) {
      F.role(1, 'active')
      t.print(!js && /[.]/.test(parts.join('')) && Number.isInteger(v[0] * v[1]) ? (v[0] * v[1]).toFixed(1) : String(v[0] * v[1]))
      t.step('stop', n === 2 ? 'Two values for two parameters: it works.' : 'JavaScript ignores the extra value.')
    } else {
      F.role(1, 'removed')
      t.print(js ? 'NaN' : n < 2 ? `TypeError: area() missing ${n ? "1 required positional argument: 'h'" : "2 required positional arguments: 'w' and 'h'"}` : `TypeError: area() takes 2 positional arguments but ${n} were given`)
      t.step('stop', js ? 'h is undefined, so the answer is NaN. No error, just a wrong result.' : 'The numbers do not match, so Python stops with an error.')
    }
  })
}

/** C, Go and Rust: one name, one function. */
function refuse(lang: PlLang) {
  const message = lang === 'c' ? 'error: conflicting types for ‘area’' : lang === 'go' ? 'area redeclared in this block' : 'error[E0428]: the name `area` is defined multiple times'
  return trace((t) => {
    const F = t.array('fns', ['area(side)'], { label: 'Functions the compiler knows', capacity: 2 })
    F.ptr('area', 0)
    F.role(0, 'active')
    t.step('one', 'The compiler reads the first area and notes the name.')
    F.push('area(w, h)')
    F.clear()
    F.role(1, 'compare').role(0, 'compare')
    t.step('two', 'A second area. The name is taken already.')
    t.ask({ q: 'What will the compiler do?', answer: 'refuse', wrong: ['take the second', 'keep both'] })
    F.clear()
    F.role(1, 'removed')
    t.print(message)
    t.step('stop', 'One name, one function: the program is refused. Give each its own name.')
  })
}

/* ───────────── A default filled in ───────────── */

export const defaults: Algorithm = {
  id: 'pl-fn-default',
  title: 'The value that was left out',
  legend: { active: 'filled in now' },
  inputs: [
    { name: 'a', label: 'price', type: 'number', default: '100', min: 0, max: 9999 },
    { name: 'b', label: 'percent', type: 'number', default: '5', min: 0, max: 100 },
  ],
  random: () => ({ a: String(rint(1, 20) * 50), b: String(pick([0, 5, 12, 28])) }),
  code: {},
  run: (inp, lang = 'python') => {
    const a = num(inp.a, 100, 0, 9999)
    const b = num(inp.b, 5, 0, 100)
    // C and Go name the full version apart; Java overloads one name.
    const full = lang === 'c' ? 'total_with' : lang === 'go' ? 'totalWith' : 'total'
    const helper = lang === 'c' || lang === 'go' || lang === 'java'
    const gap = lang === 'rust' ? 'None' : 'left out'
    const given = lang === 'rust' ? `Some(${b})` : String(b)
    return trace((t) => {
      const G = t.grid('in', [[a, 'price: ?'], [gap, 'percent: ?']], { label: 'The call', colLabels: ['argument', 'parameter'] })
      const sum = (p: number) => a + Math.trunc((a * p) / 100)
      const work = (p: number, done: string, end: string) => {
        G.clear()
        t.step('work', `Now both are known: ${a} plus ${p}% of it is ${sum(p)}.`)
        G.clear()
        t.print(String(sum(p)))
        t.step(done, end)
      }
      const take = (r: number, name: string, v: number) => {
        G.clear()
        G.arrow([r, 0], [r, 1], undefined, 'active').set(r, 1, `${name}: ${v}`)
        G.role(r, 1, 'active')
      }
      const ask = { q: 'No percent came. What will it be?', answer: '18', wrong: ['0', String(a)] }
      G.role(1, 0, 'active')
      t.step('call1', lang === 'rust' ? 'Rust wants both, so None says "nothing chosen".' : `Only the price is given: ${a}.`)
      if (helper) {
        G.clear()
        G.set(1, 0, 18)
        G.role(1, 0, 'active')
        t.ask(ask)
        t.step('fill', `The short version runs. It calls ${lang === 'java' ? 'the full one' : full} and passes 18 itself.`)
        G.clear()
        G.set(0, 1, `price: ${a}`)
        G.set(1, 1, 'percent: 18')
        G.arrow([0, 0], [0, 1]).arrow([1, 0], [1, 1])
        t.step('bind', 'The full version gets two values, as it always does.')
      } else {
        take(0, 'price', a)
        t.step('bind', `price becomes ${a}, as usual.`)
        t.ask(ask)
        take(1, 'percent', 18)
        t.step('fill', lang === 'rust' ? 'unwrap_or finds None, so percent becomes 18.' : 'No second value came, so the default steps in: percent becomes 18.')
      }
      work(18, 'done1', `The first call gives ${sum(18)}.`)
      G.set(1, 0, given)
      G.set(0, 1, 'price: ?')
      G.set(1, 1, 'percent: ?')
      G.role(1, 0, 'active')
      t.step('call2', `This time a percent is given: ${b}.`)
      take(1, 'percent', b)
      G.set(0, 1, `price: ${a}`)
      t.step('bind', b === 0 ? '0 is a real value, not a missing one. The default stays out.' : `percent becomes ${b}. The default is not used.`)
      work(b, 'done2', `The second call gives ${sum(b)}.`)
    })
  },
}

export const algorithms: Algorithm[] = [...stories, call, args, stack, overload, defaults]
