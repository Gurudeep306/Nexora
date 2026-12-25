import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Object style in C: a function that is told which struct to work on, a type
 * whose fields stay in one file, making and unmaking, and a pointer to a
 * function inside the struct.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]

/* ───────────── Which one? ───────────── */

export const self: Algorithm = {
  id: 'pl-c-obj-self',
  title: 'One function, many accounts',
  blurb: 'The first parameter says which account is meant.',
  legend: { active: 'who is meant', write: 'changed' },
  inputs: [
    { name: 'a', label: 'to asha', type: 'number', default: '50', min: 1, max: 900 },
    { name: 'b', label: 'to ravi', type: 'number', default: '20', min: 1, max: 900 },
  ],
  random: () => ({ a: String(rint(1, 9) * 10), b: String(rint(1, 9) * 10) }),
  code: {},
  run: (inp) => {
    const a = num(inp.a, 50, 1, 900)
    const b = num(inp.b, 20, 1, 900)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('asha', 'asha', { money: 100 }).object('ravi', 'ravi', { money: 100 })
      t.step('start', 'Two accounts, and just one function add.')
      for (const [who, x] of [['asha', a], ['ravi', b]] as const) {
        if (who === 'ravi') t.ask({ q: `Now add(&ravi, ${b}). What does asha have then?`, answer: String(100 + a), wrong: [String(100 + a + b), '100'], why: 'acc points to ravi now. asha is not touched.' })
        S.clear().push('add', { x }).ref('acc', who).role('acc', 'active')
        t.step('call', `add is called with the address of ${who}, so acc points there.`)
        S.clear().put(who, 'money', 100 + x)
        t.step('add', `acc->money changes the money of ${who}: ${100 + x}.`)
        S.clear().pop()
      }
      t.print(`${100 + a} ${100 + b}`)
      t.step('after', 'The data is in the struct, and the function works on the one it is given.')
    }, { snug: true })
  },
}

/* ───────────── Who may look inside? ───────────── */

export const hide: Algorithm = {
  id: 'pl-c-obj-hide',
  title: 'What main can see',
  blurb: 'The header names the type and its functions. The fields are only in stack.c.',
  legend: { active: 'looked at now', removed: 'refused' },
  inputs: [{ name: 'w', label: 'main writes', type: 'string', default: 'push(s, 7)', hint: 'push(s, 7), pop(s) or s->n = 0' }],
  random: () => ({ w: pick(['push(s, 7)', 'pop(s)', 's->n = 0']) }),
  code: {},
  run: (inp) => {
    const w = String(inp.w ?? '')
    const what = w.includes('->') ? 's->n' : w.includes('pop') ? 'pop' : 'push'
    return trace((t) => {
      const F = t.files('f', [{ id: 'm', name: 'main.c' }, { id: 'h', name: 'stack.h' }, { id: 'c', name: 'stack.c' }])
      F.put('use', what, 'm').put('hpush', 'push', 'h').put('hpop', 'pop', 'h').put('n', 'n, items', 'c').put('cpush', 'push', 'c').put('cpop', 'pop', 'c')
      t.step('head', 'main.c includes stack.h. So it knows push and pop, and that there is a type Stack.')
      F.role('n', 'active')
      t.step('inside', 'How a Stack looks inside stands in stack.c alone.')
      F.clear().role('use', 'active')
      t.ask({ q: `main.c writes ${what}. Does it compile?`, answer: what === 's->n' ? 'no' : 'yes', wrong: [what === 's->n' ? 'yes' : 'no'], why: what === 's->n' ? 'The header says nothing about a field n.' : `The header has a line for ${what}.` })
      t.step('use', `The compiler reads main.c and meets ${what}.`)
      F.clear()
      if (what === 's->n') {
        F.role('use', 'removed')
        t.step('no', 'Refused: main.c does not know the fields of Stack.')
      } else {
        F.link('use', `h${what}`, { role: 'active' })
        t.step('ok', `${what} is in the header, and that is enough.`)
      }
      F.clear()
      t.step('after', 'So n and items can change any day, and main.c need not.')
    }, { snug: true })
  },
}

