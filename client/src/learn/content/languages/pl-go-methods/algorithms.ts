import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, whole } from '../own'
import { stories } from './stories'

/*
 * Methods: the receiver is a parameter, a value receiver is a copy, a plain
 * number can have methods too, and a constructor that makes the map.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── A method is a function ───────────── */

export const method: Algorithm = {
  id: 'pl-go-me-method',
  title: 'What stands before the dot',
  blurb: 'A method is a function with one more parameter. It stands before the name, and before the dot in the call.',
  legend: { active: 'comes back', write: 'new' },
  inputs: [
    { name: 'w', label: 'Width', type: 'number', default: '3', min: 1, max: 99 },
    { name: 'h', label: 'Height', type: 'number', default: '4', min: 1, max: 99 },
  ],
  random: () => ({ w: String(rint(1, 12)), h: String(rint(1, 12)) }),
  code: {},
  run: (inp) => {
    const w = whole(inp.w, 1, 99)
    const h = whole(inp.h, 1, 99)
    const v = `{${w} ${h}}`
    return trace((t) => {
      const S = t.calls('c')
      S.push('main', { box: v })
      t.step('start', `box is a rect: ${w} wide and ${h} high.`)
      S.push('area', { r: v }).copy('box', 'r')
      t.step('call', 'box stands before the dot, so box goes into r. There are no other arguments.')
      t.ask({ q: 'What does r.w * r.h give?', answer: String(w * h), wrong: [String(w + h), w * h === 0 ? '1' : '0'], why: `r has the values of box: ${w} and ${h}.` })
      S.clear().gives(w * h)
      t.step('run', `Inside, r works like any parameter: ${w} · ${h} = ${w * h}.`)
      S.pop('a')
      t.print(String(w * h))
      t.step('after', `a is ${w * h}. The dot only says which function, and what comes first.`)
    }, { snug: true })
  },
}

/* ───────────── Value or pointer ───────────── */

