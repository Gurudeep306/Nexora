import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * Lifetimes: an arrow that would outlive its value, a result as short-lived as
 * the shorter of two inputs, the rules that fill lifetimes in, a record that
 * looks into a text, and what a function can hand back.
 */

const word = (v: unknown) => typed(v, /^\p{L}{1,6}$/u, 'Type a word of 1 to 6 letters.')
const one = (all: string[]) => all[rint(0, all.length - 1)]
const q = (s: string) => `"${s}"`

/* ───────────── No arrow into nothing ───────────── */

export const outlive: Algorithm = {
  id: 'pl-rust-lif-outlive',
  title: 'No arrow into nothing',
  blurb: 'The name r lives longer than the text it leads to.',
  legend: { active: 'now', dim: 'refused' },
  inputs: [{ name: 'w', label: 'Word', type: 'string', default: 'rain', hint: 'up to 6 letters' }],
  random: () => ({ w: one(['rain', 'tea', 'Asha', 'moon']) }),
  code: {},
  run: (inp) => {
    const w = word(inp.w)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { r: ' ' }).role('r', 'active')
      t.step('name', 'r is made out here. It leads nowhere yet.')
      S.clear().push('inner block').note('').note('', 1).object('h', 'heap', [q(w)]).ref('s', 'h').role('s', 'active')
      t.step('make', 's is made in the inner block, and owns a text.')
      S.clear().ref('r', 'h', 1).role('r', 'active', 1)
      t.step('point', 'r borrows the text of s.')
      S.clear()
      t.print(w)
      t.step('inside', 'In here everything is fine: s is alive.')
      t.ask({ q: 'The inner block ends. Where does r lead then?', answer: 'To freed memory', wrong: ['Still to the text', 'To an empty text'], why: 's ends at the brace and frees its text.' })
      S.pop().drop('h').set('r', '?').role('r', 'dim')
      t.step('close', 's is gone and so is its text. r would lead to memory that is free.')
      t.step('after', 'So the compiler refuses any use of r down here. The time in which an arrow is good is its lifetime.')
    }, { snug: true })
  },
}

/* ───────────── As short as the shorter one ───────────── */

export const shorter: Algorithm = {
  id: 'pl-rust-lif-shorter',
  title: 'As short as the shorter one',
  blurb: "The result may lead to either text, so it is good only while both are.",
  legend: { active: 'now', dim: 'refused' },
  inputs: [
    { name: 'x', label: 'x', type: 'string', default: 'coffee', hint: 'up to 6 letters' },
    { name: 'y', label: 'y', type: 'string', default: 'tea', hint: 'up to 6 letters' },
  ],
  random: () => ({ x: one(['coffee', 'milk', 'om']), y: one(['tea', 'juice', 'water']) }),
  code: {},
  run: (inp) => {
    const x = word(inp.x)
    const y = word(inp.y)
    const first = [...x].length >= [...y].length
    const won = first ? x : y
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('x', 'heap', [q(x)]).ref('x', 'x').role('x', 'active')
      t.step('first', 'x lives until the end of main.')
      S.clear().push('inner block').note('').note('', 1).object('y', 'heap', [q(y)]).ref('y', 'y').role('y', 'active')
      t.step('second', 'y lives only in the inner block.')
      S.clear().ref('r', first ? 'x' : 'y', 1).role('r', 'active', 1)
      t.step('call', `longer hands back one of its two arrows. This time it is the one to ${won}.`)
      S.clear()
      t.print(won)
      t.step('use', 'Both texts are alive, so r is good, whichever it was.')
      t.ask({ q: 'After the brace y is gone. May r still be used?', answer: 'No', wrong: ['Yes', 'Only if it leads to x'], why: "The compiler reads the signature, and 'a covers both texts." })
      S.pop().drop('y').set('r', '?').role('r', 'dim')
      t.step('close', first ? 'r happens to lead to x, but the compiler does not know that. It goes by the signature.' : 'r leads to y, which is gone. The signature has warned of that.')
    }, { snug: true })
  },
}

/* ───────────── What you need not write ───────────── */

