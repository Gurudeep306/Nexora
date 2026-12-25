import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * defer, panic and recover: calls that wait on a pile, arguments that are
 * read at once, a panic on its way down, and the one place to catch it.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── The pile ───────────── */

export const order: Algorithm = {
  id: 'pl-go-de-order',
  title: 'The last one goes first',
  blurb: 'defer puts a call on a pile. When the function ends, the pile is worked off from the top.',
  legend: { write: 'just put there' },
  inputs: [{ name: 'w', label: 'Three words', type: 'string', default: 'open read lock', hint: 'up to 6 letters each' }],
  random: () => ({ w: pick(['open read lock', 'a b c', 'one two three', 'tea egg oil']) }),
  code: {},
  run: (inp) => {
    const ws = typed(inp.w, /^[a-z]{1,6}( [a-z]{1,6}){2}$/i, 'Type three words with one space between, up to 6 letters each.').split(' ')
    return trace((t) => {
      const S = t.stack('s', 'the pile')
      const O = t.array('o', ['end'], { label: 'printed', index: false, capacity: 4 })
      O.remove(0)
      t.step('start', 'The pile is empty. Nothing is printed yet.')
      ws.forEach((w, i) => {
        S.clear()
        S.push(w)
        S.role(i, 'write')
        t.step('defer', `defer does not print ${w}. It puts the call on the pile.`)
      })
      S.clear()
      O.push('end')
      t.print('end')
      t.step('end', 'The last line of the function runs as usual.')
      t.ask({ q: 'Now the function ends. What is printed next?', answer: ws[2], wrong: [ws[0], 'nothing more'], why: 'The pile is worked off from the top.' })
      ;[...ws].reverse().forEach((w, i) => {
        S.pop()
        O.push(w)
        t.print(w)
        t.step('out', i ? `Then ${w}.` : `On the way out, the top of the pile comes first: ${w}.`)
      })
      t.step('after', 'What was opened last is closed first. That is nearly always what you want.')
    }, { snug: true })
  },
}

/* ───────────── When are the arguments read? ───────────── */

export const args: Algorithm = {
  id: 'pl-go-de-args',
  title: 'Now, or at the end?',
  blurb: 'defer reads the arguments at once. A function without arguments looks at x only when it runs.',
  legend: { active: 'read now', write: 'changed' },
  inputs: [{ name: 'x', label: 'x', type: 'number', default: '1', min: 0, max: 99 }],
  random: () => ({ x: String(rint(0, 50)) }),
  code: {},
  run: (inp) => {
    const x = whole(inp.x, 0, 99)
    const y = x + 10
    return trace((t) => {
      const X = t.array('x', [x], { label: 'x', index: false })
      const P = t.grid('p', [[''], ['']], { rowLabels: ['func', 'Println'], colLabels: ['on the pile'] })
      t.step('start', `x is ${x}.`)
      P.set(1, 0, x)
      P.role(1, 0, 'active')
      t.step('one', `The first defer reads its argument now: ${x}. This number lies on the pile.`)
      P.clear().set(0, 0, 'look at x')
      P.role(0, 0, 'active')
      t.step('two', 'The second one is a function with no arguments. It only knows where x is.')
      P.clear()
      X.set(0, y)
      X.role(0, 'write')
      t.step('change', `x becomes ${y}. The pile does not change.`)
      t.ask({ q: 'The function ends. What does func, the upper one, print?', answer: String(y), wrong: [String(x), 'nothing'], why: 'It looks at x only now.' })
      X.clear().role(0, 'active')
      P.set(0, 0, y)
      t.print(String(y))
      t.step('outf', `func was put there last, so it runs first. It looks at x now: ${y}.`)
      X.clear()
      P.role(1, 0, 'active')
      t.print(String(x))
      t.step('outp', `Println prints the number it got at the beginning: ${x}.`)
      P.clear()
      t.step('after', 'Do you want the value at the end? Then defer a func() { … }().')
    }, { snug: true })
  },
}

/* ───────────── A panic on its way down ───────────── */

