import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * Traits: one call and two answers, a method that comes for free, a comparison
 * that goes field by field, and what one method called next brings with it.
 */

const one = (all: string[]) => all[rint(0, all.length - 1)]

/* ───────────── One call, two answers ───────────── */

export const define: Algorithm = {
  id: 'pl-rust-tra-define',
  title: 'One call, two answers',
  blurb: 'Tea and Book have nothing in common, except that both have a price.',
  legend: { active: 'now' },
  inputs: [
    { name: 'c', label: 'Cups', type: 'number', default: '2', min: 1, max: 9 },
    { name: 'p', label: 'Pages', type: 'number', default: '300', min: 10, max: 990 },
  ],
  random: () => ({ c: String(rint(1, 9)), p: String(rint(1, 60) * 10) }),
  code: {},
  run: (inp) => {
    const c = whole(inp.c, 1, 9)
    const p = whole(inp.p, 10, 990)
    const a = c * 10
    const b = 50 + Math.trunc(p / 10)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { sum: 0 }).object('t', 'Tea', { cups: c }).ref('t', 't').role('t', 'active')
      t.step('tea', 'A Tea knows its cups.')
      S.clear().object('b', 'Book', { pages: p }).ref('b', 'b').role('b', 'active')
      t.step('book', 'A Book knows its pages.')
      S.clear().push('Tea price').ref('self', 't').gives(a)
      t.step('one', `t is a Tea, so the price of Tea runs: ${c} cup${c === 1 ? '' : 's'} at 10 are ${a}.`)
      S.clear().pop().set('sum', a).role('sum', 'active')
      t.step('add', `sum is ${a}.`)
      t.ask({ q: 'b.price() is written just the same. Which code runs?', answer: 'The one for Book', wrong: ['The one for Tea', 'The one in the trait'], why: 'The type of b decides, and the compiler knows it.' })
      S.clear().push('Book price').ref('self', 'b').gives(b)
      t.step('two', `b is a Book, so its own rule runs: 50 and ${Math.trunc(p / 10)} for the pages.`)
      S.clear().pop().set('sum', a + b).role('sum', 'active')
      t.print(String(a + b))
      t.step('after', 'The trait promises that there is a price. Each type says how it is worked out.')
    }, { snug: true })
  },
}

/* ───────────── A method for free ───────────── */

export const defaults: Algorithm = {
  id: 'pl-rust-tra-default',
  title: 'A method for free',
  blurb: 'Greet wants a name. It comes with a hello, but you may write your own.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'Name', type: 'string', default: 'Om', hint: 'up to 6 letters' }],
  random: () => ({ n: one(['Om', 'Asha', 'Tara', 'Ravi']) }),
  code: {},
  run: (inp) => {
    const n = typed(inp.n, /^\p{L}{1,6}$/u, 'Type a name of 1 to 6 letters.')
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { p: n, r: 'R7' })
      t.step('start', 'p is a Person, who has written only name. r is a Robot, with name and hello.')
      S.push('Greet hello', { self: n }).role('self', 'active')
      t.step('call', 'Person has no hello of its own, so the one from the trait runs.')
      S.clear().push('Person name', { self: n }).gives(n)
      t.step('name', 'It does not know what a Person is. But it may call name, since that is promised.')
      S.clear().pop().gives(`Hi, ${n}`)
      t.step('hello', 'So one written method gives two.')
      S.clear().pop()
      t.print(`Hi, ${n}`)
      t.ask({ q: 'Now r.hello(), and Robot has its own. Which one runs?', answer: "Robot's own", wrong: ['The one from the trait', 'Both, one after the other'], why: 'The trait only fills in what a type has not written.' })
      S.push('Robot hello', { self: 'R7' }).gives('BEEP')
      t.step('own', 'Its own hello takes the place of the ready-made one.')
      S.clear().pop()
      t.print('BEEP')
      t.step('after', 'Write what differs, and take the rest from the trait.')
    }, { snug: true })
  },
}

