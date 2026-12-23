import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Inheritance: the way up to a method, what super() does, the order with two
 * parents, and an object that has another one inside instead.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── The way up ───────────── */

export const up: Algorithm = {
  id: 'pl-py-inh-up',
  title: 'Up, until somebody has it',
  blurb: 'A method is looked for in the class of the object, then in the parent, then further up.',
  legend: { active: 'looked at now', found: 'found', dim: 'not here' },
  inputs: [{ name: 'm', label: 'Method', type: 'text', default: 'sleep', hint: 'bark, eat, sleep or fly' }],
  random: () => ({ m: ['bark', 'eat', 'sleep', 'fly'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const all = ['bark', 'eat', 'sleep', 'fly']
    const got = String(inp.m ?? '').trim().toLowerCase()
    const m = all.includes(got) ? got : 'sleep'
    const cls = [
      { n: 'Dog', has: ['bark', 'eat'] },
      { n: 'Animal', has: ['eat', 'sleep'] },
      { n: 'object', has: ['__repr__', '…'] },
    ]
    const at = cls.findIndex((c) => c.has.includes(m))
    return trace((t) => {
      const G = t.grid('g', cls.map((c) => [...c.has]), { rowLabels: cls.map((c) => c.n), label: 'methods of each class' })
      t.step('start', 'Dog is made from Animal. Animal is made from object, as every class is.')
      t.ask({ q: `d is a Dog. Who answers d.${m}()?`, answer: at < 0 ? 'Nobody' : cls[at].n, wrong: at < 0 ? ['Animal', 'object'] : [at === 0 ? 'Animal' : 'Dog', 'Nobody'], why: at < 0 ? 'None of the three has it.' : 'The first class on the way up that has it wins.' })
      const seen: [number, number][] = []
      const stop = at < 0 ? 2 : at
      for (let i = 0; i <= stop; i++) {
        G.clear()
        seen.forEach(([r, c]) => G.role(r, c, 'dim'))
        if (i === at) {
          G.role(i, cls[i].has.indexOf(m), 'found')
          t.step('found', `${cls[i].n} has ${m}. The search ends here${m === 'eat' ? ', and the eat of Animal is never reached' : ''}.`)
        } else {
          G.role(i, 0, 'active')
          t.step('look', `${cls[i].n} has no ${m}. One class further up.`)
          seen.push([i, 0], [i, 1])
        }
      }
      G.clear()
      t.print(at < 0 ? 'AttributeError' : `${cls[at].n}: ${m}`)
      t.step('after', at < 0 ? 'The top is reached: AttributeError.' : 'self is still the same dog, wherever the method was found.')
    })
  },
}

/* ───────────── super() ───────────── */

export const sup: Algorithm = {
  id: 'pl-py-inh-super',
  title: 'Let the parent do its part',
  blurb: 'super().__init__ runs the parent’s __init__ on the same object.',
  legend: { active: 'now', write: 'written' },
  inputs: [
    { name: 'n', label: 'Name', type: 'string', default: 'Asha', hint: 'up to 6 letters' },
    { name: 's', label: 'Subject', type: 'string', default: 'maths', hint: 'up to 7 letters' },
  ],
  random: () => ({ n: ['Asha', 'Ravi', 'Zoya'][rint(0, 2)], s: ['maths', 'physics', 'art'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const n = String(inp.n ?? '').replace(/[^a-z]/gi, '').slice(0, 6) || 'Asha'
    const s = String(inp.s ?? '').replace(/[^a-z]/gi, '').slice(0, 7) || 'maths'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('o', 'a Teacher', { name: '·', subject: '·' })
      S.push('Teacher.__init__').ref('self', 'o').role('self', 'active')
      t.step('call', 'Teacher(…) makes one object and calls the __init__ of Teacher.')
      S.clear()
      t.ask({ q: 'super().__init__(name): how many objects are there now?', answer: 'Still one', wrong: ['Two', 'None'], why: 'The parent works on the same self. No second object is made.' })
      S.push('Person.__init__').ref('self', 'o').role('self', 'active')
      t.step('super', 'super() finds the __init__ of the parent. self is the same object.')
      S.clear().put('o', 'name', n)
      t.step('parent', `Person takes care of the name: ${n}.`)
      S.pop().clear()
      S.put('o', 'subject', s)
      t.step('own', `Back in Teacher, which adds what is its own: ${s}.`)
      S.pop().clear()
      S.ref('t', 'o')
      t.step('after', 'One object, filled by two __init__ methods.')
    })
  },
}

/* ───────────── Two parents ───────────── */

export const mro: Algorithm = {
  id: 'pl-py-inh-mro',
  title: 'Two parents, one line',
  blurb: 'Python puts all the classes in one line. super() means the next one in that line.',
  legend: { active: 'runs now', done: 'has called super()', compare: 'next in line' },
  inputs: [{ name: 'c', label: 'Start with', type: 'text', default: 'D', hint: 'D, B or C' }],
  random: () => ({ c: ['D', 'D', 'B', 'C'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const got = String(inp.c ?? '').trim().toUpperCase()
    const c = got === 'B' || got === 'C' ? got : 'D'
    const line = c === 'D' ? ['D', 'B', 'C', 'A'] : [c, 'A']
    return trace((t) => {
      const A = t.array('m', line, { label: `${c}.__mro__`, index: false })
      const P = t.array('p', [], { label: 'printed', index: false, capacity: line.length })
      t.step('start', c === 'D' ? 'D has two parents, B and C. Both come from A.' : `${c} has one parent, A.`)
      t.step('line', `The line: ${line.join(', ')}. A child always stands before its parents.`)
      line.forEach((x, i) => {
        A.clear()
        P.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.role(i, 'active')
        if (i + 1 < line.length) A.role(i + 1, 'compare')
        P.push(x)
        if (i === 1 && c === 'D') t.ask({ q: 'We are in B. Its parent is A. Where does super() go?', answer: 'To C', wrong: ['To A', 'Back to D'], why: 'super() means the next in the line of this object, and that is C.' })
        else if (i === 0 && c !== 'D') t.ask({ q: `Where does super() in ${c} go for this object?`, answer: 'To A', wrong: ['To D', 'To object'], why: `In the line of ${c}, A comes next.` })
        t.step('run', i + 1 < line.length ? `${x} prints its letter. super() goes on to ${line[i + 1]}.` : 'A is the last one with this method, so it does not call super().')
      })
      A.clear()
      P.clear()
      t.print(line.join(' '))
      t.step('after', 'Each class had its turn exactly once, A too.')
    })
  },
}

/* ───────────── Is a, or has a? ───────────── */

export const has: Algorithm = {
  id: 'pl-py-inh-has',
  title: 'Has a, not is a',
  blurb: 'A car is not an engine. It has one, and passes the work on to it.',
  legend: { active: 'works now', write: 'changed' },
  inputs: [{ name: 'k', label: 'Power', type: 'number', default: '75', min: 10, max: 500 }],
  random: () => ({ k: String(rint(4, 20) * 10) }),
  code: {},
  run: (inp) => {
    const k = num(inp.k, 75, 10, 500)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('e', 'an Engine', { kw: k, on: 'False' })
      S.ref('e', 'e')
      t.step('engine', `An engine with ${k} kW. It can start by itself.`)
      S.object('c', 'a Car', { engine: '·' }).aim('c', 'engine', 'e').clear()
      S.ref('c', 'c')
      t.step('car', 'The car gets the engine and keeps it in self.engine.')
      S.push('Car.start').ref('self', 'c').role('self', 'active')
      t.step('start', 'c.start(): self is the car.')
      t.ask({ q: 'Next is self.engine.start(). What is self in there?', answer: 'The engine', wrong: ['The car', 'Both'], why: 'What stands before the last dot goes in: self.engine.' })
      S.clear()
      S.push('Engine.start').ref('self', 'e').put('e', 'on', 'True')
      t.step('pass', 'The car passes the work on. In here, self is the engine.')
      S.pop()
      S.pop().clear()
      S.put('c', 'engine', 'Motor(150)')
      t.step('swap', 'And tomorrow another one can go in. The class Car stays as it is.')
    })
  },
}

export const algorithms: Algorithm[] = [up, sup, mro, has]
