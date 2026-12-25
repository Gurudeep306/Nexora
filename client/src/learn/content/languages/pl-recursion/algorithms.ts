import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Recursion: frames pile up to the base case and unwind with their answers.
 * Then a list that gets shorter with each call, work before and after the
 * call, the tree of two calls, and what happens when the stack is full. The
 * code is in in/<language>.ts.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const home = (lang: PlLang) => (lang === 'python' || lang === 'js' ? 'program' : 'main')

/* ───────────── Factorial: frames pile up, then unwind ───────────── */

export const fact: Algorithm = {
  id: 'pl-rec-fact',
  title: 'A function that calls itself',
  legend: { active: 'the answer moving up' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '3', min: 1, max: 5, hint: '1 to 5' }],
  random: () => ({ n: String(rint(2, 5)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const n = num(inp.n, 3, 1, 5)
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(home(lang))
      t.step('start', `Somebody wants fact(${n}).`)
      for (let k = n; k >= 1; k--) {
        S.push('fact', { n: k })
        if (k > 1) t.step('call', `fact(${k}) needs fact(${k - 1}) first. ${k === n ? 'It has to wait.' : 'It waits too, with its own n.'}`)
      }
      if (n === 1) t.ask({ q: 'Will fact(1) call itself again?', answer: 'no', wrong: ['yes', 'yes, for ever'] })
      let r = 1
      S.gives(1)
      t.step('base', 'n is 1: the answer is 1, without another call.')
      for (let k = 2; k <= n; k++) {
        if (k === 2) t.ask({ q: 'Who gets this answer?', answer: 'fact(2)', wrong: n > 2 ? [`fact(${n})`, home(lang)] : [home(lang), 'nobody'] })
        S.pop('rest')
        t.step('ret', `${r} lands in the call that waited, where n is ${k}.`)
        const was = r
        r *= k
        S.clear().gives(r)
        t.step('give', `Now it can finish: ${k} × ${was} = ${r}.`)
      }
      S.pop()
      t.print(String(r))
      t.step('done', n === 1 ? 'One call was enough.' : `${n} calls, one small multiplication in each but the last.`)
    })
  },
}

/* ───────────── A list: the first plus the rest ───────────── */

export const sum: Algorithm = {
  id: 'pl-rec-sum',
  title: 'The first, and the rest',
  legend: { active: 'the answer moving up' },
  inputs: [{ name: 'xs', label: 'the list', type: 'array', default: '4, 7, 1', hint: 'One to four numbers' }],
  random: () => ({ xs: rarr(rint(2, 4), 1, 9).join(', ') }),
  code: {},
  run: (inp) => {
    const raw = Array.isArray(inp.xs) ? inp.xs.filter((v) => typeof v === 'number' && Number.isFinite(v)).slice(0, 4).map((v) => num(v, 0, -99, 99)) : []
    const xs = raw.length ? raw : [4, 7, 1]
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      const show = (i: number) => (i < xs.length ? xs.slice(i).join(' ') : 'empty')
      S.push('total', { xs: show(0) })
      t.step('start', `Add up ${xs.length === 1 ? 'a list of one' : `${xs.length} numbers`}, without a loop.`)
      for (let i = 1; i <= xs.length; i++) {
        S.push('total', { xs: show(i) })
        if (i < xs.length) t.step('call', `Set ${xs[i - 1]} aside. A new call gets the rest.`)
      }
      let r = 0
      t.ask({ q: 'What is the sum of an empty list?', answer: '0', wrong: ['an error', '1'] })
      S.gives(0)
      t.step('base', 'Nothing is left to add. The sum of an empty list is 0.')
      for (let i = xs.length - 1; i >= 0; i--) {
        S.pop('rest')
        t.step('ret', `The rest adds up to ${r}.`)
        const was = r
        r += xs[i]
        S.clear().gives(r)
        t.step('give', `Add the first one: ${xs[i]} + ${was} = ${r}.`)
      }
      t.print(String(r))
      t.step('done', 'Each call added one number and trusted the next call with the rest.')
    })
  },
}

/* ───────────── Before and after the call ───────────── */

export const order: Algorithm = {
  id: 'pl-rec-order',
  title: 'On the way down, on the way up',
  legend: { active: 'printing now' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '3', min: 0, max: 4, hint: '0 to 4' }],
  random: () => ({ n: String(rint(2, 4)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const n = num(inp.n, 3, 0, 4)
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(home(lang))
      t.step('start', 'steps prints before it calls itself, and after.')
      for (let k = n; k >= 1; k--) {
        S.clear().push('steps', { n: k }).role('n', 'active')
        t.print(`down ${k}`)
        t.step('before', k === n ? `down ${k} is printed at once. The last line has to wait.` : `down ${k}, then another call. ${n - k + 1} wait to say up.`)
      }
      if (!n) t.ask({ q: 'What will steps(0) print?', answer: 'nothing', wrong: ['down 0', 'up 0'] })
      S.clear().push('steps', { n: 0 })
      t.step('base', n ? 'n is 0: turn around. This call prints nothing.' : 'n is 0 already. Nothing is printed at all.')
      for (let k = 1; k <= n; k++) {
        if (k === 1) t.ask({ q: 'The calls end now. What prints first?', answer: 'up 1', wrong: n > 1 ? [`up ${n}`, 'up 0'] : ['up 0', 'down 1'] })
        S.clear().pop().role('n', 'active')
        t.print(`up ${k}`)
        t.step('after', k === 1 ? 'The newest waiting call goes on first: up 1.' : `Its caller goes on where it stopped: up ${k}.`)
      }
      S.clear().pop()
      t.step('done', n > 1 ? 'Down in order, up in reverse. The stack did the reversing.' : 'All calls are over.')
    })
  },
}