/* ───────────── Make, use, unmake ───────────── */

export const life: Algorithm = {
  id: 'pl-c-obj-life',
  title: 'Made inside out, taken down outside in',
  blurb: 'A Person with a name of its own needs two blocks of memory.',
  legend: { active: 'new', removed: 'given back' },
  inputs: [{ name: 'name', label: 'Name', type: 'string', default: 'asha', hint: 'at most 6 letters' }],
  random: () => ({ name: pick(['asha', 'ravi', 'meena', 'kabir']) }),
  code: {},
  run: (inp) => {
    const name = String(inp.name ?? '').replace(/["\\\s]/g, '').slice(0, 6) || 'asha'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      t.step('start', 'main asks for a Person.')
      S.object('p', 'Person', { name: '?' }).put('p', 'name', '?', 'active')
      t.step('one', 'The first malloc: the struct itself. Its fields hold nothing useful yet.')
      S.clear().object('n', 'the letters', [name]).far('n').put('n', 0, name, 'active').aim('p', 'name', 'n', null)
      t.step('two', 'The second: room for the name, and the letters are copied into it.')
      S.clear().ref('p', 'p').role('p', 'active')
      t.step('use', 'The address of the finished Person goes to main.')
      t.ask({ q: 'Which one must be freed first?', answer: 'the letters', wrong: ['the struct', 'it does not matter'], why: 'Without the struct, nobody knows where the letters are.' })
      S.clear().put('n', 0, name, 'removed')
      t.step('letters', 'free(p->name). The struct still knows where it is.')
      S.clear().drop('n').put('p', 'name', 'gone', 'removed')
      t.step('struct', 'Then free(p).')
      S.clear().drop('p').set('p', 'NULL')
      t.step('after', 'As many frees as mallocs, in the opposite order.')
    }, { snug: true })
  },
}

/* ───────────── A function in the struct ───────────── */

const KIND = ['dog', 'cat', 'cow']
const SAYS: Record<string, string> = { dog: 'bhow', cat: 'meow', cow: 'moo' }

export const table: Algorithm = {
  id: 'pl-c-obj-table',
  title: 'Each one brings its own function',
  blurb: 'speak is a field that holds the address of a function.',
  legend: { active: 'followed now' },
  inputs: [{ name: 's', label: 'Animals', type: 'string', default: 'dog cat', hint: 'one or two of dog, cat, cow' }],
  random: () => ({ s: `${pick(KIND)} ${pick(KIND)}` }),
  code: {},
  run: (inp) => {
    let w = String(inp.s ?? '').toLowerCase().split(/[\s,]+/).filter((x) => KIND.includes(x)).slice(0, 2)
    if (!w.length) w = ['dog', 'cat']
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      w.forEach((k, i) => S.object(`o${i}`, `a ${k}`, ['']))
      ;[...new Set(w)].forEach((k) => S.object(`f${k}`, '', [SAYS[k]]).far(`f${k}`))
      w.forEach((k, i) => S.aim(`o${i}`, 0, `f${k}`, null))
      t.step('start', 'Every animal has a field speak. It holds the address of a function.')
      w.forEach((k, i) => {
        S.clear().ref('a', `o${i}`).role('a', 'active')
        t.step('next', `a points to a ${k}. The loop need not know that.`)
        if (i === 0) t.ask({ q: 'a->speak(a) is called. Who decides what is printed?', answer: 'the animal itself', wrong: ['the loop', 'the compiler'], why: 'The address is read from its own field while the program runs.' })
        S.clear().aim(`o${i}`, 0, `f${k}`, 'active')
        t.print(SAYS[k])
        t.step('speak', `Follow speak, and run what is there: ${SAYS[k]}.`)
      })
      S.clear()
      t.step('after', 'A new animal needs a new function. The loop stays as it is.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, self, hide, life, table]
