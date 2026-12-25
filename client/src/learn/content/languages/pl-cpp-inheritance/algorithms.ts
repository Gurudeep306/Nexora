import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Inheritance: a base object lies inside every derived one, it is built first
 * and taken down last, a copy into the base type cuts the rest off, and an
 * object can also have another one instead of being one.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const word = (v: unknown, d: string) => (String(v ?? '').trim().split(/\s+/)[0] || d).slice(0, 8)

/* ───────────── An Animal inside every Dog ───────────── */

export const inside: Algorithm = {
  id: 'pl-cpp-inh-inside',
  title: 'There is an Animal inside every Dog',
  blurb: 'A Dog is one block of memory. Its first part is a complete Animal.',
  legend: { active: 'used now', write: 'changed', done: 'the Animal part' },
  inputs: [
    { name: 'a', label: 'age', type: 'number', default: '3', min: 0, max: 30 },
    { name: 'k', label: 'tricks', type: 'number', default: '5', min: 0, max: 99 },
  ],
  random: () => ({ a: String(rint(1, 12)), k: String(rint(0, 9)) }),
  code: {},
  run: (inp) => {
    const age = num(inp.a, 3, 0, 30)
    const tricks = num(inp.k, 5, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('d', 'd, a Dog', { name: 'Rex', age, tricks })
      S.put('d', 'name', 'Rex', 'done').put('d', 'age', age, 'done')
      t.step('make', 'Dog names only tricks. name and age come from Animal, and they lie in front.')
      S.clear()
      S.push('birthday').ref('this', 'd').role('this', 'active')
      t.ask({ q: 'd.birthday() is a function of Animal. What does it change?', answer: 'd’s age', wrong: ['A new Animal', 'Nothing'], why: 'An Animal lies at the start of d, so the same address fits.' })
      t.step('base', 'birthday was written for Animal, long before Dog. It gets the address of d, and finds an Animal there.')
      S.clear().put('d', 'age', age + 1)
      t.step('grow', `It changes age to ${age + 1}. Of tricks it knows nothing.`)
      S.pop()
      S.clear()
      S.push('learn').ref('this', 'd').role('this', 'active')
      t.step('own', 'learn is a function of Dog. It can use all three.')
      S.clear().put('d', 'tricks', tricks + 1)
      t.step('trick', `tricks is ${tricks + 1} now.`)
      S.pop()
      S.clear()
      t.print(`${age + 1} ${tricks + 1}`)
      t.step('after', 'Nothing was copied from Animal to Dog. It was there from the start.')
    }, { snug: true })
  },
}

/* ───────────── Built from the inside out ───────────── */

export const order: Algorithm = {
  id: 'pl-cpp-inh-order',
  title: 'Built from the base up',
  blurb: 'Before a Dog can be a Dog, it has to be an Animal. Going away, it is the other way round.',
  legend: { active: 'filled now', removed: 'destroyed' },
  inputs: [{ name: 's', label: 'Name', type: 'string', default: 'Rex' }],
  random: () => ({ s: ['Rex', 'Luna', 'Moti', 'Bruno'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const n = word(inp.s, 'Rex')
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('d', 'd', { name: '?', tricks: '?' })
      t.step('start', 'Room for a whole Dog, still without values.')
      S.push('Dog()', { n })
      t.ask({ q: 'Dog’s constructor runs. What is filled first?', answer: 'age', wrong: ['tricks', 'Neither'], why: 'The body of Dog may use the Animal, so that has to be ready.' })
      S.role('n', 'active')
      t.step('call', 'The constructor of Dog is called. Before it does anything of its own, it calls the one of Animal.')
      S.clear()
      S.push('Animal()', { n }).put('d', 'name', n, 'active')
      t.print(`${n} is an animal`)
      t.step('base', `The Animal part is ready: its name is ${n}.`)
      S.pop().clear().put('d', 'tricks', 0, 'active')
      t.print(`${n} is a dog`)
      t.step('derived', 'Back in Dog: now its own members, and then its body.')
      S.clear().pop()
      t.step('ready', 'The Dog is complete.')
      S.push('~Dog()').put('d', 'tricks', 'gone', 'removed')
      t.print(`${n} is no dog any more`)
      t.step('end-derived', 'At the closing brace: first the destructor of Dog.')
      S.clear()
      S.pop()
      S.push('~Animal()').put('d', 'name', 'gone', 'removed')
      t.print(`${n} is gone`)
      t.step('end-base', 'Then the one of Animal. The mirror image, as always.')
    }, { snug: true })
  },
}

