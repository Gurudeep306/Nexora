import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, typed, whole } from '../own'
import { stories } from './stories'

/*
 * Classes: a field for each object and a method for all, the order in which
 * constructors run, a method that calls the one above it, and what only the
 * class itself can see.
 */

/* ───────────── Fields and methods ───────────── */

export const fields: Algorithm = {
  id: 'pl-js-cls-fields',
  title: 'Two counters, one method',
  blurb: 'Fields go into each new object. Methods go into the prototype, once.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'n starts at', type: 'number', default: '0', min: 0, max: 99 }],
  random: () => ({ n: String(rint(1, 50)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 0, 99)
    return trace(
      (t) => {
        const S = t.calls('s')
        S.object('p', 'Counter.prototype', { up: 'ƒ' }).far('p').put('p', 'up', 'ƒ', 'active')
        t.step('up', 'The class puts its method into Counter.prototype. No counter exists yet.')
        S.clear()
        S.object('a', 'a', { n, proto: '' }).aim('a', 'proto', 'p', null).put('a', 'n', n, 'active')
        t.step('a', `new makes an object, and the line n = ${n} runs for it.`)
        S.clear()
        S.object('b', 'b', { n, proto: '' }).aim('b', 'proto', 'p', null).put('b', 'n', n, 'active')
        t.step('b', 'It runs again for b. So each counter has its own n.')
        S.clear()
        t.ask({ q: 'a.up() runs. What are a.n and b.n then?', answer: `${n + 1} and ${n}`, wrong: [`${n + 1} and ${n + 1}`, `${n} and ${n}`], why: 'this is a, so only the n of a goes up.' })
        S.put('a', 'n', n + 1, 'active')
        t.step('call', 'One method for both. this tells it whose n to change.')
        S.clear()
        t.print(`${n + 1} ${n} true`)
        t.step('after', 'a.up and b.up are the very same function.')
      },
      { snug: true },
    )
  },
}

/* ───────────── extends and super() ───────────── */

export const built: Algorithm = {
  id: 'pl-js-cls-super',
  title: 'The upper class goes first',
  blurb: 'A Dog begins as an Animal. super() is the moment when it comes into being.',
  legend: { active: 'now' },
  inputs: [{ name: 'w', label: 'Name', type: 'string', default: 'Rex', hint: 'up to 5 letters' }],
  random: () => ({ w: ['Rex', 'Moti', 'Bruno', 'Tiger'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const w = typed(inp.w, /^[A-Za-z]{1,5}$/, 'Type a name of up to 5 letters.')
    const name = `"${w}"`
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('Dog', { this: '', name })
        t.step('call', 'new calls the constructor of Dog. There is no object yet: this is empty.')
        t.ask({ q: 'Who makes the object?', answer: 'Animal', wrong: ['Dog'], why: 'The upper class goes first. Dog adds its part afterwards.' })
        S.push('Animal', { this: '', name }).object('d', 'the dog', { name: '' }).ref('this', 'd').role('this', 'active')
        t.step('super', 'super(name) calls the constructor of Animal. Here the object is made.')
        S.clear()
        S.put('d', 'name', name, 'active')
        t.step('base', `Animal does its part: name is ${name}.`)
        S.pop().clear()
        S.ref('this', 'd').role('this', 'active')
        t.step('super', 'Back in Dog. From now on, this is the dog.')
        S.clear()
        S.object('d', 'the dog', { name, legs: 4 }).put('d', 'legs', 4, 'active')
        t.step('own', 'Now Dog adds its own part.')
        S.clear()
        t.print(`${w} 4`)
        t.step('after', 'One object, filled by two constructors, from the top down.')
      },
      { snug: true },
    )
  },
}

/* ───────────── Overriding ───────────── */

export const over: Algorithm = {
  id: 'pl-js-cls-override',
  title: 'Which hi() runs?',
  blurb: 'The search begins at the object and takes the first one it meets.',
  legend: { active: 'now' },
  inputs: [{ name: 'c', label: 'Class', type: 'string', default: 'Dog', hint: 'Dog or Cat' }],
  random: () => ({ c: ['Dog', 'Cat'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const c = oneOf(inp.c, ['Dog', 'Cat'])
    const dog = c === 'Dog'
    return trace(
      (t) => {
        const S = t.calls('s')
        S.object('x', 'x', { proto: '' }).object('k', `${c}.prototype`, dog ? { hi: 'ƒ', proto: '' } : { proto: '' }).object('m', 'Animal.prototype', { hi: 'ƒ' })
        S.aim('x', 'proto', 'k', null).aim('k', 'proto', 'm', null)
        t.step('new', dog ? 'x is a Dog. Behind it stands Dog.prototype, and behind that Animal.prototype.' : 'x is a Cat. Cat.prototype is empty: the class has no method.')
        t.ask({ q: 'x.hi(): what will it say?', answer: dog ? 'Hi, woof' : 'Hi', wrong: dog ? ['Hi', 'woof'] : ['Nothing', 'Hi, woof'], why: dog ? 'Dog calls the hi of Animal and adds to it.' : 'Cat has no hi, so the one of Animal runs.' })
        if (dog) {
          S.put('k', 'hi', 'ƒ', 'active')
          t.step('new', 'The first hi on the way is the one in Dog.prototype. It runs.')
          S.clear()
          S.put('m', 'hi', 'ƒ', 'active')
          t.step('base', 'super.hi() goes one class up and calls the hi there. It gives "Hi".')
          S.clear()
          S.put('k', 'hi', 'ƒ', 'active')
          t.step('sub', 'Back in Dog: ", woof" is added.')
        } else {
          S.aim('k', 'proto', 'm', 'active')
          t.step('new', 'No hi in Cat.prototype. Go on.')
          S.clear()
          S.put('m', 'hi', 'ƒ', 'active')
          t.step('base', 'Animal.prototype has one. It runs and gives "Hi".')
        }
        S.clear()
        t.print(dog ? 'Hi, woof' : 'Hi')
        t.step('after', dog ? 'super.hi() lets you add to a method instead of writing it all again.' : 'What a class does not write itself, it gets from above.')
      },
      { snug: true },
    )
  },
}

/* ───────────── Private and static ───────────── */

export const hidden: Algorithm = {
  id: 'pl-js-cls-private',
  title: 'One for the class, one behind a lock',
  blurb: 'static belongs to the class itself. # can be read only inside the class.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'Size of a', type: 'number', default: '200', min: 1, max: 999 }],
  random: () => ({ n: String(rint(10, 90) * 10) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 1, 999)
    return trace(
      (t) => {
        const G = t.grid('g', [[0, ''], ['', ''], ['', '']], { rowLabels: ['Cup', 'a', 'b'], colLabels: ['made', '#size'], dense: true })
        G.role(0, 0, 'active')
        t.step('static', 'made lies in the class itself, not in the cups. It is there once.')
        ;[n, 50].forEach((size, i) => {
          G.clear()
          G.set(i + 1, 1, size)
          G.role(i + 1, 1, 'active')
          t.step('fill', `Cup ${'ab'[i]} gets its own #size: ${size}.`)
          G.clear()
          G.set(0, 0, i + 1)
          G.role(0, 0, 'active')
          t.step('count', `And the class counts: ${i + 1}.`)
        })
        G.clear()
        t.ask({ q: 'Outside the class: what does a.size give?', answer: 'undefined', wrong: [String(n), 'An error'], why: 'There is no field size. The # belongs to the name.' })
        G.role(1, 1, 'active')
        t.step('half', 'a.half may read #size, because it is written inside the class.')
        G.clear()
        t.print(`2 ${n / 2} undefined`)
        t.step('after', 'Writing a.#size out here would not even start: a SyntaxError.')
      },
      { snug: true },
    )
  },
}

export const algorithms: Algorithm[] = [...stories, fields, built, over, hidden]
