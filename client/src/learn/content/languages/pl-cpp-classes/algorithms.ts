import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Classes: a call finds its object through this, a constructor fills raw
 * memory in the order of the members, a class guards its own rule, and one
 * static value is shared by all objects.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Two objects, one function ───────────── */

export const self: Algorithm = {
  id: 'pl-cpp-cla-this',
  title: 'Two objects, one function',
  blurb: 'The code of add exists once. Each call brings along the address of the object it works on.',
  legend: { active: 'used now', write: 'changed' },
  inputs: [
    { name: 'x', label: 'a.add', type: 'number', default: '50', min: 1, max: 999 },
    { name: 'y', label: 'b.add', type: 'number', default: '20', min: 1, max: 999 },
  ],
  random: () => ({ x: String(rint(1, 90)), y: String(rint(1, 90)) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 50, 1, 999)
    const y = num(inp.y, 20, 1, 999)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      const bal: Record<string, number> = { a: 100, b: 100 }
      S.object('a', 'a, an Account', { owner: 'Asha', balance: 100 })
      S.object('b', 'b, an Account', { owner: 'Ravi', balance: 100 })
      t.step('make', 'Two objects. Each has its own owner and its own balance.')
      for (const [o, v] of [['a', x], ['b', y]] as const) {
        S.clear()
        S.push('add', { amount: v }).ref('this', o).role('this', 'active')
        t.step(`call-${o}`, `${o}.add(${v}): the call gets the amount and, hidden, the address of ${o}. Its name is this.`)
        if (o === 'a') t.ask({ q: 'Now `balance += amount`. Whose balance grows?', answer: 'Only a’s', wrong: ['Both', 'Only b’s'], why: 'Inside add, balance means this->balance.' })
        S.clear()
        bal[o] += v
        S.put(o, 'balance', bal[o])
        t.step('body', `balance means the balance of ${o}. It is ${bal[o]} now.`)
        S.pop()
      }
      S.clear()
      t.print(`${bal.a} ${bal.b}`)
      t.step('after', 'One function, and two objects that never mix.')
    }, { snug: true })
  },
}

/* ───────────── The constructor fills the memory ───────────── */

export const build: Algorithm = {
  id: 'pl-cpp-cla-build',
  title: 'From raw memory to an object',
  blurb: 'The list after the colon fills the members, in the order in which the class names them.',
  legend: { active: 'read', write: 'filled now' },
  inputs: [{ name: 'n', label: 'Seconds', type: 'number', default: '200', min: 0, max: 5999 }],
  random: () => ({ n: String(rint(30, 900)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 200, 0, 5999)
    const m = Math.floor(n / 60)
    const s = n % 60
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      t.step('start', `main wants a Timer for ${n} seconds.`)
      S.object('o', 't, a Timer', { min: '?', sec: '?' })
      S.push('Timer', { total: n }).ref('this', 'o')
      t.step('memory', 'First there is only room for the object. Whatever was in that memory before is still there.')
      S.role('total', 'active')
      t.ask({ q: 'Now the list runs. What does min become?', answer: String(m), wrong: [String(s), String(n)], why: `${n} / 60 with whole numbers is ${m}.` })
      S.clear().put('o', 'min', m)
      t.step('min', `min is the first member in the class, so it is filled first: ${n} / 60 is ${m}.`)
      S.clear().put('o', 'sec', s)
      t.step('sec', `Then sec: ${n} % 60 is ${s}.`)
      S.clear()
      t.step('body', 'Now the body between the braces runs. Here it is empty. All members have a value already.')
      S.pop()
      t.print(`${m}:${String(s).padStart(2, '0')}`)
      t.step('after', 'The constructor is over. Nobody ever saw a half-made Timer.')
    }, { snug: true })
  },
}

/* ───────────── The class guards its rule ───────────── */

export const guard: Algorithm = {
  id: 'pl-cpp-cla-guard',
  title: 'One door, and a guard at it',
  blurb: 'The balance may never fall below 0. It is private, so every change has to go through take.',
  legend: { active: 'checked', write: 'changed', removed: 'refused' },
  inputs: [{ name: 'a', label: 'Take these', type: 'array', default: '30 80 70', maxLen: 4 }],
  random: () => ({ a: [rint(10, 60), rint(30, 90), rint(10, 60)].join(' ') }),
  code: {},
  run: (inp) => {
    const a = (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]) : [30, 80, 70]).slice(0, 4)
    return trace((t) => {
      const S = t.calls('s')
      let bal = 100
      S.push('main')
      S.object('o', 'wallet', { 'balance (private)': bal })
      t.step('start', 'The wallet holds 100. Its rule: never below 0.')
      a.forEach((x, i) => {
        S.clear()
        S.push('take', { amount: x }).role('amount', 'active')
        const ok = x >= 0 && x <= bal
        if (i === Math.min(1, a.length - 1)) t.ask({ q: `take(${x}) with ${bal} left. What is left then?`, answer: String(ok ? bal - x : bal), wrong: [String(ok ? bal : bal - x), '0'].filter((w) => w !== String(ok ? bal - x : bal)).concat('100').filter((w, k, l) => l.indexOf(w) === k && w !== String(ok ? bal - x : bal)), why: ok ? 'There is enough, so it is taken.' : 'take refuses, and the balance stays as it was.' })
        t.step('check', x < 0 ? `Is ${x} below 0? Yes.` : `Is ${x} below 0, or more than ${bal}? ${ok ? 'No.' : 'Yes.'}`)
        S.clear()
        if (ok) {
          bal -= x
          S.put('o', 0, bal).gives(true, 'done')
          t.step('take', `Take it. ${bal} ${bal === 1 ? 'is' : 'are'} left, and true goes back.`)
        } else {
          S.gives(false, 'removed')
          t.step('refuse', 'Refused: false goes back, and nothing has changed.')
        }
        S.pop()
      })
      S.clear()
      t.print(String(bal))
      t.step('after', `The rule still holds, and it always will: no other code can reach the balance.`)
    }, { snug: true })
  },
}

/* ───────────── One value for the whole class ───────────── */

export const shared: Algorithm = {
  id: 'pl-cpp-cla-static',
  title: 'One counter for all tickets',
  blurb: 'Each ticket has its own number. The counter that hands them out is static: it belongs to the class.',
  legend: { active: 'used', write: 'changed' },
  inputs: [{ name: 'n', label: 'Tickets', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ n: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 3, 1, 4)
    return trace((t) => {
      const S = t.calls('s')
      S.object('c', 'Ticket::next, one for the class', [1])
      t.step('start', 'There is no ticket yet. The static counter exists already.')
      for (let i = 1; i <= n; i++) {
        const o = `t${i}`
        S.clear()
        S.object(o, `ticket ${'abcd'[i - 1]}`, { number: i }).put(o, 0, i).far(o)
        t.step('make', `Ticket ${'abcd'[i - 1]} takes the number ${i} for itself.`)
        if (i === 1) t.ask({ q: 'How many counters are there after four tickets?', answer: '1', wrong: ['4', '5'], why: 'static: one for the class, however many objects there are.' })
        S.clear().put('c', 0, i + 1)
        t.step('count', `The shared counter goes on to ${i + 1}.`)
      }
      S.clear()
      t.print(String(n + 1))
      t.step('after', `${n} ticket${n === 1 ? '' : 's'}, ${n} number${n === 1 ? '' : 's'}, and one counter.`)
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, self, build, guard, shared]
