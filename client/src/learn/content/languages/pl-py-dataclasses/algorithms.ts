import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Properties and dataclasses: an attribute that is worked out, a setter that
 * checks, what @dataclass writes for you, and a default that must not be shared.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Worked out when asked ───────────── */

export const prop: Algorithm = {
  id: 'pl-py-dat-prop',
  title: 'It looks like a value, and is a method',
  blurb: 'r.area runs a function each time. Nothing is stored, so it is never out of date.',
  legend: { active: 'now', write: 'changed' },
  inputs: [
    { name: 'w', label: 'Width', type: 'number', default: '4', min: 1, max: 99 },
    { name: 'k', label: 'New width', type: 'number', default: '10', min: 1, max: 99 },
  ],
  random: () => ({ w: String(rint(2, 9)), k: String(rint(10, 20)) }),
  code: {},
  run: (inp) => {
    const w = num(inp.w, 4, 1, 99)
    const k = num(inp.k, 10, 1, 99)
    const h = 3
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('r', 'a Rect', { w, h }).ref('r', 'r')
      t.step('start', 'The object stores two values, w and h. There is no area in it.')
      S.clear()
      S.push('area').ref('self', 'r').role('self', 'active').gives(w * h, 'dim')
      t.step('call', `r.area, without brackets, runs the method: ${w} · ${h} = ${w * h}.`)
      S.pop().clear()
      t.print(String(w * h))
      t.step('show', 'For whoever reads it, it looks like a plain attribute.')
      S.put('r', 'w', k)
      t.step('change', `r.w = ${k}. Only the width changes.`)
      t.ask({ q: 'What does r.area give now?', answer: String(k * h), wrong: k === w ? [String(k + h)] : [String(w * h), 'AttributeError'], why: 'It is worked out anew each time.' })
      S.clear()
      S.push('area').ref('self', 'r').role('self', 'active').gives(k * h, 'dim')
      t.print(String(k * h))
      t.step('again', `The method runs again: ${k} · ${h} = ${k * h}. It can never be out of date.`)
    })
  },
}

/* ───────────── A check on the way in ───────────── */

export const setter: Algorithm = {
  id: 'pl-py-dat-setter',
  title: 'A check at the door',
  blurb: 'With a setter, writing t.c = … runs a method, which can say no.',
  legend: { active: 'comes in', write: 'stored', removed: 'refused' },
  inputs: [{ name: 'a', label: 'Written one after the other', type: 'array', default: '25 -300 40', maxLen: 4 }],
  random: () => ({ a: [rint(-20, 45), -rint(280, 400), rint(0, 45)].join(' ') }),
  code: {},
  run: (inp) => {
    let a = (Array.isArray(inp.a) ? (inp.a as number[]) : []).map((v) => num(v, 0, -999, 999)).slice(0, 4)
    if (!a.length) a = [25, -300, 40]
    const bad = a.findIndex((v) => v < -273)
    const at = bad < 0 ? a.length - 1 : bad
    return trace((t) => {
      const A = t.array('a', a, { label: 'values to write', index: false })
      const S = t.calls('s')
      S.object('t', 'a Temp', { _c: '–' })
      t.step('start', 'No temperature can be below −273. The class makes sure of it.')
      a.forEach((v, i) => {
        A.clear().role(i, 'active')
        S.clear()
        t.step('in', `t.c = ${v} calls the setter with ${v}.`)
        A.clear()
        if (i === at) t.ask({ q: `What happens with ${v}?`, answer: v < -273 ? 'It is refused' : 'It is stored in _c', wrong: v < -273 ? ['It is stored in _c', '−273 is stored'] : ['It is refused'], why: v < -273 ? 'The check raises a ValueError, before anything is stored.' : 'It passes the check.' })
        if (v < -273) {
          A.role(i, 'removed')
          t.print('ValueError')
          t.step('refuse', `${v} is too cold: ValueError. The old value stays.`)
        } else {
          S.put('t', '_c', v)
          t.step('store', `${v} is fine. It goes into self._c, with an underscore.`)
        }
      })
      A.clear()
      S.clear()
      t.step('after', 'From outside it is still t.c = 25. No code had to change for the check.')
    })
  },
}

