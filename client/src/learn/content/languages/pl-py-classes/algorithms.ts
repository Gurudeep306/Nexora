import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Classes: self is the object in front of the dot, a name is looked up in the
 * object and then in the class, three kinds of methods, and hidden names.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const word = (v: unknown, d: string) => String(v ?? '').replace(/[^a-z]/gi, '').slice(0, 6) || d
const NAMES = ['Moti', 'Sheru', 'Raja', 'Tiger']

/* ───────────── self ───────────── */

export const self: Algorithm = {
  id: 'pl-py-cls-self',
  title: 'Who is self?',
  blurb: 'self is the object in front of the dot. Python hands it over, you never write it in the call.',
  legend: { active: 'now', write: 'changed' },
  inputs: [
    { name: 'p', label: 'First dog', type: 'string', default: 'Moti', hint: 'up to 6 letters' },
    { name: 'q', label: 'Second dog', type: 'string', default: 'Raja', hint: 'up to 6 letters' },
  ],
  random: () => ({ p: NAMES[rint(0, 1)], q: NAMES[rint(2, 3)] }),
  code: {},
  run: (inp) => {
    const n = [word(inp.p, 'Moti'), word(inp.q, 'Raja')]
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      n.forEach((x, i) => {
        const v = 'ab'[i]
        S.object(v, 'a Dog', { name: '·', food: '·' })
        S.push('__init__').ref('self', v).role('self', 'active')
        t.step('new', i ? 'Again: a new, empty object, and self is this new one.' : 'Dog(…) makes an empty object. __init__ gets it as self.')
        S.clear().put(v, 'name', x).put(v, 'food', 0, 'dim')
        t.step('init', `self.name = name writes ${x} into the object. food starts at 0.`)
        S.pop().clear()
        S.ref(v, v)
        if (!i) t.step('named', 'The object is ready, and the name a points to it.')
      })
      t.step('both', 'Two objects of one class, each with its own name and food.')
      t.ask({ q: 'Now b.eat(). What is self?', answer: 'The object b points to', wrong: ['The class Dog', 'The object a points to'], why: 'b.eat() means Dog.eat(b): what stands before the dot goes in as self.' })
      S.push('eat').ref('self', 'b').role('self', 'active')
      t.step('call', 'b.eat() is short for Dog.eat(b). So self is b.')
      S.clear().put('b', 'food', 1)
      t.step('eat', `self.food += 1 changes ${n[1]} only.`)
      S.pop().clear()
      t.print('0 1')
      t.step('after', `${n[0]} has had nothing. One method for all, but each call works on one object.`)
    })
  },
}

/* ───────────── First the object, then the class ───────────── */

export const lookup: Algorithm = {
  id: 'pl-py-cls-lookup',
  title: 'First the object, then the class',
  blurb: 'Reading looks in the object first, then in its class. Writing always goes into the object.',
  legend: { active: 'found here', dim: 'not here', write: 'written' },
  inputs: [{ name: 'w', label: 'a.wheels becomes', type: 'number', default: '3', min: 0, max: 9 }],
  random: () => ({ w: String([2, 3, 6, 8][rint(0, 3)]) }),
  code: {},
  run: (inp) => {
    const w = num(inp.w, 3, 0, 9)
    return trace((t) => {
      const S = t.calls('s')
      S.object('a', 'a', { wheels: '–' }).object('b', 'b', { wheels: '–' }).object('c', 'the class Car', { wheels: 4 }).far('c')
      const base = () => {
        S.clear()
      }
      t.step('start', 'wheels stands in the class. The two objects have no wheels of their own.')
      base()
      S.put('a', 'wheels', '–', 'dim')
      t.step('miss', 'a.wheels: first look in the object a. Nothing there.')
      base()
      S.put('c', 'wheels', 4, 'active')
      t.print('4')
      t.step('class', 'Then in the class. There it is: 4.')
      base()
      S.put('a', 'wheels', w)
      t.step('write', `a.wheels = ${w} writes into the object a. The class is not touched.`)
      t.ask({ q: 'What are a.wheels and b.wheels now?', answer: `${w} and 4`, wrong: [`${w} and ${w}`, '4 and 4'], why: 'a has its own now. b still finds the one of the class.' })
      base()
      S.put('a', 'wheels', w, 'active')
      t.print(String(w))
      t.step('own', `a.wheels: found in the object at once. ${w}. The class is not asked.`)
      base()
      S.put('b', 'wheels', '–', 'dim').put('c', 'wheels', 4, 'active')
      t.print('4')
      t.step('other', 'b.wheels: nothing in b, so the class answers: 4.')
      base()
      t.step('after', 'A value in the class is a default for all. An object can have its own.')
    })
  },
}