export const receiver: Algorithm = {
  id: 'pl-go-me-receiver',
  title: 'A copy, or the thing itself',
  blurb: 'Two methods add one. One gets a copy of the counter, the other its address.',
  legend: { write: 'changed' },
  inputs: [{ name: 'n', label: 'c.n at the start', type: 'number', default: '5', min: 0, max: 99 }],
  random: () => ({ n: String(rint(0, 20)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 0, 99)
    return trace((t) => {
      const S = t.calls('c')
      S.push('main', { 'c.n': n })
      t.step('start', `The counter c stands at ${n}.`)
      S.push('byValue', { 'c.n': n }).copy('c.n', 'c.n')
      t.step('value', 'byValue has the receiver c counter: it gets a copy.')
      S.clear().set('c.n', n + 1).role('c.n', 'write')
      t.step('addv', `It adds one, to its own copy: ${n + 1}.`)
      t.ask({ q: 'byValue ends. What is c.n in main?', answer: String(n), wrong: [String(n + 1), n ? '0' : '2'], why: 'Only the copy was changed, and it is gone.' })
      S.pop().clear()
      t.step('callp', `Still ${n}. Next comes byPointer.`)
      S.push('byPointer', {}).refTo('c', 'c.n')
      t.step('ptr', 'Its receiver is c *counter: the address of the counter. Go wrote &c for you.')
      S.role('c.n', 'write', 1).set('c.n', n + 1, 1)
      t.step('addp', `It follows the address and adds one there: ${n + 1}.`)
      S.pop().clear()
      t.print(String(n + 1))
      t.step('after', `c.n is ${n + 1}. One star made the difference.`)
    }, { snug: true })
  },
}

/* ───────────── A number with methods ───────────── */

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

export const types: Algorithm = {
  id: 'pl-go-me-types',
  title: 'A day is a number with a name',
  blurb: 'type day int makes a new type. Inside it is a number, but it has methods of its own.',
  legend: { active: 'today', window: 'the weekend' },
  inputs: [{ name: 'd', label: 'Day', type: 'string', default: 'Sa', hint: 'Mo, Tu, … Su' }],
  random: () => ({ d: pick(DAYS) }),
  code: {},
  run: (inp) => {
    const name = oneOf(inp.d, DAYS)
    const d = DAYS.indexOf(name)
    const n = (d + 1) % 7
    return trace((t) => {
      const A = t.array('names', DAYS, { label: 'names', dense: true })
      const N = t.array('d', [d], { label: 'd, a day', index: false })
      A.role(d, 'active')
      t.step('start', `d is ${d}. Counted from 0, that is ${name}.`)
      t.ask({ q: `d.next() gives (${d} + 1) % 7. Which day is it?`, answer: DAYS[n], wrong: [DAYS[(d + 2) % 7], d === 6 ? 'no day at all' : name], why: d === 6 ? '7 % 7 is 0, and 0 is Monday.' : `That is ${n}, and names[${n}] is ${DAYS[n]}.` })
      A.clear().role(n, 'active')
      N.set(0, n)
      t.step('next', d === 6 ? '6 + 1 is 7, and 7 % 7 is 0: Monday again.' : `d is now ${n}: ${DAYS[n]}. The result is a day again, not a plain int.`)
      A.range([{ from: 5, to: 6, role: 'window' }])
      t.step('free', `free() asks whether d is 5 or more: ${n >= 5}.`)
      A.range([])
      t.print(`${DAYS[n]} ${n >= 5}`)
      t.step('after', 'A plain 5 has no next(). Only a value of type day has it.')
    }, { snug: true })
  },
}

/* ───────────── A constructor ───────────── */

export const make: Algorithm = {
  id: 'pl-go-me-make',
  title: 'Who makes the map?',
  blurb: 'A record with a map inside needs somebody to make that map. Usually a function called newShop does it.',
  legend: { write: 'made or written', removed: 'stops here' },
  inputs: [{ name: 'how', label: 's :=', type: 'string', default: 'newShop()', hint: 'newShop() or &shop{}' }],
  random: () => ({ how: pick(['newShop()', '&shop{}']) }),
  code: {},
  run: (inp) => {
    const good = oneOf(inp.how, ['newShop()', '&shop{}'] as const) === 'newShop()'
    return trace((t) => {
      const S = t.calls('c')
      S.push('main')
      t.step('start', good ? 's := newShop() calls a function that prepares the shop.' : 's := &shop{} makes an empty shop, without any function.')
      if (good) {
        S.push('newShop')
        S.object('m', 'a map', { items: 0 }).far('m')
        S.object('shop', 'the shop', { price: null }).aim('shop', 'price', 'm', null)
        S.givesRef('shop')
        t.step('make', 'newShop makes the map and the shop, and gives back the address of the shop.')
        S.pop('s').clear()
      } else {
        S.object('shop', 'the shop', { price: 'nil' })
        S.ref('s', 'shop')
      }
      S.clear()
      t.step('ready', good ? 's points at the shop, and the shop has its map.' : 'A map that nobody made is nil.')
      t.ask({ q: 'add writes s.price["tea"] = 4. What happens?', answer: good ? 'the map gets tea' : 'the program stops', wrong: good ? ['the program stops', 'only a copy changes'] : ['the map gets tea', 'nothing at all'], why: good ? 'The map is there, and add has the address of the shop.' : 'There is no map to write into. That is a panic.' })
      if (good) {
        S.object('m', 'a map', { tea: 4 }).put('m', 'tea', 4)
        t.step('add', 'tea is in the map. add got the address of the shop, so the shop itself has it.')
        S.clear()
        t.print('4')
        t.step('after', 'Whoever calls newShop need not know that there is a map.')
      } else {
        S.put('shop', 'price', 'nil', 'removed')
        t.step('add', 'panic: assignment to entry in nil map. Nobody made one.')
      }
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, method, receiver, types, make]
