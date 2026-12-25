import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Traits, before any code: a till that asks one question, and cards with a printed greeting. */

/** One question, and each thing has its own way to the answer. */
const till = story({
  id: 'pl-rust-tra-story-till',
  title: 'What do you cost?',
  blurb: 'Three things lie on the counter. The till asks each one the same question.',
  legend: { active: 'is asked now', done: 'added up' },
  inputs: [num('c', 'Cups in the pot of tea', 2, 1, 9), num('p', 'Pages in the book', 300, 10, 990)],
  random: () => ({ c: String(rint(1, 9)), p: String(rint(1, 99) * 10) }),
  plain: [
    ['start', 'the till knows only one question'],
    ['ask', '“what do you cost?”'],
    ['answer', '    the thing works it out itself'],
    ['done', 'the total'],
  ],
  play: (t, v) => {
    const c = whole(v.c, 1, 9, 'a number of cups')
    const p = whole(v.p, 10, 990, 'a number of pages')
    const things = [
      { name: 'tea', price: c * 10, how: `${c} cup${c === 1 ? '' : 's'} at 10 rupees` },
      { name: 'book', price: 50 + Math.trunc(p / 10), how: `50 rupees, and 1 for every 10 of its ${p} pages` },
      { name: 'pen', price: 5, how: 'always 5 rupees' },
    ]
    const G = t.grid('counter', [things.map((x) => x.name), ['', '', '']], { label: 'on the counter', rowLabels: ['thing', 'price'], colLabels: ['1', '2', '3'], dense: true })
    const S = t.array('sum', [0], { label: 'the till shows', index: false })
    let sum = 0
    t.step('start', 'The till has no list of prices. It doesn’t know what cups or pages are.')
    things.forEach((x, i) => {
      G.clear()
      for (let k = 0; k < i; k++) G.role(1, k, 'done')
      G.role(0, i, 'active')
      t.step('ask', `The ${x.name}: “What do you cost?”`)
      sum += x.price
      G.set(1, i, x.price)
      S.set(0, sum)
      t.step('answer', `${x.how[0].toUpperCase()}${x.how.slice(1)}: ${x.price}. The till adds it: ${sum}.`)
    })
    G.clear()
    t.step('done', `${sum} rupees. One question, three ways to the answer. A fourth thing needs an answer of its own, and the till stays as it is.`)
  },
})

const PEOPLE = ['Asha', 'Om', 'Ravi', 'Zoya']
/** A printed line that anyone may replace. */
const cards = story({
  id: 'pl-rust-tra-story-cards',
  title: 'Cards with a printed greeting',
  blurb: 'Four people sign a card. “Hi” is printed on each one. Everybody has to write a name.',
  legend: { active: 'writing now', write: 'crossed out, own word' },
  inputs: [num('who', 'Who crosses it out, 0 for nobody', 3, 0, 4)],
  random: () => ({ who: String(rint(0, 4)) }),
  plain: [
    ['start', '“Hi” is printed, the name is blank'],
    ['name', 'the next one writes a name'],
    ['own', '    and an own word instead of “Hi”'],
    ['done', 'who had to write how much?'],
  ],
  play: (t, v) => {
    const who = whole(v.who, 0, 4, 'a person')
    const G = t.grid('cards', [PEOPLE.map(() => 'Hi'), PEOPLE.map(() => '')], { label: 'four cards', rowLabels: ['greeting', 'name'], colLabels: ['1', '2', '3', '4'], dense: true })
    t.step('start', 'Four cards from the same printer. A name can’t be printed: only its owner knows it.')
    PEOPLE.forEach((p, i) => {
      G.clear()
      G.set(1, i, p)
      G.role(1, i, 'active')
      if (i + 1 === who) {
        G.set(0, i, 'Yo')
        G.role(0, i, 'write')
        t.step('own', `${p} writes the name, and crosses out “Hi” for “Yo”. That changes this one card only.`)
      } else t.step('name', `${p} writes the name. The greeting is there already.`)
    })
    G.clear()
    t.step('done', who ? 'Four names and one greeting were written by hand. The other three greetings came for free.' : 'Only the four names were written by hand. All greetings came for free.')
  },
})

export const stories: Algorithm[] = [till, cards]
