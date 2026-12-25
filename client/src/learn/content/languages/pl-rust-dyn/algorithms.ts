import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * Trait objects: the table behind a call, one list for many types, how to
 * choose between generics, enum and dyn, and functions kept in a list.
 */

const some = (n: number, all: readonly string[]) => Array.from({ length: n }, () => all[rint(0, all.length - 1)])

/* ───────────── The table behind the call ───────────── */

const KIND = { dog: { name: 'Dog', age: 4, says: 'woof' }, cat: { name: 'Cat', age: 9, says: 'meow' } } as const

export const table: Algorithm = {
  id: 'pl-rust-dyn-table',
  title: 'Who is speaking?',
  blurb: 'One line for all animals. Which speak runs?',
  legend: { active: 'now' },
  inputs: [{ name: 's', label: 'Animals', type: 'string', default: 'dog cat', hint: 'two or three of dog and cat' }],
  random: () => ({ s: some(rint(2, 3), ['dog', 'cat']).join(' ') }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^(dog|cat)( +(dog|cat)){1,2}$/, 'Type two or three of dog and cat.').split(/ +/) as ('dog' | 'cat')[]
    return trace((t) => {
      const F = t.files('f', [{ id: 'heap', name: 'the animals, in their boxes' }, { id: 'a', name: 'a, a reference to some speaker' }, { id: 'tab', name: 'one table for each type' }])
      F.put('data', 'value', 'a').put('table', 'table', 'a')
      for (const k of ['dog', 'cat'] as const) if (s.includes(k)) F.put(k, `${KIND[k].name}, ${KIND[k].age} years`, 'heap').put(`${k}T`, `speak: ${KIND[k].name}'s`, 'tab')
      F.clear()
      t.step('start', 'Each type that can speak has a small table. It says where its methods are.')
      let last: string | null = null
      s.forEach((k, i) => {
        const d = KIND[k]
        if (last) F.unlink('data', last).unlink('table', `${last}T`)
        last = k
        F.clear().link('data', k).link('table', `${k}T`).role(k, 'active')
        t.step('item', i ? `The next a. It has two parts again, and both lead to the ${d.name} now.` : 'a has two parts: one leads to the value, one to the table of its type.')
        if (i === 1) t.ask({ q: 'The same line, a.speak(). Which speak runs now?', answer: `${d.name}'s`, wrong: [`${k === 'dog' ? 'Cat' : 'Dog'}'s`, 'Both'], why: 'The table is looked at anew, each time.' })
        F.clear().role(`${k}T`, 'active')
        t.print(d.says)
        t.step('call', `The table leads to the speak of ${d.name}. It says ${d.says}.`)
      })
      F.clear()
      t.step('after', 'The choice is made while the program runs. This is dynamic dispatch, hence the word dyn.')
    }, { snug: true })
  },
}

/* ───────────── One list, many types ───────────── */

export const list: Algorithm = {
  id: 'pl-rust-dyn-list',
  title: 'One basket for everything',
  blurb: 'A Tea is small and a Book is larger. Yet both go into one Vec.',
  legend: { active: 'now' },
  inputs: [
    { name: 'c', label: 'Cups', type: 'number', default: '2', min: 1, max: 9 },
    { name: 'p', label: 'Pages', type: 'number', default: '300', min: 10, max: 990 },
  ],
  random: () => ({ c: String(rint(1, 9)), p: String(rint(1, 99) * 10) }),
  code: {},
  run: (inp) => {
    const c = whole(inp.c, 1, 9)
    const p = whole(inp.p, 10, 990)
    const tea = c * 10
    const book = 50 + Math.trunc(p / 10)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { sum: 0 })
      t.step('make', 'all will hold anything that has a Price.')
      S.object('t', 'Tea, 4 bytes', { cups: c }).ref('all[0]', 't').role('all[0]', 'active')
      t.step('tea', 'Box::new puts the Tea on the heap. The Vec gets only the Box.')
      t.ask({ q: 'A Book has 8 bytes. How large is its cell in the Vec?', answer: 'As large as the one for Tea', wrong: ['Twice as large', '8 bytes'], why: 'A Box<dyn …> is always two pointers: 16 bytes, whatever it leads to.' })
      S.clear().object('b', 'Book, 8 bytes', { pages: p, year: 1960 }).ref('all[1]', 'b').role('all[1]', 'active')
      t.step('book', 'Both cells have 16 bytes. So they fit side by side in one Vec.')
      S.clear().push('Tea price').ref('self', 't').gives(tea)
      t.step('call', `The first item is a Tea: ${tea}.`)
      S.clear().pop().set('sum', tea).push('Book price').ref('self', 'b').gives(book)
      t.step('call', `The second is a Book: ${book}.`)
      S.clear().pop().set('sum', tea + book).role('sum', 'active')
      t.print(String(tea + book))
      t.step('after', 'The loop knows neither Tea nor Book. A new kind of thing needs no change here.')
    }, { snug: true })
  },
}

/* ───────────── Which of the three? ───────────── */

