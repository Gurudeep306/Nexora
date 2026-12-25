import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * Ownership: a text on the heap with one owner, the arrow that moves, what is
 * copied and what is cloned, a call that takes and gives back, and a list that
 * may not have a hole.
 */

const WORDS = ['Asha', 'Ravi', 'Tara', 'Om', 'Zoya']
const word = (v: unknown) => typed(v, /^\p{L}{1,6}$/u, 'Type a word of 1 to 6 letters.')
const someWord = () => WORDS[rint(0, WORDS.length - 1)]
const q = (s: string) => `"${s}"`

/* ───────────── One owner, one brace ───────────── */

export const owner: Algorithm = {
  id: 'pl-rust-own-owner',
  title: 'The owner cleans up',
  blurb: 'Every text on the heap belongs to one variable. When that variable ends, the text goes.',
  legend: { active: 'made or read now' },
  inputs: [{ name: 'w', label: 'Name', type: 'string', default: 'Asha', hint: 'up to 6 letters' }],
  random: () => ({ w: someWord() }),
  code: {},
  run: (inp) => {
    const w = word(inp.w)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('a', 'heap', [q(w)]).ref('a', 'a').role('a', 'active')
      t.step('make', `The letters of ${w} are on the heap. a is their owner.`)
      S.clear().push('inner block').note('').object('b', 'heap', ['"tea"']).ref('b', 'b').role('b', 'active')
      S.note('', 1)
      t.step('inner', 'A second text, with b as its owner. b lives only inside these braces.')
      S.clear().role('b', 'active')
      t.print('tea')
      t.step('use', 'b is used as always.')
      t.ask({ q: 'The inner block ends. Who frees the text of b?', answer: 'b, its owner', wrong: ['A garbage collector', 'Nobody, until main ends'], why: 'The end of an owner is the end of what it owns.' })
      S.clear().pop().drop('b')
      t.step('close', 'At the brace b ends, and its text is freed at that very moment.')
      S.role('a', 'active')
      t.print(w)
      t.step('after', 'a is still here, so its text is too.')
      S.pop().drop('a')
      t.step('end', 'main ends, and a frees the last text. No free, no garbage collector.')
    }, { snug: true })
  },
}

/* ───────────── let b = a ───────────── */

export const move: Algorithm = {
  id: 'pl-rust-own-move',
  title: 'The arrow moves',
  blurb: 'let b = a hands the text to b. Nothing on the heap changes.',
  legend: { active: 'owns it now', dim: 'given away' },
  inputs: [{ name: 'w', label: 'Name', type: 'string', default: 'Asha', hint: 'up to 6 letters' }],
  random: () => ({ w: someWord() }),
  code: {},
  run: (inp) => {
    const w = word(inp.w)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('h', 'heap', [q(w)]).ref('a', 'h').role('a', 'active')
      t.step('make', 'a owns the text. In a itself there is only an arrow and two sizes.')
      t.ask({ q: 'let b = a. What happens to the letters on the heap?', answer: 'Nothing', wrong: ['They are copied', 'They move'], why: 'Only the arrow and the two sizes go from a to b.' })
      S.clear().set('a', 'moved').role('a', 'dim').ref('b', 'h').role('b', 'active')
      t.step('move', 'b has the arrow now. The letters stayed where they were, and a has nothing left.')
      S.clear().role('a', 'dim')
      t.step('refuse', 'Reading a is refused before the program ever runs.')
      S.role('b', 'active')
      t.print(w)
      t.step('use', 'b may do everything a could do.')
      S.pop().drop('h')
      t.step('end', 'Only b has something to free. One owner, so it is freed once and never twice.')
    }, { snug: true })
  },
}

/* ───────────── Copied, cloned, moved ───────────── */

export const copy: Algorithm = {
  id: 'pl-rust-own-copy',
  title: 'Copied, cloned, moved',
  blurb: 'A number is copied. A text moves, unless you ask for a clone.',
  legend: { active: 'new', dim: 'given away' },
  inputs: [
    { name: 'n', label: 'Number', type: 'number', default: '7', min: 0, max: 99 },
    { name: 'w', label: 'Name', type: 'string', default: 'Ravi', hint: 'up to 6 letters' },
  ],
  random: () => ({ n: String(rint(1, 99)), w: someWord() }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 0, 99)
    const w = word(inp.w)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { x: n }).role('x', 'active')
      t.step('number', `x is ${n}. The whole value is in its box, with nothing on the heap.`)
      t.ask({ q: 'let y = x. Can you still use x?', answer: 'Yes', wrong: ['No, it moved'], why: 'The copy is complete, so there are two separate numbers.' })
      S.clear().set('y', n).role('y', 'active')
      t.step('copy', 'A number is copied whole. Both names stay good.')
      S.clear().object('h', 'heap', [q(w)]).ref('a', 'h').role('a', 'active')
      t.step('text', 'A text has a part on the heap.')
      S.clear().object('c', 'heap', [q(w)]).ref('b', 'c').role('b', 'active')
      t.step('clone', 'clone makes a second text, letter by letter. a and b each own one.')
      S.clear().set('a', 'moved').role('a', 'dim').ref('c', 'h').role('c', 'active')
      t.step('move', 'Without clone, a gives its text away.')
      S.clear().role('a', 'dim')
      t.step('after', 'So a long copy never happens by accident. It is written in the code: clone.')
    }, { snug: true })
  },
}

