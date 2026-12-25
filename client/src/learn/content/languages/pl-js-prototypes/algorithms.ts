import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, whole } from '../own'
import { stories } from './stories'

/*
 * Prototypes: a lookup that climbs from object to object, a write that does
 * not, what new does step by step, and the chains behind the built-in types.
 */

/* ───────────── The lookup ───────────── */

const FIELDS = ['name', 'legs', 'toString', 'wings'] as const

export const chain: Algorithm = {
  id: 'pl-js-pro-chain',
  title: 'Not here? Then ask the next one',
  blurb: 'Every object has an arrow to another one. A lookup follows it.',
  legend: { active: 'asked now' },
  inputs: [{ name: 'k', label: 'cat.', type: 'string', default: 'legs', hint: 'name, legs, toString or wings' }],
  random: () => ({ k: FIELDS[rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const k = oneOf(inp.k, FIELDS)
    const at = FIELDS.indexOf(k)
    const places = ['In cat', 'In animal', 'In Object.prototype', 'Nowhere']
    return trace(
      (t) => {
        const S = t.calls('s')
        S.object('c', 'cat', { name: '"Mia"', proto: '' }).object('a', 'animal', { legs: 4, proto: '' }).object('o', 'Object.prototype', { toString: 'ƒ', proto: 'null' })
        S.aim('c', 'proto', 'a', null).aim('a', 'proto', 'o', null)
        t.step('start', 'cat has a name. Its arrow proto leads to animal, and so on.')
        t.ask({ q: `Where will ${k} be found?`, answer: places[at], wrong: places.filter((_, i) => i !== at).slice(0, 2), why: ['cat has it itself. Nobody else is asked.', 'cat has no legs, so the next one is asked.', 'Every plain object ends there.', 'At the end of the chain stands null.'][at] })
        const objs = [['c', 'name', 'cat'], ['a', 'legs', 'animal'], ['o', 'toString', 'Object.prototype']] as const
        for (let i = 0; i <= Math.min(at, 2); i++) {
          S.clear()
          const [id, own, called] = objs[i]
          if (i === at) S.put(id, own, ['"Mia"', 4, 'ƒ'][i], 'active')
          else if (i < 2) S.aim(id, 'proto', objs[i + 1][0], 'active')
          else S.put(id, 'proto', 'null', 'active')
          t.step('look', i === at ? `${called} has ${k}. The search is over.` : i < 2 ? `${called} has no ${k}. Go on to ${objs[i + 1][2]}.` : `Object.prototype has no ${k} either, and then comes null. That is the end.`)
        }
        S.clear()
        t.print(['Mia', '4', '[Function: toString]', 'undefined'][at])
        t.step('look', ['The shortest way: found at once.', 'cat.legs reads like a field of its own. It lies one object further.', 'That is why every object can do toString.', 'Nobody had it. The result is undefined, not an error.'][at])
      },
      { snug: true },
    )
  },
}

/* ───────────── Reading climbs, writing does not ───────────── */

const OPS = ['b.n = 5', 'b.list.push(5)'] as const

export const write: Algorithm = {
  id: 'pl-js-pro-write',
  title: 'Who gets the 5?',
  blurb: 'An assignment always writes into the object before the dot.',
  legend: { active: 'written now' },
  inputs: [{ name: 'op', label: 'Then', type: 'string', default: 'b.n = 5', hint: 'b.n = 5 or b.list.push(5)' }],
  random: () => ({ op: OPS[rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const op = oneOf(inp.op, OPS)
    const own = op === OPS[0]
    return trace(
      (t) => {
        const S = t.calls('s')
        S.object('a', 'a', { proto: '' }).object('b', 'b', { proto: '' }).object('x', 'base', { n: 1, list: '[]' }).far('x')
        S.aim('a', 'proto', 'x', null).aim('b', 'proto', 'x', null)
        t.step('start', 'a and b are empty. Whatever they lack, they find in base.')
        t.ask({ q: `${op}: will a see that?`, answer: own ? 'No' : 'Yes', wrong: [own ? 'Yes' : 'No'], why: own ? 'The 5 goes into b itself.' : 'list is found in base, and that one list is changed.' })
        if (own) {
          S.object('b', 'b', { proto: '', n: 5 }).aim('b', 'proto', 'x', null).put('b', 'n', 5, 'active')
          t.step('do', 'b gets an n of its own. Nobody asks base.')
          S.clear()
          t.step('do', 'For b, its own n now hides the one in base. a still finds the 1.')
        } else {
          S.aim('b', 'proto', 'x', 'active')
          t.step('do', 'First b.list is read. b has none, so the list of base is found.')
          S.clear()
          S.put('x', 'list', '[5]', 'active')
          t.step('do', 'push changes this list. It is the one that a finds, too.')
        }
        S.clear()
        t.print(own ? '1 0' : '1 1')
        t.step('after', own ? 'Reading climbs up the chain. Writing does not.' : 'No assignment took place, only a lookup and a change. So all share it.')
      },
      { snug: true },
    )
  },
}

/* ───────────── new ───────────── */

export const make: Algorithm = {
  id: 'pl-js-pro-new',
  title: 'What new does',
  blurb: 'An empty object, an arrow, a call, and the object comes back.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'Size', type: 'number', default: '200', min: 1, max: 999 }],
  random: () => ({ n: String(rint(10, 99) * 10) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 1, 999)
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('p', 'Cup.prototype', { full: 'ƒ' }).far('p')
        t.step('start', 'Every function has an object called prototype. Here it gets a method.')
        S.object('c', 'new object', { size: '', proto: '' }).aim('c', 'proto', 'p', 'active')
        t.step('make', 'new makes an empty object. Its arrow leads to Cup.prototype.')
        S.clear()
        S.push('Cup', { this: '', size: n }).ref('this', 'c').role('this', 'active')
        t.step('call', 'Then Cup is called, with the new object as this.')
        S.clear()
        S.put('c', 'size', n, 'active')
        t.step('fill', `Cup fills it: size is ${n}.`)
        S.pop().clear()
        S.ref('c', 'c').role('c', 'active')
        t.step('make', 'Cup returns nothing, so new gives back the object.')
        S.clear()
        t.ask({ q: 'c.full(): where will full be found?', answer: 'Cup.prototype', wrong: ['In c', 'In Cup'], why: 'c has only size. The arrow leads to the method.' })
        S.aim('c', 'proto', 'p', 'active')
        t.print(`${n} ml`)
        t.step('after', 'full is there once, for all cups. this is the cup before the dot.')
      },
      { snug: true },
    )
  },
}

/* ───────────── Built-in chains ───────────── */

const VALUES = { '[1, 2]': ['Array', 'Object'], 'new TypeError("x")': ['TypeError', 'Error', 'Object'], 'new Map()': ['Map', 'Object'], '(x) => x': ['Function', 'Object'], '{ a: 1 }': ['Object'] } as const
const NAMES = Object.keys(VALUES) as (keyof typeof VALUES)[]

export const builtin: Algorithm = {
  id: 'pl-js-pro-builtin',
  title: 'What stands behind a value?',
  blurb: 'Go from prototype to prototype until null.',
  legend: { active: 'p is here' },
  inputs: [{ name: 'v', label: 'Value', type: 'string', default: 'new TypeError("x")', hint: 'or [1, 2], new Map(), (x) => x, { a: 1 }' }],
  random: () => ({ v: NAMES[rint(0, NAMES.length - 1)] }),
  code: {},
  run: (inp) => {
    const v = oneOf(inp.v, NAMES)
    const names = VALUES[v]
    const holds: Record<string, string> = { Array: 'map, push', TypeError: 'its name', Error: 'message', Map: 'get, set', Function: 'call, bind', Object: 'toString' }
    return trace((t) => {
      const G = t.grid('g', [1, 2, 3, 4].map(() => ['', '']), { rowLabels: ['1', '2', '3', '4'], colLabels: ['prototype of', 'holds'], dense: true })
      t.step('start', 'We start at the value and only follow the arrows.')
      t.ask({ q: 'How many prototypes come before null?', answer: String(names.length), wrong: [String(names.length + 1), names.length > 1 ? String(names.length - 1) : '0'], why: names.length === 3 ? 'TypeError, then Error, then Object.' : names.length === 2 ? `${names[0]}, then Object.` : 'A plain object has just one behind it.' })
      names.forEach((n, i) => {
        G.clear()
        G.set(i, 0, n)
        G.set(i, 1, holds[n])
        G.role(i, 0, 'active')
        t.print(n)
        t.step('step', i ? `Behind it stands ${n}.prototype.` : `Behind the value stands ${n}.prototype.`)
      })
      G.clear()
      G.set(names.length, 0, 'null')
      G.role(names.length, 0, 'active')
      t.step('next', 'Behind Object.prototype stands null. There the loop ends.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, chain, write, make, builtin]
