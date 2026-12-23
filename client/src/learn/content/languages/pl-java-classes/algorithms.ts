import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Classes: two variables and one object, an object being born step by step,
 * a guard in front of a field, and one field that belongs to all.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Arrows to objects ───────────── */

export const arrows: Algorithm = {
  id: 'pl-java-cl-arrows',
  title: 'b = a copies the arrow',
  blurb: 'A variable never holds the object itself. It holds an arrow to it.',
  legend: { active: 'now', write: 'changed now' },
  inputs: [
    { name: 'x', label: 'Fill to', type: 'number', default: '10', min: 0, max: 90 },
    { name: 'k', label: 'b.drink', type: 'number', default: '3', min: 1, max: 9 },
  ],
  random: () => ({ x: String(rint(10, 60)), k: String(rint(1, 9)) }),
  code: {},
  run: (inp: Inputs) => {
    const x = num(inp.x, 10, 0, 90)
    const k = num(inp.k, 3, 1, 9)
    const left = Math.max(0, x - k)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { a: '', b: '', c: '' })
      S.object('o', 'a Cup', { ml: x }).ref('a', 'o').role('a', 'active')
      t.step('a', 'new makes a Cup. a gets the arrow to it.')
      S.clear().ref('b', 'o').role('b', 'active')
      t.step('b', 'b = a: the arrow is copied. There is still one Cup.')
      S.clear().object('p', 'a Cup', { ml: x })
      S.ref('c', 'p').role('c', 'active')
      t.step('c', 'A second new, a second Cup. It looks the same, but it is another one.')
      t.ask({ q: `b.drink(${k}) runs. How much is in a?`, answer: String(left), wrong: [...new Set([x, k])].filter((y) => y !== left).map(String).concat('nothing').slice(0, 2), why: 'a and b point to the same Cup.' })
      S.clear().put('o', 'ml', left)
      t.step('drink', `b.drink(${k}) changes the Cup b points to. That is a’s Cup too.`)
      S.clear()
      t.print(`${left} ${left} ${x}`)
      t.step('after', `a sees ${left}, b sees ${left}, c still ${x}. Three variables, two objects.`)
    })
  },
}

/* ───────────── An object is born ───────────── */

export const birth: Algorithm = {
  id: 'pl-java-cl-birth',
  title: 'Born in three steps',
  blurb: 'First every field is zero. Then the values from the class, then the constructor.',
  legend: { write: 'set now' },
  inputs: [
    { name: 'n', label: 'new Cup(…)', type: 'number', default: '30', min: 1, max: 99 },
    { name: 'm', label: 'max in the class', type: 'number', default: '50', min: 1, max: 99 },
  ],
  random: () => ({ n: String(rint(1, 99)), m: String(rint(20, 90)) }),
  code: {},
  run: (inp: Inputs) => {
    const n = num(inp.n, 30, 1, 99)
    const m = num(inp.m, 50, 1, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { a: '' })
      S.object('o', 'a Cup', { max: 0, ml: 0, name: 'null' })
      t.step('zero', 'new finds room. Every field is 0, false or null.')
      S.clear().put('o', 'max', m)
      t.step('init', `Then the values written at the fields: max is ${m}.`)
      t.ask({ q: 'What will ml be when the constructor is done?', answer: String(Math.min(n, m)), wrong: [...new Set([n > m ? n : m, 0])].filter((y) => y !== Math.min(n, m)).slice(0, 2).map(String), why: `The smaller one of ${n} and ${m}. max is set by then, so the constructor can use it.` })
      S.push('Cup', { ml: n })
      S.clear().put('o', 'ml', Math.min(n, m))
      t.step('body', `Now the constructor. this.ml is the field, ml is what came in: ${n}.`)
      S.pop()
      S.clear().ref('a', 'o').role('a', 'active')
      t.step('after', 'Only now does a get the arrow. name was never set, so it is null.')
    })
  },
}

