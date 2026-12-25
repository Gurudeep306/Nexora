import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, typed, whole } from '../own'
import { stories } from './stories'

/*
 * Objects: a path that may end early, three ways to "copy", a field that is
 * worked out at each reading, and the order in which fields are listed.
 */

/* ───────────── A path ───────────── */

const USERS = ['{ home: { city: "Goa" } }', '{ home: {} }', '{}', 'null'] as const

export const path: Algorithm = {
  id: 'pl-js-obj-path',
  title: 'As far as the path goes',
  blurb: '?. goes one step on, or stops quietly where there is nothing.',
  legend: { active: 'here now' },
  inputs: [{ name: 'u', label: 'user', type: 'string', default: '{ home: {} }', hint: 'or { home: { city: "Goa" } }, {}, null' }],
  random: () => ({ u: USERS[rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const u = oneOf(inp.u, USERS)
    const at = USERS.indexOf(u)
    const full = at === 0
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main')
        if (at === 3) S.set('user', 'null')
        else {
          if (at < 2) S.object('o', 'user', { home: '' }).object('h', 'home', full ? { city: '"Goa"' } : {}).aim('o', 'home', 'h', null)
          else S.object('o', 'user', {})
          S.ref('user', 'o')
        }
        S.set('city', '')
        t.step('start', ['A user with a home, and in it a city.', 'A user with a home. The home is empty.', 'A user without any field.', 'user is null: there is no object at all.'][at])
        t.ask({ q: 'What will city be?', answer: full ? '"Goa"' : '"none"', wrong: ['Nothing: it stops with an error', full ? '"none"' : 'null'], why: full ? 'Each step finds something, down to the city.' : 'Where the path ends early, ?. gives undefined. Then ?? jumps in.' })
        S.role('user', 'active')
        t.step('home', at === 3 ? 'user is null, so ?. stops here. The whole path gives undefined.' : at === 2 ? 'user is there, but it has no home. That gives undefined.' : 'user is there. One step on, to its home.')
        S.clear()
        if (at < 2) {
          S.put('o', 'home', null, 'active').aim('o', 'home', 'h', 'active')
          t.step('city', full ? 'home is there. One step on, to its city.' : 'home is there, but has no city. That gives undefined.')
        } else t.step('city', at === 2 ? 'There is no home, so ?. stops. Nobody asks undefined for a city.' : 'The path is over already. This step is not taken.')
        S.clear()
        S.set('city', full ? '"Goa"' : '"none"').role('city', 'active')
        t.step('or', full ? 'The value is there, so ?? is not needed.' : 'undefined on the left of ??, so the right side counts.')
        S.clear()
        t.print(full ? 'Goa' : 'none')
        t.step('after', 'One line for all four cases, and no error in any of them.')
      },
      { snug: true },
    )
  },
}

/* ───────────── Three kinds of copy ───────────── */

const HOW = ['a', '{ ...a }', 'structuredClone(a)'] as const

export const copies: Algorithm = {
  id: 'pl-js-obj-copies',
  title: 'How much is new?',
  blurb: 'Nothing, the outer object, or everything.',
  legend: { active: 'written now' },
  inputs: [{ name: 'how', label: 'b =', type: 'string', default: '{ ...a }', hint: 'a, { ...a } or structuredClone(a)' }],
  random: () => ({ how: HOW[rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const how = oneOf(inp.how, HOW)
    const k = HOW.indexOf(how)
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('a', 'an object', { n: 1, box: '' }).object('x', 'a box', { k: 1 }).far('x').aim('a', 'box', 'x', null).ref('a', 'a')
        t.step('start', 'An object, and in its field box another object.')
        if (k === 0) S.ref('b', 'a')
        else {
          S.object('b', 'an object', { n: 1, box: '' })
          if (k === 2) S.object('y', 'a box', { k: 1 }).far('y')
          S.aim('b', 'box', k === 2 ? 'y' : 'x', null).ref('b', 'b')
        }
        S.role('b', 'active')
        t.step('copy', ['No copy at all: a second name for the same object.', 'A new outer object. But the arrow in box is copied as an arrow.', 'Everything is new, down to the last box.'][k])
        S.clear()
        S.put(k === 0 ? 'a' : 'b', 'n', 2, 'active')
        t.step('n', k === 0 ? 'There is only one object, so a sees the 2 as well.' : 'b has its own n. The n of a stays 1.')
        S.clear()
        t.ask({ q: 'Now b.box.k = 2. What will a.box.k be?', answer: k === 2 ? '1' : '2', wrong: [k === 2 ? '2' : '1'], why: k === 2 ? 'b has a box of its own.' : 'Both arrows lead to the same box.' })
        S.put(k === 2 ? 'y' : 'x', 'k', 2, 'active')
        t.step('deep', k === 2 ? 'Only the new box changes. a knows nothing of it.' : 'There is one box only, and both reach it. So a has changed, too.')
        S.clear()
        t.print(`${k === 0 ? 2 : 1} ${k === 2 ? 1 : 2}`)
        t.step('after', ['For = nothing is copied but the arrow.', 'Three dots copy one level.', 'structuredClone copies all levels.'][k])
      },
      { snug: true },
    )
  },
}