/* ───────────── Field by field ───────────── */

export const derive: Algorithm = {
  id: 'pl-rust-tra-derive',
  title: 'Which version is newer?',
  blurb: 'derive writes a comparison for you. It goes field by field.',
  legend: { active: 'decides', compare: 'compared', done: 'equal' },
  inputs: [
    { name: 'a', label: 'a', type: 'string', default: '1.4.2', hint: 'three numbers with dots' },
    { name: 'b', label: 'b', type: 'string', default: '1.10.0', hint: 'three numbers with dots' },
  ],
  random: () => ({ a: `${rint(1, 2)}.${rint(0, 12)}.${rint(0, 9)}`, b: `${rint(1, 2)}.${rint(0, 12)}.${rint(0, 9)}` }),
  code: {},
  run: (inp) => {
    const read = (v: unknown) => typed(v, /^\d{1,2}\.\d{1,2}\.\d{1,2}$/, 'Type three numbers with dots, such as 1.10.0.').split('.').map(Number)
    const a = read(inp.a)
    const b = read(inp.b)
    const at = a.findIndex((x, i) => x !== b[i])
    const says = at < 0 ? 'equal' : a[at] < b[at] ? 'a < b' : 'a > b'
    const names = ['major', 'minor', 'patch']
    return trace((t) => {
      const G = t.grid('g', [a, b], { rowLabels: ['a', 'b'], colLabels: names })
      t.step('make', 'Two versions, with three fields each.')
      t.ask({ q: 'What will the comparison say?', answer: says, wrong: ['a < b', 'a > b', 'equal'].filter((x) => x !== says), why: 'The first field that differs decides, and fields are numbers, not texts.' })
      for (let i = 0; i < 3; i++) {
        G.keep('done')
        G.role(0, i, 'compare')
        G.role(1, i, 'compare')
        if (a[i] !== b[i]) {
          t.step('cmp', `${names[i]} differs: ${a[i]} ${a[i] < b[i] ? '<' : '>'} ${b[i]}. That decides, and the rest is not looked at.`)
          break
        }
        t.step('cmp', `${names[i]} is ${a[i]} in both. On to the next field.`)
        G.role(0, i, 'done')
        G.role(1, i, 'done')
      }
      G.clear()
      t.print(String(says === 'a < b'))
      t.step('after', says === 'equal' ? 'All fields are equal, so the two versions are.' : 'So the order in which the fields are written matters: the weightiest comes first.')
    }, { snug: true })
  },
}

/* ───────────── next, and all the rest ───────────── */

export const std: Algorithm = {
  id: 'pl-rust-tra-std',
  title: 'Write next, get the rest',
  blurb: 'Down is a type of our own. It tells Rust how to get its next number.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'From', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ n: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 1, 4)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { sum: 0 }).object('d', 'Down', { left: n }).ref('d', 'd').role('d', 'active')
      t.step('make', `d starts with ${n}.`)
      let sum = 0
      for (let k = n; k >= 1; k--) {
        S.clear().push('next').ref('self', 'd').put('d', 'left', k - 1, 'pick').gives(`Some(${k})`)
        t.step('some', k === n ? `sum asks for a number. next hands over ${k}, and counts down.` : `sum asks again, and gets ${k}.`)
        S.clear().pop()
        sum += k
        S.set('sum', sum).role('sum', 'active')
        t.step('sum', `sum is ${sum}.`)
      }
      t.ask({ q: 'left is 0. What does next hand back now?', answer: 'None', wrong: ['Some(0)', 'An error'], why: 'We wrote it so: at 0 there is nothing left.' })
      S.clear().push('next').ref('self', 'd').gives('None')
      t.step('none', 'None. So sum is done.')
      S.clear().pop()
      t.print(String(sum))
      t.step('after', 'We wrote next, and nothing else. sum, map, filter and for came with the trait.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, define, defaults, derive, std]