/* ───────────── Into a function, and back ───────────── */

export const call: Algorithm = {
  id: 'pl-rust-own-call',
  title: 'Into a function, and back',
  blurb: 'Passing a text moves it into the call. Handing it back moves it out again.',
  legend: { active: 'owns it now', dim: 'given away' },
  inputs: [{ name: 'w', label: 'Word', type: 'string', default: 'hi', hint: 'up to 6 letters' }],
  random: () => ({ w: someWord() }),
  code: {},
  run: (inp) => {
    const w = word(inp.w)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('h', 'heap', [q(w)]).ref('a', 'h').role('a', 'active')
      t.step('make', 'main owns the text, through a.')
      S.clear().set('a', 'moved').role('a', 'dim').push('loud').ref('s', 'h').role('s', 'active')
      t.step('call', 'The call moves it: s owns the text now, and a is empty.')
      S.clear().role('a', 'dim', 1).put('h', 0, q(`${w}!`))
      t.step('push', 'The owner may change it, because s says mut.')
      t.ask({ q: 'loud hands s back. What can main use after that?', answer: 'Only b', wrong: ['Only a', 'Both a and b'], why: 'The text went from a to s, and from s to b.' })
      S.clear().pop().role('a', 'dim').ref('b', 'h').role('b', 'active')
      t.step('back', 'Handing back is a move too: b owns the text. The same one all the time.')
      S.clear().role('a', 'dim').set('b', 'moved').role('b', 'dim').push('eat').ref('s', 'h').role('s', 'active')
      t.step('eat', 'eat takes the text as well, but hands nothing back.')
      S.clear().pop().role('a', 'dim').role('b', 'dim').drop('h')
      t.step('gone', 'eat ends, s ends, and the text is freed. main has nothing left of it.')
    }, { snug: true })
  },
}

/* ───────────── No holes in a list ───────────── */

const DRINKS = ['tea', 'milk', 'juice']

export const out: Algorithm = {
  id: 'pl-rust-own-out',
  title: 'No holes in a list',
  blurb: 'A list owns its items. Taking one out must leave the list whole.',
  legend: { active: 'taken', pick: 'left in its place', dim: 'refused' },
  inputs: [{ name: 'i', label: 'Remove place', type: 'number', default: '1', min: 0, max: 2 }],
  random: () => ({ i: String(rint(0, 2)) }),
  code: {},
  run: (inp) => {
    const i = whole(inp.i, 0, 2)
    return trace((t) => {
      const S = t.calls('s')
      const list = [...DRINKS]
      S.push('main').object('v', 'the list owns three texts', [...list]).ref('v', 'v')
      t.step('make', 'v owns the list, and the list owns its texts.')
      S.put('v', i, list[i], 'dim')
      t.step('hole', `let x = v[${i}] would leave a hole, and v would free it later. Refused.`)
      const [x] = list.splice(i, 1)
      S.clear().object('v', 'the list owns two texts', [...list]).set('x', x).role('x', 'active')
      t.step('remove', `remove takes ${x} out and closes the gap. x owns it now.`)
      t.ask({ q: 'take pulls out the first text. What is in v[0] then?', answer: 'An empty text', wrong: ['A hole', list[0], list[1]], why: 'take puts an empty value in the place, so the list stays whole.' })
      const y = list[0]
      S.clear().put('v', 0, '""', 'pick').set('y', y).role('y', 'active')
      t.step('take', `take gives you ${y} and leaves an empty text. Nothing has to shift.`)
      S.clear().set('z', list[1]).role('z', 'active')
      t.step('clone', 'clone leaves the original where it is, and costs a copy.')
      S.clear()
      t.step('after', 'Three ways out, and after each one the list is whole.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, owner, move, copy, call, out]