/* ───────────── Two calls: a tree ───────────── */

export const fib: Algorithm = {
  id: 'pl-rec-fib',
  title: 'Two calls make a tree',
  legend: { active: 'running now', done: 'answered', compare: 'worked out before', dim: 'still to come' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '4', min: 1, max: 4, hint: '1 to 4' }],
  random: () => ({ n: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 4, 1, 4)
    return trace((t) => {
      const T = t.tree('calls', { label: '', dense: true })
      const ns = new Map<string, number>()
      const build = (k: number): string => {
        const id = T.node(k)
        ns.set(id, k)
        if (k >= 2) {
          T.addChild(id, build(k - 1))
          T.addChild(id, build(k - 2))
        }
        return id
      }
      const root = build(n)
      T.setRoot(root)
      for (const id of ns.keys()) T.role(id, 'dim')
      const known = new Map<number, string>()
      let twins: string[] = []
      let calls = 0
      let repeats = 0
      t.step('start', ns.size === 1 ? 'Here one call is enough.' : `All the calls to come. The ${n} at the top is fib(${n}).`)
      const settle = () => {
        for (const id of twins) T.role(id, 'done')
        twins = []
      }
      const run = (id: string): number => {
        settle()
        const k = ns.get(id) ?? 0
        calls++
        T.role(id, 'active')
        const parent = T.parent(id)
        if (parent) {
          T.edgeRole(parent, id, 'active')
          T.role(parent, null)
        }
        const finish = (v: number) => {
          const before = known.get(k)
          if (before) repeats++
          known.set(k, id)
          T.note(id, `= ${v}`)
          T.role(id, before ? 'compare' : 'done')
          if (before) {
            T.role(before, 'compare')
            twins = [id, before]
          }
          if (parent) T.edgeRole(parent, id, 'done')
          return !!before
        }
        if (k < 2) {
          const again = finish(k)
          t.step('base', `fib(${k}) is ${k}, no question asked.${again ? ' It has been here before.' : ''}`)
          return k
        }
        t.step('call', `fib(${k}) starts with fib(${k - 1}). The other one waits.`)
        const [a, b] = T.children(id)
        const x = run(a)
        const y = run(b)
        settle()
        const again = finish(x + y)
        t.step('ret', `fib(${k}) = ${x} + ${y} = ${x + y}.${again ? ' All of this was worked out before.' : ''}`)
        return x + y
      }
      const r = run(root)
      settle()
      t.ask({ q: `How many calls did fib(${n}) take?`, answer: String(calls), wrong: [String(n), String(2 ** n), String(calls + 1)] })
      t.print(String(r))
      t.step('done', repeats ? `${calls} calls, and ${repeats} of them repeat old work. fib(30) needs over 2.6 million.` : `${calls} call${calls === 1 ? '' : 's'}, nothing done twice yet. Try a larger n.`)
    })
  },
}

/* ───────────── The stack is not endless ───────────── */

const ROOM = 3
const FULL: Partial<Record<PlLang, string>> = {
  c: 'the program is killed',
  cpp: 'the program is killed',
  java: 'Java throws a StackOverflowError',
  python: 'Python raises a RecursionError',
  js: 'JavaScript throws a RangeError',
  go: 'the program is stopped',
  rust: 'the program is stopped',
}

export const depth: Algorithm = {
  id: 'pl-rec-depth',
  title: 'When the stack is full',
  legend: { active: 'changed now', removed: 'no room left' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '6', min: 1, max: 6, hint: 'Our stack holds 3 calls' }],
  random: () => ({ n: String(rint(2, 6)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const n = num(inp.n, 6, 1, 6)
    return trace((t) => {
      const S = t.calls('calls', `Call stack: room for ${ROOM}`)
      const name = ['java', 'js', 'go'].includes(lang) ? 'upTo' : 'up_to'
      let level = 0
      for (let k = n; k >= 0 && level < ROOM; k--, level++) {
        S.push(name, { n: k })
        if (k > 0) t.step('call', level ? 'One more frame. Nobody has finished yet.' : `Add the numbers up to ${n}, one call per number.`)
        if (level === ROOM - 1 && k > 0) {
          S.refuse(`${name}(${k - 1})`, 'no room')
          t.step('full', `No room for ${name}(${k - 1}). The stack overflows, and ${FULL[lang] ?? 'the program stops'}.`)
        } else if (k === 0) {
          S.gives(0)
          t.step('base', `The base case is reached in time: ${level + 1} frames fit.`)
        }
      }
      t.ask({ q: 'Now a loop. How many frames for it?', answer: '1', wrong: [String(n), String(n + 1), String(n + 2)] })
      while (S.depth) S.pop()
      S.clear().push('loop', { total: 0 })
      t.step('loop', 'Now with a loop. One frame, and it stays one.')
      let total = 0
      for (let k = 1; k <= n; k++) {
        total += k
        S.clear().set('total', total).role('total', 'active')
        t.step('add', `Add ${k}: ${total}. The same box again.`)
      }
      S.clear()
      t.print(String(total))
      t.step('done', 'A loop would do a million just as well. Its frame never grows.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, fact, sum, order, fib, depth]