/* ───────────── The guard ───────────── */

export const guard: Algorithm = {
  id: 'pl-java-cl-guard',
  title: 'Every change goes past the guard',
  blurb: 'balance is private. The only way to it is through a method, and the method says no.',
  legend: { active: 'asks', write: 'changed', removed: 'sent away' },
  inputs: [{ name: 'a', label: 'pay, one after the other', type: 'array', default: '30 80 20', maxLen: 4 }],
  random: () => ({ a: [rint(10, 60), rint(40, 120), rint(5, 50)].join(' ') }),
  code: {},
  run: (inp: Inputs) => {
    const a = (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]) : [30, 80, 20]).slice(0, 4)
    return trace((t) => {
      let b = 100
      const S = t.calls('s')
      S.object('o', 'an Account', { balance: b })
      t.step('start', 'balance is 100. From outside, nobody can touch it.')
      // The question is about the first one that is sent away, if there is one.
      let rest = b
      const no = a.findIndex((x) => {
        if (x <= 0 || x > rest) return true
        rest -= x
        return false
      })
      a.forEach((x, i) => {
        const ok = x > 0 && x <= b
        S.clear().push('pay', { x })
        S.role('x', ok ? 'active' : 'removed')
        if (i === Math.max(0, no)) t.ask({ q: `pay(${x}), and the balance is ${b}. What then?`, answer: ok ? `It becomes ${b - x}` : `It stays ${b}`, wrong: [ok ? `It stays ${b}` : `It becomes ${b - x}`, 'The program stops'], why: ok ? 'It is more than 0, and there is enough.' : x > 0 ? 'There is not enough, so the method says no.' : 'Paying less than 1 makes no sense, so the method says no.' })
        t.step('check', ok ? `Is ${x} above 0, and not above ${b}? Yes.` : `Is ${x} above 0, and not above ${b}? No.`)
        S.clear()
        if (ok) S.put('o', 'balance', (b -= x))
        S.gives(ok, ok ? 'done' : 'removed')
        t.step(ok ? 'pay' : 'no', ok ? `The balance is now ${b}.` : 'false goes back, and nothing has changed.')
        S.pop()
      })
      S.clear()
      t.step('after', 'However it is called, the balance never falls below 0.')
    })
  },
}

/* ───────────── static ───────────── */

export const shared: Algorithm = {
  id: 'pl-java-cl-static',
  title: 'One field for the whole class',
  blurb: 'Each ticket has its own number. made is static: there is one, and all share it.',
  legend: { active: 'changed now' },
  inputs: [{ name: 'k', label: 'Tickets', type: 'number', default: '3', min: 1, max: 5 }],
  random: () => ({ k: String(rint(2, 5)) }),
  code: {},
  run: (inp: Inputs) => {
    const k = num(inp.k, 3, 1, 5)
    return trace((t) => {
      const pad = (v: number | string) => [v, ...Array.from({ length: k - 1 }, () => '')]
      const G = t.grid('g', [pad(0), pad('')], { rowLabels: ['made', 'no'] })
      t.step('start', 'made has one place, in the class. It is there before any ticket.')
      for (let i = 1; i <= k; i++) {
        G.clear().set(0, 0, i)
        G.role(0, 0, 'active')
        t.step('count', `new Ticket(): the constructor adds 1 to the shared made. It is ${i}.`)
        G.clear().set(1, i - 1, i)
        G.role(1, i - 1, 'active')
        if (i === 1 && k > 1) t.ask({ q: 'After the next new: what will the first ticket’s no be?', answer: '1', wrong: ['2', '0'], why: 'no belongs to that one ticket. Only made is shared.' })
        t.step('no', `This ticket keeps ${i} as its own no.`)
      }
      G.clear()
      t.print(String(k))
      t.step('after', `Ticket.made is ${k}. You ask the class for it, not one of the tickets.`)
    })
  },
}

export const algorithms: Algorithm[] = [arrows, birth, guard, shared]