/* ───────────── What @dataclass writes ───────────── */

export const made: Algorithm = {
  id: 'pl-py-dat-made',
  title: 'Three methods for two lines',
  blurb: '@dataclass reads the fields and writes the usual methods.',
  legend: { active: 'read now', write: 'written for you', done: 'used' },
  inputs: [
    { name: 'n', label: 'Name', type: 'string', default: 'pen', hint: 'up to 6 letters' },
    { name: 'p', label: 'Price', type: 'number', default: '10', min: 0, max: 999 },
  ],
  random: () => ({ n: ['pen', 'cup', 'lamp'][rint(0, 2)], p: String(rint(1, 50) * 5) }),
  code: {},
  run: (inp) => {
    const n = String(inp.n ?? '').replace(/[^a-z]/gi, '').slice(0, 6) || 'pen'
    const p = num(inp.p, 10, 0, 999)
    return trace((t) => {
      const F = t.array('f', ['name', 'price'], { label: 'fields', index: false })
      const M = t.array('m', [], { label: 'methods', index: false, capacity: 3 })
      F.role(0, 'active')
      t.step('read', '@dataclass goes through the class. A name with a type is a field.')
      F.clear()
      M.push('__init__')
      M.role(0, 'write')
      t.step('init', '__init__ takes the fields in this order, and stores each one.')
      M.clear()
      M.push('__repr__')
      M.role(1, 'write')
      t.step('repr', '__repr__ shows them all, with their names.')
      M.clear()
      M.push('__eq__')
      M.role(2, 'write')
      t.step('eq', '__eq__ compares them all, in order.')
      M.clear().role(1, 'done')
      t.print(`Item(name='${n}', price=${p})`)
      t.step('show', 'So print shows something useful at once.')
      t.ask({ q: 'Two items with the same name and price. Is a == b?', answer: 'True', wrong: ['False'], why: 'The __eq__ that was written compares the fields, not the objects.' })
      M.clear().role(2, 'done')
      t.print('True')
      t.step('same', 'Equal values, so True. A plain class would say False.')
    })
  },
}

/* ───────────── A fresh list each time ───────────── */

export const factory: Algorithm = {
  id: 'pl-py-dat-factory',
  title: 'A recipe, not a list',
  blurb: 'default_factory gets a function. It runs for each new object and makes a new list.',
  legend: { active: 'new', write: 'changed' },
  inputs: [{ name: 'x', label: 'Put in', type: 'string', default: 'milk', hint: 'up to 6 letters' }],
  random: () => ({ x: ['milk', 'rice', 'soap'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const x = String(inp.x ?? '').replace(/[^a-z]/gi, '').slice(0, 6) || 'milk'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      t.step('start', 'The field has a recipe, list, and not a finished list.')
      S.object('a', 'a Cart', { items: '·' }).object('l', 'a list', [' ']).aim('a', 'items', 'l').ref('a', 'a')
      t.step('first', 'Cart() calls list(), and a gets a new, empty list.')
      S.clear()
      S.object('b', 'a Cart', { items: '·' }).object('m', 'a list', [' ']).aim('b', 'items', 'm').ref('b', 'b')
      t.step('second', 'Again Cart(): list() runs again, and b gets another one.')
      S.clear()
      t.ask({ q: `a.items.append("${x}"). What is in b.items?`, answer: 'Nothing', wrong: [x], why: 'Each cart has a list of its own.' })
      S.put('l', 0, x)
      t.step('put', `Only the list of a gets ${x}.`)
      S.clear()
      t.print(`['${x}'] []`)
      t.step('after', 'With items: list = [] both would share one. dataclass does not even allow it.')
    })
  },
}

export const algorithms: Algorithm[] = [prop, setter, made, factory]