/* ───────────── Slicing ───────────── */

export const slice: Algorithm = {
  id: 'pl-cpp-inh-slice',
  title: 'What does not fit is cut off',
  blurb: 'An Animal has room for a name and an age. Copy a Dog into it, and the rest stays behind.',
  legend: { active: 'copied now', removed: 'no room for it', compare: 'the same part' },
  inputs: [{ name: 'k', label: 'tricks', type: 'number', default: '5', min: 0, max: 99 }],
  random: () => ({ k: String(rint(1, 20)) }),
  code: {},
  run: (inp) => {
    const k = num(inp.k, 5, 0, 99)
    return trace((t) => {
      const D = t.array('d', ['Rex', 3, k], { label: 'Dog d: name, age, tricks', index: false })
      const A = t.array('a', ['', ''], { label: 'Animal a: name, age', index: false })
      t.step('start', 'd is a Dog. a is an Animal, so it has room for two members only.')
      D.role(0, 'compare')
      A.set(0, 'Rex')
      A.role(0, 'active')
      t.step('name', 'Animal a = d; copies member by member. First the name.')
      D.clear().role(1, 'compare')
      A.clear()
      A.set(1, 3)
      A.role(1, 'active')
      t.step('age', 'Then the age.')
      A.clear()
      t.ask({ q: `And the ${k} tricks?`, answer: 'Lost', wrong: ['In a too', 'An error'], why: 'a is an Animal, now and for ever. It has no place for tricks.' })
      D.clear().role(2, 'removed')
      t.step('cut', 'There is no place for tricks in an Animal. It is cut off, without a warning.')
      D.clear()
      const S = t.calls('s')
      S.push('main')
      t.drop(A)
      t.drop(D)
      S.object('dd', 'd, still a whole Dog', { name: 'Rex', age: 3, tricks: k }).ref('r', 'dd').role('r', 'active')
      t.step('ref', 'Animal& r = d; copies nothing. r points at the whole Dog.')
      S.clear()
      t.step('after', 'So: hand objects of a family around by reference or by pointer, never by value.')
    }, { snug: true })
  },
}

/* ───────────── Has a, not is a ───────────── */

export const has: Algorithm = {
  id: 'pl-cpp-inh-has',
  title: 'A car has an engine',
  blurb: 'The car keeps an Engine as a member and passes work on to it.',
  legend: { active: 'running now', write: 'changed' },
  inputs: [{ name: 'n', label: 'Litres', type: 'number', default: '20', min: 0, max: 99 }],
  random: () => ({ n: String(rint(0, 40)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 20, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('c', 'c, a Car, with an Engine in it', { doors: 4, 'engine.on': false, 'engine.fuel': n })
      t.step('make', 'A Car is not an Engine. It has one, as a member.')
      S.push('Car::start').ref('this', 'c').role('this', 'active')
      t.step('ask', 'c.start() is a function of Car.')
      S.clear()
      S.push('Engine::start').ref('this', 'c').role('this', 'active')
      t.step('pass', 'It passes the work on: engine.start().')
      t.ask({ q: `${n} litre${n === 1 ? '' : 's'} left. What does start give back?`, answer: String(n > 0), wrong: [String(n <= 0), String(n)], why: 'The engine decides, by its own rule. The car does not need to know it.' })
      S.clear().put('c', 1, n > 0)
      S.gives(n > 0, 'done')
      t.step('engine', n > 0 ? 'There is fuel, so the engine runs, and true goes back.' : 'There is no fuel. The engine stays off, and false goes back.')
      S.passOn()
      S.put('c', 1, n > 0, 'done')
      t.step('back', 'Car hands the answer on.')
      S.pop()
      S.clear()
      t.print(n > 0 ? 'drive' : 'no fuel')
      t.step('after', 'Tomorrow the car can get another engine. main will not notice.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, inside, order, slice, has]