export const panic: Algorithm = {
  id: 'pl-go-de-panic',
  title: 'One floor after the other',
  blurb: 'A panic ends the function, runs its deferred calls, and goes on in the caller.',
  legend: { active: 'comes back', removed: 'the panic' },
  inputs: [{ name: 'i', label: 'Place', type: 'number', default: '5', min: 0, max: 9, hint: 'shelf has places 0 to 2' }],
  random: () => ({ i: String(pick([5, 1, 3, 2])) }),
  code: {},
  run: (inp) => {
    const i = whole(inp.i, 0, 9)
    const shelf = ['tea', 'egg', 'oil']
    const ok = i < 3
    return trace((t) => {
      const S = t.calls('c')
      S.push('main')
      t.step('start', 'The shelf holds tea, egg and oil. main calls visit.')
      S.push('visit', { door: 'open' })
      t.step('visit', 'visit has deferred “door closed”. It waits.')
      S.push('take', { i })
      t.step('take', `take wants shelf[${i}].`)
      t.ask({ q: `What does shelf[${i}] do?`, answer: ok ? `it gives ${shelf[i]}` : 'it panics', wrong: ok ? ['it panics', 'it gives nil'] : ['it gives ""', 'it gives the last one'], why: ok ? 'Place ' + i + ' is there.' : 'The places are 0 to 2. Go checks every index.' })
      if (ok) {
        S.gives(shelf[i])
        t.step('look', `Place ${i} is there: ${shelf[i]}.`)
        S.pop('x')
        t.print(shelf[i])
        t.step('print', 'visit goes on with its next line and prints it.')
        S.clear().set('door', 'closed')
        t.print('door closed')
        t.step('def', 'visit ends, so the deferred call runs.')
        S.pop()
        t.step('after', 'Now try place 5.')
      } else {
        S.role('i', 'removed')
        t.step('look', `There is no place ${i}: panic. take ends at once, in the middle of the line.`)
        S.pop().clear()
        S.gives('panic', 'removed')
        t.step('down', 'The panic comes out in visit. Its next line, Println(x), never runs.')
        S.clear()
        S.gives('panic', 'removed').set('door', 'closed')
        t.print('door closed')
        t.step('def', 'But the deferred call does run. The door is closed.')
        S.pop().gives('panic', 'removed')
        t.step('main', 'main has nothing to stop it. The program ends with the message and the way it came.')
      }
    }, { snug: true })
  },
}

/* ───────────── Catch it ───────────── */

export const recover: Algorithm = {
  id: 'pl-go-de-recover',
  title: 'Turn a panic into an error',
  blurb: 'A deferred function can ask recover() whether there is a panic, and stop it there.',
  legend: { active: 'comes back', removed: 'the panic', write: 'set by the deferred function' },
  inputs: [{ name: 'n', label: 'Share between', type: 'number', default: '0', min: 0, max: 9 }],
  random: () => ({ n: String(pick([0, 0, 2, 3])) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 0, 9)
    const bad = n === 0
    return trace((t) => {
      const S = t.calls('c')
      S.push('main')
      t.step('start', '12 sweets are to be shared.')
      S.push('share', { each: 0, err: 'nil' })
      t.step('call', 'share names its results: each and err. They begin as 0 and nil.')
      if (bad) {
        S.gives('panic', 'removed')
        t.step('run', '12 / 0 cannot be done: panic. share stops here, and its deferred function runs.')
        t.ask({ q: 'recover() stops the panic. Where does the program go on?', answer: 'in main, after the call', wrong: ['after 12 / n', 'nowhere, it ends'], why: 'share is over in any case. It only ends in the normal way now.' })
        S.clear().set('err', 'no one there').role('err', 'write').gives('ends well', 'done')
        t.step('catch', 'recover() is not nil, so there was a panic. The function writes into err.')
        S.pop().clear().set('err', 'no one there')
        t.print('0 no one there')
      } else {
        S.set('each', Math.floor(12 / n))
        t.step('run', `12 / ${n} is ${Math.floor(12 / n)}. No panic.`)
        t.ask({ q: 'Does the deferred function run, too?', answer: 'yes, and recover() gives nil', wrong: ['no, only after a panic', 'yes, and err is set'], why: 'A deferred call runs at every end of the function.' })
        t.step('catch', 'It runs, but recover() is nil. There is nothing to do.')
        S.pop().set('each', Math.floor(12 / n))
        t.print(`${Math.floor(12 / n)} <nil>`)
      }
      S.clear()
      t.step('after', bad ? 'main got an ordinary error. The program goes on.' : 'Now share between 0.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, order, args, panic, recover]
