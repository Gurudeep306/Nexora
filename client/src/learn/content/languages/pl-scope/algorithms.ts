import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Scope and lifetime. A scope is a room: names appear when it is entered and
 * vanish when it is left. The rooms differ by language (Python has none for a
 * loop, Java keeps its shared names in a class), so the steps do too. The code
 * is in in/<language>.ts.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
/** The outermost room a program's own names live in. */
const whole = (lang: PlLang) => (lang === 'java' ? 'class' : lang === 'python' ? 'program' : 'file')
/** Rust writes the names of shared values in capitals, and warns otherwise. */
const shared = (lang: PlLang, name: string) => (lang === 'rust' ? name.toUpperCase() : name)

/* ───────────── Rooms open and close ───────────── */

export const blocks: Algorithm = {
  id: 'pl-scope-blocks',
  title: 'Rooms open and close',
  legend: { active: 'new or changed' },
  inputs: [{ name: 'n', label: 'loop up to', type: 'number', default: '2', min: 1, max: 4 }],
  random: () => ({ n: String(rint(1, 4)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const n = num(inp.n, 2, 1, 4)
    const flat = lang === 'python'
    return trace((t) => {
      const R = t.rooms('rooms', 'Names you can use now')
      let total = 0
      R.push(flat ? 'program' : lang === 'js' ? 'file' : 'main', { total }).role('total', 'active')
      t.step('start', flat ? 'One room, with total in it.' : 'The outer room holds total.')
      for (let i = 1; i <= n; i++) {
        R.clear()
        if (flat || i > 1) R.set('i', i)
        else R.push('loop', { i })
        R.role('i', 'active')
        t.step('loop', flat ? (i === 1 ? 'A Python loop opens no room. i joins total.' : `i is now ${i}.`) : i === 1 ? 'The loop is a room inside. Its counter i lives here.' : `Next round: i is ${i}.`)
        R.clear()
        const square = i * i
        if (flat) R.set('square', square)
        else R.push('body', { square })
        R.role('square', 'active')
        t.step('square', flat ? (i === 1 ? 'square joins them too.' : `The same square now holds ${square}.`) : i === 1 ? 'Each round opens the body, with a new square.' : `The body opens again. This is a new square: ${square}.`)
        total += square
        R.clear().set('total', total, flat ? 0 : 2).role('total', 'active', flat ? 0 : 2)
        t.step('add', flat ? `total becomes ${total}.` : `From inside you can reach outwards: total becomes ${total}.`)
        if (!flat) {
          R.clear().pop()
          t.step('close', 'The body closes. square is gone.')
        }
      }
      R.clear()
      if (!flat) R.pop()
      t.ask({ q: 'The loop is over. What is left?', answer: flat ? 'all three' : 'only total', wrong: flat ? ['only total', 'total and i'] : ['total and i', 'all three'] })
      t.print(String(total))
      R.role('total', 'active')
      t.step('done', flat ? 'The loop is over, but i and square are still here.' : 'The loop closes and takes i with it. Only total is left.')
    })
  },
}

/* ───────────── One shared value ───────────── */

export const globals: Algorithm = {
  id: 'pl-scope-global',
  title: 'One till, many sales',
  legend: { active: 'new or changed' },
  inputs: [
    { name: 'a', label: 'first sale', type: 'number', default: '30', min: 1, max: 500 },
    { name: 'b', label: 'second sale', type: 'number', default: '50', min: 1, max: 500 },
  ],
  random: () => ({ a: String(rint(1, 20) * 10), b: String(rint(1, 20) * 10) }),
  code: {},
  run: (inp, lang = 'python') => {
    const a = num(inp.a, 30, 1, 500)
    const b = num(inp.b, 50, 1, 500)
    const till = shared(lang, 'till')
    return trace((t) => {
      const R = t.rooms('rooms', 'Names you can use now')
      R.push(whole(lang), { [till]: 0 }).role(till, 'active')
      t.step('start', `${till} is made outside every function, so all of them share it.`)
      let sum = 0
      const sell = (price: number, first: boolean) => {
        R.clear().push('sell', { price }).role('price', 'active')
        t.step('call', first ? `sell opens its own room, with price ${price}.` : `A new call, a new room: price is ${price}.`)
        if (!first) t.ask({ q: `${till} is ${sum}. What will it be now?`, answer: String(sum + price), wrong: [String(price), String(sum), String(sum + price + 1)] })
        sum += price
        R.clear().set(till, sum, 1).role(till, 'active', 1)
        t.step('add', `sell changes the shared ${till}: ${sum}.`)
        R.clear().pop()
        t.step(first ? 'sale1' : 'sale2', `sell is over. price is gone, ${till} keeps ${sum}.`)
      }
      sell(a, true)
      sell(b, false)
      t.print(String(sum))
      R.role(till, 'active')
      t.step('done', `Every function saw the same ${till}. Any of them could have changed it.`)
    })
  },
}

/* ───────────── Two names spelled the same ───────────── */

export const shadow: Algorithm = {
  id: 'pl-scope-shadow',
  title: 'Two variables called x',
  legend: { active: 'the x that is meant' },
  inputs: [
    { name: 'outer', label: 'outer x', type: 'number', default: '10', min: -99, max: 99 },
    { name: 'inner', label: 'inner x', type: 'number', default: '20', min: -99, max: 99 },
  ],
  random: () => ({ outer: String(rint(1, 50)), inner: String(rint(51, 99)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const o = num(inp.outer, 10, -99, 99)
    const i = num(inp.inner, 20, -99, 99)
    const call = lang === 'python' || lang === 'java'
    return trace((t) => {
      const R = t.rooms('rooms', 'Names you can use now')
      R.push(call ? whole(lang) : lang === 'js' ? 'file' : 'main', { x: o }).role('x', 'active')
      t.step('outer', `The outer room has an x: ${o}.`)
      R.clear().push(call ? 'show' : 'block', { x: i }).role('x', 'active')
      t.step('inner', `The inner room makes its own x: ${i}. That is a second box.`)
      R.note('hidden', 1)
      t.print(String(i))
      t.step('use', 'In here, x means the nearest one. The outer x is hidden, not changed.')
      R.clear().note(undefined, 1).pop()
      t.step('leave', 'The inner room closes and its x is gone.')
      t.ask({ q: 'What is x out here?', answer: String(o), wrong: [String(i), 'nothing', String(o + 1)] })
      R.role('x', 'active')
      t.print(String(o))
      t.step('after', `Out here x is what it always was: ${o}.`)
    })
  },
}

/* ───────────── Fresh or kept ───────────── */

export const life: Algorithm = {
  id: 'pl-scope-life',
  title: 'One is fresh, one is kept',
  legend: { active: 'changed now' },
  inputs: [{ name: 'calls', label: 'calls', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ calls: String(rint(2, 4)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const calls = num(inp.calls, 3, 1, 4)
    const kept = shared(lang, 'kept')
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(lang === 'python' || lang === 'js' ? 'program' : 'main', {})
      S.object('kept', 'Lives for the whole run', { [kept]: 0 })
      t.step('start', `${kept} is made once, away from the stack.`)
      for (let c = 1; c <= calls; c++) {
        S.clear().push('tick', { fresh: 0 }).role('fresh', 'active')
        t.step('call', c === 1 ? 'The call brings a frame, and in it a new fresh at 0.' : `Call ${c}: again a new fresh, again at 0.`)
        if (c === 2 || calls === 1) t.ask({ q: `Both go up by 1. fresh and ${kept}?`, answer: `1 and ${c}`, wrong: c === 1 ? ['0 and 1', '1 and 0'] : ['2 and 2', '1 and 1'] })
        S.clear().set('fresh', 1).put('kept', kept, c, 'active')
        t.step('inc', `Both go up by 1. fresh is 1, ${kept} is ${c}.`)
        S.clear().pop()
        t.print(`1 ${c}`)
        t.step('ret', `The frame goes, and fresh with it. ${kept} stays at ${c}.`)
      }
      t.step('done', calls === 1 ? 'Try more calls to see the difference.' : `fresh never got past 1. ${kept} counted every call.`)
    })
  },
}

/* ───────────── Which x is meant? ───────────── */

/** What a name nobody has leads to. */
const NOBODY: Partial<Record<PlLang, string>> = {
  c: 'error: ‘?’ undeclared',
  cpp: 'error: ‘?’ was not declared in this scope',
  java: 'error: cannot find symbol',
  python: "NameError: name '?' is not defined",
  js: 'ReferenceError: ? is not defined',
  go: 'undefined: ?',
  rust: 'error[E0425]: cannot find value `?` in this scope',
}

export const lookup: Algorithm = {
  id: 'pl-scope-lookup',
  title: 'From the inside out',
  legend: { compare: 'looking here', active: 'found' },
  inputs: [{ name: 'name', label: 'name to find', type: 'string', default: 'total', hint: 'x, y, w, total, or a name nobody has' }],
  random: () => ({ name: pick(['x', 'y', 'w', 'total', 'z']) }),
  code: {},
  run: (inp, lang = 'python') => {
    const name = (typeof inp.name === 'string' ? inp.name.trim().slice(0, 12) : '') || 'x'
    const py = lang === 'python'
    // Rust writes shared values in capitals, so there all three rooms are inside main.
    const outmost = lang === 'rust' ? 'main' : whole(lang)
    const inThe = (room: string) => (['main', 'outer', 'inner'].includes(room) ? `in ${room}` : room === 'built in' ? 'among the built-in names' : `in the ${room}`)
    const rooms: [string, Record<string, number | string>][] = [
      ...(py ? [['built in', { len: 'f()', print: 'f()' }] as [string, Record<string, string>]] : []),
      [outmost, { x: 1, total: 7 }],
      [py ? 'outer' : lang === 'rust' ? 'block' : 'function', { x: 2, w: 5 }],
      [py ? 'inner' : lang === 'rust' ? 'inner block' : 'block', { y: 3 }],
    ]
    return trace((t) => {
      const R = t.rooms('rooms', `Where is ${name}?`)
      for (const [room, vars] of rooms) R.push(room, vars)
      t.step('start', `The innermost room uses ${name}. The search starts right there.`)
      const has = (vars: Record<string, number | string>) => Object.keys(vars).find((k) => k === name)
      const at = [...rooms].reverse().find(([, vars]) => has(vars))?.[0] ?? 'no room'
      t.ask({ q: `Which room will give us ${name}?`, answer: at, wrong: [...rooms.slice(-3).map(([room]) => room), 'no room'].filter((x) => x !== at).slice(0, 2) })
      for (let up = 0; up < rooms.length; up++) {
        const [room, vars] = rooms[rooms.length - 1 - up]
        const hit = has(vars)
        R.clear()
        if (hit) {
          R.role(hit, 'active', up).note('found', up)
          const hidden = rooms.slice(0, rooms.length - 1 - up).some(([, v]) => hit in v)
          t.print(room === 'built in' ? `<built-in function ${hit}>` : String(vars[hit]))
          t.step('found', `Found ${inThe(room)}, so the search stops.${hidden ? ` The ${hit} further out is never looked at.` : ''}`)
          return
        }
        for (const k of Object.keys(vars)) R.role(k, 'compare', up)
        R.note('not here', up)
        t.step(room === 'built in' ? 'search' : `room${up}`, `Not ${inThe(room)}.${up < rooms.length - 1 ? ' One room further out.' : ''}`)
      }
      R.clear()
      t.print((NOBODY[lang] ?? '? is unknown').replace('?', name))
      t.step('error', `No room has ${name}. ${py || lang === 'js' ? 'The program stops when this line runs.' : 'The program is refused before it runs.'}`)
    })
  },
}

export const algorithms: Algorithm[] = [...stories, blocks, globals, shadow, life, lookup]