/* ───────────── Three kinds of methods ───────────── */

export const kinds: Algorithm = {
  id: 'pl-py-cls-kinds',
  title: 'What goes in first?',
  blurb: 'A normal method gets the object. A classmethod gets the class. A staticmethod gets nothing extra.',
  legend: { active: 'handed over', write: 'new' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: '9:05', hint: 'hour:minute' }],
  random: () => ({ s: `${rint(0, 23)}:${String(rint(0, 59)).padStart(2, '0')}` }),
  code: {},
  run: (inp) => {
    const m = String(inp.s ?? '').trim().match(/^(\d{1,2}):(\d{1,2})$/)
    const ok = m && +m[1] < 24 && +m[2] < 60
    const s = ok ? m![0] : '9:05'
    const [h, mi] = s.split(':').map(Number)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { text: s }).object('C', 'the class Time', ['…']).far('C')
      t.step('start', `We have a text, ${s}, and want a Time.`)
      S.push('from_text', {}).ref('cls', 'C').set('text', s).role('cls', 'active')
      t.step('cls', 'Time.from_text(…): no object yet, so the class itself goes in, as cls.')
      S.clear().set('h', h).set('m', mi)
      t.step('split', `The text is cut: ${h} and ${mi}.`)
      S.object('o', 'a Time', { h, m: mi })
      S.clear()
      S.givesRef('o')
      t.step('make', 'cls(h, m) is Time(h, m): now an object is made, and handed back.')
      S.pop('t').clear()
      S.ref('t', 'o')
      t.ask({ q: 'Then t.minutes(). What goes in first?', answer: 'The object t', wrong: ['The class Time', 'Nothing'], why: 'minutes is a normal method, so it gets the object as self.' })
      S.push('minutes').ref('self', 'o').role('self', 'active')
      S.gives(h * 60 + mi, 'dim')
      t.print(String(h * 60 + mi))
      t.step('self', `A normal method: self is the object, and it gives ${h} · 60 + ${mi} = ${h * 60 + mi}.`)
      S.pop().clear()
      t.step('after', 'So one class can have several ways to make an object: from numbers, from a text, from now.')
    })
  },
}

/* ───────────── Names with underscores ───────────── */

export const hidden: Algorithm = {
  id: 'pl-py-cls-hidden',
  title: 'What two underscores do',
  blurb: 'Inside a class, a name that starts with __ gets the name of the class put in front.',
  legend: { active: 'now', write: 'written', removed: 'not found' },
  inputs: [{ name: 'p', label: 'PIN', type: 'number', default: '42', min: 0, max: 9999 }],
  random: () => ({ p: String(rint(1000, 9999)) }),
  code: {},
  run: (inp) => {
    const p = num(inp.p, 42, 0, 9999)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('o', 'a Card', { _owner: '·', _Card__pin: '·' })
      S.push('__init__').ref('self', 'o')
      S.put('o', '_owner', "'Om'")
      t.step('one', 'self._owner is stored just like that. One underscore is only a request: please keep out.')
      S.clear().put('o', '_Card__pin', p)
      t.step('two', 'self.__pin is stored as _Card__pin. Python puts the name of the class in front.')
      S.pop().clear().ref('c', 'o')
      S.put('o', '_owner', "'Om'", 'active')
      t.print('Om')
      t.step('look', 'c._owner from outside: it works. Nobody stops you.')
      t.ask({ q: 'And c.__pin from outside?', answer: 'AttributeError', wrong: [String(p), 'None'], why: 'Outside the class nothing is put in front, and there is no name __pin.' })
      S.clear()
      S.put('o', '_Card__pin', p, 'dim')
      t.print('AttributeError')
      t.step('fail', 'c.__pin from outside: there is no such name in the object.')
      S.clear().put('o', '_Card__pin', p, 'active')
      t.print(String(p))
      t.step('still', `c._Card__pin gives ${p}. So it is no lock. It only avoids accidents.`)
    })
  },
}

export const algorithms: Algorithm[] = [self, lookup, kinds, hidden]