/* ───────────── Stored, or worked out ───────────── */

export const getter: Algorithm = {
  id: 'pl-js-obj-get',
  title: 'Stored once, or worked out each time',
  blurb: 'A field with get in front is a small function that runs at each reading.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'New width', type: 'number', default: '7', min: 5, max: 20 }],
  random: () => ({ n: String(rint(5, 20)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 5, 20)
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('b', 'box', { w: 4, fixed: '', area: 'get' }).ref('box', 'b').put('b', 'fixed', 8, 'active')
        t.step('fixed', '4 * 2 is worked out while the object is made. The field keeps an 8.')
        S.clear()
        S.put('b', 'area', 'get', 'active')
        t.step('get', 'area keeps no number. It keeps a function that knows how to work one out.')
        S.clear()
        S.put('b', 'w', n, 'active')
        t.step('set', `The box gets wider: w is ${n} now.`)
        t.ask({ q: 'What will fixed and area say now?', answer: `8 and ${2 * n}`, wrong: ['8 and 8', `${2 * n} and ${2 * n}`], why: 'fixed was worked out before. area is worked out when we read it.' })
        S.clear()
        S.push('get area', { this: '' }).ref('this', 'b').gives(2 * n)
        t.step('run', `Reading box.area runs the function. It looks at w now: ${n} * 2 is ${2 * n}.`)
        S.pop().clear()
        t.print(`8 ${2 * n}`)
        t.step('after', 'fixed is out of date, area never is. And area is read without round brackets.')
      },
      { snug: true },
    )
  },
}

/* ───────────── The order of the fields ───────────── */

const isIndex = (k: string) => String(Number(k)) === k

export const order: Algorithm = {
  id: 'pl-js-obj-order',
  title: 'Which field comes first?',
  blurb: 'Not simply the one that was written first.',
  legend: { compare: 'written now', active: 'its place' },
  inputs: [{ name: 'ks', label: 'Keys', type: 'string', default: 'b 20 a 3', hint: '2 to 5 keys: small letters or numbers' }],
  random: () => ({ ks: ['b 2 a 1', 'z y x', '10 9 8', 'k 5 k 1', 'tea 7 milk'][rint(0, 4)] }),
  code: {},
  run: (inp) => {
    const ks = typed(inp.ks, /^([a-z]{1,4}|0|[1-9]\d{0,2})( ([a-z]{1,4}|0|[1-9]\d{0,2})){1,4}$/, 'Type 2 to 5 keys with one space between them: b 20 a 3.').split(' ')
    const all = Object.keys(Object.fromEntries(ks.map((k) => [k, 1])))
    return trace((t) => {
      const G = t.grid('g', [ks, ks.map(() => '')], { rowLabels: ['written', 'listed'], dense: true })
      const now: string[] = []
      t.step('start', 'An empty object. We write one field after the other.')
      ks.forEach((k, i) => {
        G.clear()
        G.role(0, i, 'compare')
        const old = now.indexOf(k)
        if (i === ks.length - 1)
          t.ask({ q: 'Which key will be listed first in the end?', answer: all[0], wrong: [...new Set([ks[0], now[0], k, all[all.length - 1]])].filter((x) => x !== all[0]).slice(0, 2), why: isIndex(all[0]) ? 'Whole numbers come first, from small to large.' : 'There is no number, so the first one written comes first.' })
        if (old >= 0) G.role(1, old, 'active')
        else {
          const at = isIndex(k) ? now.filter((x) => isIndex(x) && Number(x) < Number(k)).length : now.length
          now.splice(at, 0, k)
          now.forEach((x, c) => G.set(1, c, x))
          G.role(1, at, 'active')
        }
        t.step('put', old >= 0 ? `${k} is there already. It keeps its place.` : isIndex(k) ? `${k} is a whole number. Those stand in front, from small to large.` : `${k} is a word. It goes to the end.`)
      })
      G.clear()
      t.print(all.join(' '))
      t.step('after', 'If the order matters to you, use an array or a Map.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, path, copies, getter, order]
