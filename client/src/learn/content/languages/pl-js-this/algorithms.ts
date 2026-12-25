import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, whole } from '../own'
import { stories } from './stories'

/*
 * this: decided by the call, not by the place where the function was written.
 * A method, a method taken out of its object, an arrow function, call and bind.
 */

/* ───────────── The object before the dot ───────────── */

export const dot: Algorithm = {
  id: 'pl-js-this-dot',
  title: 'One function, two objects',
  blurb: 'this is filled in at each call: with the object before the dot.',
  legend: { active: 'now' },
  inputs: [{ name: 'w', label: 'Call', type: 'string', default: 'b.hi()', hint: 'a.hi() or b.hi()' }],
  random: () => ({ w: ['a.hi()', 'b.hi()'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const w = oneOf(inp.w, ['a.hi()', 'b.hi()'])
    const who = w[0]
    const name = who === 'a' ? 'Ila' : 'Om'
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('a', 'object', { name: '"Ila"', hi: '' }).object('b', 'object', { name: '"Om"', hi: '' }).object('f', 'hi', ['ƒ']).far('f')
        S.aim('a', 'hi', 'f', null).aim('b', 'hi', 'f', null).ref('a', 'a').ref('b', 'b')
        t.step('start', 'There is one function hi. Both objects have an arrow to it.')
        t.ask({ q: `${w} is called. Whose name will it say?`, answer: name, wrong: [who === 'a' ? 'Om' : 'Ila'], why: `${who} stands before the dot.` })
        S.push('hi', { this: '' }).ref('this', who).role('this', 'active')
        t.step('call', `The call fills in this: ${who} stands before the dot.`)
        S.clear()
        S.gives(`"I am ${name}"`)
        t.step('run', `So this.name is "${name}".`)
        S.clear()
        t.print(`I am ${name}`)
        t.step('call', 'The text is printed. The next call gets a this of its own.')
      },
      { snug: true },
    )
  },
}

/* ───────────── Taken out of its object ───────────── */

export const lost: Algorithm = {
  id: 'pl-js-this-lost',
  title: 'The function, without its object',
  blurb: 'A method can be put into a variable. The object does not come along.',
  legend: { active: 'now' },
  inputs: [{ name: 'c', label: 'Call', type: 'string', default: 'f()', hint: 'f() or box.show()' }],
  random: () => ({ c: ['f()', 'box.show()'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const c = oneOf(inp.c, ['f()', 'box.show()'])
    const bare = c === 'f()'
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('b', 'an object', { n: 5, show: '' }).object('g', 'show', ['ƒ']).far('g').aim('b', 'show', 'g', null).ref('box', 'b')
        t.step('start', 'An object with a number and a method.')
        S.ref('f', 'g').role('f', 'active')
        t.step('take', 'No round brackets, so nothing runs. f is one more arrow to the same function.')
        S.clear()
        t.ask({ q: `Now ${c} is called. What will this be?`, answer: bare ? 'undefined' : 'box', wrong: [bare ? 'box' : 'undefined', 'The function itself'], why: bare ? 'No dot, no object. Where the function came from is forgotten.' : 'box stands before the dot.' })
        S.push('show', { this: bare ? 'undefined' : '' })
        if (!bare) S.ref('this', 'b')
        S.role('this', 'active')
        t.step('call', bare ? 'Nothing stands before the call. So this is undefined.' : 'box stands before the dot, so this is box.')
        S.clear()
        S.gives(bare ? '"lost"' : 5)
        t.step('run', bare ? 'undefined has no n. Without the question mark, this would be an error.' : 'this.n is 5.')
        S.clear()
        t.print(bare ? 'lost' : '5')
        t.step('call', bare ? 'This is what happens when you hand a method to somebody else, such as setTimeout.' : 'Now call it as f(). It is the very same function.')
      },
      { snug: true },
    )
  },
}

/* ───────────── Arrow functions ───────────── */

export const arrow: Algorithm = {
  id: 'pl-js-this-arrow',
  title: 'An arrow function looks outside',
  blurb: 'It has no this of its own. It uses the one of the function around it.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'tax', type: 'number', default: '5', min: 0, max: 99 }],
  random: () => ({ n: String(rint(1, 40)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 0, 99)
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('s', 'shop', { tax: n, show: 'ƒ' }).ref('shop', 's')
        t.step('start', 'A shop with a tax and a method.')
        S.push('show', { this: '' }).ref('this', 's').role('this', 'active')
        t.step('call', 'shop.show(): shop stands before the dot, so this is shop.')
        S.clear()
        t.ask({ q: 'a() has no dot. What is this.tax?', answer: `shop.tax: ${n}`, wrong: ['An error', 'Nothing: 0'].map((x) => (x === 'Nothing: 0' && n === 0 ? 'Nothing' : x)), why: 'a is an arrow function.' })
        S.push('a').gives(n)
        t.step('arrow', 'It gets no this of its own, and uses the one of show.')
        S.pop().clear()
        S.push('b', { this: 'undefined' }).gives('false')
        t.step('plain', 'A plain function gets its own this. Without a dot, that is undefined.')
        S.pop().clear()
        t.print(`${n} false`)
        t.step('print', 'For a small function inside a method, take an arrow function.')
      },
      { snug: true },
    )
  },
}

/* ───────────── call and bind ───────────── */

const CALLS = ['who.call(b, "!")', 'g("!")', 'g.call(b, "!")'] as const

export const tied: Algorithm = {
  id: 'pl-js-this-bind',
  title: 'You say what this is',
  blurb: 'call sets it for one call. bind ties it for good.',
  legend: { active: 'now' },
  inputs: [{ name: 'c', label: 'Call', type: 'string', default: 'who.call(b, "!")', hint: 'or g("!"), or g.call(b, "!")' }],
  random: () => ({ c: CALLS[rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const c = oneOf(inp.c, CALLS)
    const k = CALLS.indexOf(c)
    const name = k ? 'Ila' : 'Om'
    return trace(
      (t) => {
        const S = t.calls('s')
        S.push('main').object('a', 'a', { name: '"Ila"' }).object('b', 'b', { name: '"Om"' })
        t.step('start', 'A function and two objects.')
        S.object('g', 'a function', { this: 'a', runs: 'who' }).put('g', 'this', 'a', 'active').ref('g', 'g')
        t.step('bind', 'bind calls nothing. It gives a new function, with a tied to it.')
        S.clear()
        t.ask({ q: `${c}: whose name?`, answer: name, wrong: [k ? 'Om' : 'Ila'], why: ['The first argument of call is this.', 'g has a tied to it.', 'What bind has tied, call cannot change.'][k] })
        S.push('who', { this: '' }).ref('this', k ? 'a' : 'b').role('this', 'active').set('x', '"!"')
        t.step('call', ['call runs who at once, with b as this.', 'g runs who, with a as this, whatever stands before the call.', 'call offers b, but g ignores it. a is tied to g for good.'][k])
        S.clear()
        S.gives(`"${name}!"`)
        t.step('run', `this.name is "${name}".`)
        S.clear()
        t.print(`${name}!`)
        t.step('call', ['For one call with another this: call.', 'To hand a method on without losing its object: bind.', 'Tied once, tied for ever. bind again would not help either.'][k])
      },
      { snug: true },
    )
  },
}

export const algorithms: Algorithm[] = [...stories, dot, lost, arrow, tied]