export const rules: Algorithm = {
  id: 'pl-rust-lif-rules',
  title: 'What you need not write',
  blurb: 'Four signatures without a single lifetime. Which ones can the compiler complete?',
  legend: { active: 'this one', done: 'understood', dim: 'refused' },
  inputs: [{ name: 'f', label: 'Name of the first', type: 'string', default: 'first', hint: 'up to 6 letters' }],
  random: () => ({ f: one(['first', 'head', 'start', 'trim']) }),
  code: {},
  run: (inp) => {
    const f = word(inp.f)
    return trace((t) => {
      const G = t.grid('g', [[f, '?'], ['count', '?'], ['pick', '?'], ['get', '?']], { colLabels: ['function', 'result leads to'] })
      const at = (r: number, v: string) => {
        G.set(r, 1, v)
        G.role(r, 1, 'active')
      }
      at(0, 's')
      t.step('one', 'One & goes in, one comes out. It can only lead to the same text.')
      G.role(0, 1, 'done')
      at(1, 'nothing')
      t.step('none', 'A number comes out. It leads nowhere, so there is nothing to say.')
      G.role(1, 1, 'done')
      t.ask({ q: 'pick takes two texts and hands one back. Can the compiler guess which?', answer: 'No', wrong: ['Yes, the first', 'Yes, the longer'], why: 'It never guesses. Here you have to write it.' })
      G.set(2, 1, 'a or b?')
      G.role(2, 1, 'dim')
      t.step('two', 'Two go in, and it could be either. Refused, until you write it down.')
      at(3, 'self')
      t.step('self', 'In a method with &self, the result is taken to lead into self.')
      G.role(3, 1, 'done')
      t.step('after', 'Three rules, and most functions never need a written lifetime.')
    })
  },
}

/* ───────────── A record that looks ───────────── */

export const record: Algorithm = {
  id: 'pl-rust-lif-record',
  title: 'A record that only looks',
  blurb: 'The card does not own the name. It looks into a text.',
  legend: { active: 'now', dim: 'refused' },
  inputs: [{ name: 'w', label: 'Name', type: 'string', default: 'Asha', hint: 'up to 6 letters' }],
  random: () => ({ w: one(['Asha', 'Ravi', 'Om', 'Tara']) }),
  code: {},
  run: (inp) => {
    const w = word(inp.w)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('h', 'heap', [`${w} 82`]).ref('text', 'h').role('text', 'active')
      t.step('text', 'text owns a line of a list.')
      S.clear().push('card').note('').note('', 1).ref('name', 'h').role('name', 'active')
      t.step('card', `The field name is an arrow into that line. ${w} is not copied.`)
      S.clear()
      t.print(w)
      t.step('read', 'As long as text lives, the card is good.')
      t.ask({ q: 'May text be given away while the card is still needed?', answer: 'No', wrong: ['Yes'], why: 'The field would lead to a text that is gone.' })
      S.role('text', 'dim', 1)
      t.step('drop', "Refused. The 'a in the type says it: a card may not outlive what it looks at.")
      S.clear()
      t.step('after', 'A card that should live by itself needs a String as its field.')
    }, { snug: true })
  },
}

/* ───────────── What can be handed back? ───────────── */

export const back: Algorithm = {
  id: 'pl-rust-lif-back',
  title: 'What can a function hand back?',
  blurb: 'A text from the program itself, or one it has just built.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '12', min: 0, max: 99 }],
  random: () => ({ n: String(rint(0, 99)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 0, 99)
    const size = n < 10 ? 'small' : 'large'
    return trace((t) => {
      const S = t.calls('s')
      S.object('small', 'program file', ['small']).object('large', 'program file', ['large']).push('main', { n }).role('n', 'active')
      t.step('start', 'Texts in quotes are part of the program file. They are there from start to end.')
      S.clear().push('size', { n }).givesRef(size)
      t.step('pick', `size hands back an arrow to "${size}".`)
      S.clear().pop('a')
      t.step('back', "The call is over, and the arrow is still good. That is what 'static means.")
      S.clear().push('label', { n }).object('h', 'heap', [`no ${n}`]).ref('s', 'h').role('s', 'active')
      t.step('build', 'label builds a new text, and s owns it.')
      t.ask({ q: 'May label hand back &s?', answer: 'No', wrong: ['Yes'], why: 's ends with the call, and its text with it.' })
      S.clear().pop().ref('b', 'h').role('b', 'active')
      t.step('own', 'It hands back the String itself. The text moves to main and lives on.')
      S.clear()
      t.print(`${size} no ${n}`)
      t.step('after', 'So: an arrow to something that stays, or a value of its own.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, outlive, shorter, rules, record, back]