export const choice: Algorithm = {
  id: 'pl-rust-dyn-choice',
  title: 'Which one do I take?',
  blurb: 'Three ways to one code for many types. Two questions decide.',
  legend: { active: 'your choice', compare: 'falls out', done: 'out' },
  inputs: [
    { name: 'm', label: 'Different kinds in one list?', type: 'string', default: 'yes', hint: 'yes or no' },
    { name: 'n', label: 'May others add kinds?', type: 'string', default: 'yes', hint: 'yes or no' },
  ],
  random: () => ({ m: ['yes', 'no'][rint(0, 1)], n: ['yes', 'no'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const ask = (v: unknown) => typed(v, /^(yes|no)$/i, 'Type yes or no.').toLowerCase() === 'yes'
    const mixed = ask(inp.m)
    const open = ask(inp.n)
    const NAMES = ['generic', 'enum', 'dyn']
    const CAN = [
      ['no', 'yes', 'direct'],
      ['yes', 'no', 'match'],
      ['yes', 'yes', 'table'],
    ]
    const out = new Set<number>()
    if (mixed) out.add(0)
    if (open) out.add(1)
    const win = [0, 1, 2].find((r) => !out.has(r))!
    return trace((t) => {
      const G = t.grid('g', CAN.map(() => [' ', ' ', ' ']), { rowLabels: NAMES, colLabels: ['mixed', 'open', 'call'] })
      const shut = (upto: number) => {
        G.clear()
        for (const r of out) if (CAN[r][upto] === 'no' || (upto > 0 && CAN[r][0] === 'no')) for (let c = 0; c < 3; c++) G.role(r, c, 'done')
      }
      t.step('start', 'Three candidates. Ask what you need, and cross out what cannot do it.')
      CAN.forEach((row, r) => G.set(r, 0, row[0]))
      G.clear()
      if (mixed) G.role(0, 0, 'compare')
      t.step('mixed', mixed ? 'You want different kinds in one list. A Vec<T> has a single T, so a generic falls out.' : 'You have one kind at a time. So all three are still in.')
      shut(0)
      if (!mixed) G.clear()
      CAN.forEach((row, r) => G.set(r, 1, row[1]))
      if (mixed) for (let c = 0; c < 3; c++) G.role(0, c, 'done')
      if (open) G.role(1, 1, 'compare')
      t.step('open', open ? 'Others may add kinds. An enum has a fixed list of variants, so it falls out.' : 'You know all kinds yourself. So an enum may stay.')
      t.ask({ q: 'The upper one that is left is the simpler one. Which do you take?', answer: NAMES[win], wrong: NAMES.filter((_, r) => r !== win), why: win === 0 ? 'One type at a time is what generics are for.' : win === 1 ? 'A mixed list with known kinds is what an enum is for.' : 'Only dyn can do both.' })
      G.clear()
      CAN.forEach((row, r) => G.set(r, 2, row[2]))
      G.clear()
      for (const r of [0, 1, 2]) if (r !== win && out.has(r)) for (let c = 0; c < 3; c++) G.role(r, c, 'done')
      G.role(win, 2, 'active')
      t.step('call', win === 0 ? 'generic: the call goes straight to the method. Nothing is looked up.' : win === 1 ? 'enum: a match picks the arm. No heap, and no case can be forgotten.' : 'dyn: each call looks into the table first. That is a small price for being open.')
    }, { snug: true })
  },
}

/* ───────────── A list of functions ───────────── */

export const steps: Algorithm = {
  id: 'pl-rust-dyn-steps',
  title: 'Functions in a list',
  blurb: 'Each cell holds a function. x goes through all of them.',
  legend: { active: 'runs now', done: 'has run' },
  inputs: [
    { name: 'x', label: 'x', type: 'number', default: '5', min: 0, max: 20 },
    { name: 's', label: 'Steps', type: 'string', default: '+3 *2 -1', hint: '2 to 4 such as +3 or *2' },
  ],
  random: () => ({ x: String(rint(1, 9)), s: Array.from({ length: rint(3, 4) }, () => `${'+*-'[rint(0, 2)]}${rint(1, 4)}`).join(' ') }),
  code: {},
  run: (inp) => {
    const x0 = whole(inp.x, 0, 20)
    const s = typed(inp.s, /^[-+*]\d( +[-+*]\d){1,3}$/, 'Type 2 to 4 steps such as +3, *2 or -1.').split(/ +/)
    return trace((t) => {
      let x = x0
      const V = t.array('v', s.map((k) => `|x| x ${k[0]} ${k[1]}`), { label: 'steps', index: false, dense: s.length > 3 })
      t.step('make', 'Each closure is a type of its own. In a Box<dyn Fn>, they fit into one Vec.', { x })
      s.forEach((k, i) => {
        const n = Number(k[1])
        const y = k[0] === '+' ? x + n : k[0] === '-' ? x - n : x * n
        if (i === 1) t.ask({ q: `x is ${x}. What is it after the next function?`, answer: String(y), wrong: [...new Set([String(y + 1), String(x0), String(y - 2)])].filter((w) => w !== String(y)).slice(0, 2), why: 'Each function takes what the one before gave back.' })
        V.clear()
        for (let j = 0; j < i; j++) V.role(j, 'done')
        V.role(i, 'active')
        const was = x
        x = y
        t.step('run', `f(${was}) gives ${x}.`, { x })
      })
      V.clear()
      t.print(String(x))
      t.step('after', 'The list can be put together while the program runs, step by step.', { x })
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, table, list, choice, steps]
