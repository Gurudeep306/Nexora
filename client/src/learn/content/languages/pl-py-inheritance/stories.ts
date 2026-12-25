import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { story } from '../../dsa/story'
import { oneOf, typed } from '../own'

/* Inheritance, before any code: one extra page and a rule book, a lemon cake, desks in an office, a player with a queue. */

const rules = story({
  id: 'pl-py-inh-story-rules',
  title: 'One extra page, and the big book',
  blurb: 'You work with circles. Your page says what is special. The book holds the rest.',
  legend: { active: 'read here', dim: 'not on this one' },
  inputs: [{ name: 'q', label: 'You look for', type: 'string', default: 'name', hint: 'name, area, colour or price' }],
  random: () => ({ q: ['name', 'area', 'colour', 'price'][rint(0, 3)] }),
  plain: [
    ['start', 'a page for circles, a book for all shapes'],
    ['page', 'look at your own page first'],
    ['here', '    it is there: done'],
    ['book', 'not there: look into the book'],
    ['none', 'not in the book either: no rule'],
  ],
  play: (t, v) => {
    const q = oneOf(v.q, ['name', 'area', 'colour', 'price'] as const)
    const P = t.array('page', ['area'], { label: 'your page: circles', index: false })
    const B = t.array('book', ['name', 'area', 'colour'], { label: 'the book: all shapes', index: false })
    t.step('start', `You want the rule for “${q}”. The page is short, because it has only what differs.`)
    if (q === 'area') {
      P.role(0, 'active')
      t.step('page', 'First your own page. “area” is there.')
      t.step('here', 'Take this one. The book has a rule for “area” too, but you never get that far.')
      return
    }
    P.role(0, 'dim')
    t.step('page', `First your own page. Nothing about “${q}”.`)
    const i = ['name', 'area', 'colour'].indexOf(q)
    if (i < 0) {
      for (let k = 0; k < 3; k++) B.role(k, 'dim')
      t.step('none', `The book has nothing about “${q}” either. There is no other place to look.`)
      return
    }
    B.role(i, 'active')
    t.step('book', `Then the book. There it is: the rule for “${q}”, written once for every shape.`)
  },
})

const cake = story({
  id: 'pl-py-inh-story-cake',
  title: '“Make the basic cake. Then add …”',
  blurb: 'A recipe that is one line long, because the rest stands on another page.',
  legend: { write: 'done now' },
  inputs: [{ name: 'x', label: 'Add', type: 'string', default: 'lemon', hint: 'up to 6 letters' }],
  random: () => ({ x: ['lemon', 'cocoa', 'nuts', 'mango'][rint(0, 3)] }),
  plain: [
    ['open', 'open your recipe'],
    ['go', '“make the basic cake”: go to page 10'],
    ['basic', '    do what stands on page 10'],
    ['back', 'come back to your own page'],
    ['add', 'add what is yours'],
  ],
  play: (t, v) => {
    const x = typed(v.x, /^[a-z]{1,6}$/i, 'Type a word of 1 to 6 English letters.')
    const W = t.array('where', ['your page'], { label: 'you are reading', index: false })
    const C = t.array('bowl', [], { label: 'in the bowl', index: false, capacity: 4 })
    t.step('open', `The ${x} cake. The recipe has two lines.`)
    W.set(0, 'page 10')
    t.step('go', 'Line 1: “Make the basic cake, page 10.” So go there. Your page waits.')
    ;['flour', 'eggs', 'sugar'].forEach((y, i) => {
      C.clear()
      C.push(y)
      C.role(i, 'write')
      t.step('basic', `Page 10 says: ${y}. It goes into your bowl, not into another one.`)
    })
    C.clear()
    W.set(0, 'your page')
    t.step('back', 'Page 10 is finished. Go back to where you were.')
    C.push(x)
    C.role(3, 'write')
    t.step('add', `Line 2: ${x}. If page 10 gets better next year, your cake gets better too.`)
  },
})

const JOB: Record<string, string> = { stamp: 'stamped', sign: 'signed', file: 'filed' }
const office = story({
  id: 'pl-py-inh-story-office',
  title: 'The form goes from desk to desk',
  blurb: 'Each desk does one small thing, then says: pass it on.',
  legend: { active: 'the form is here', done: 'has done its part', write: 'new on the form' },
  inputs: [{ name: 'd', label: 'Desks in order', type: 'string', default: 'stamp sign file', hint: 'stamp, sign and file, any order' }],
  random: () => ({ d: ['stamp sign file', 'sign stamp file', 'sign file', 'file stamp sign'][rint(0, 3)] }),
  plain: [
    ['line', 'the desks stand in one line'],
    ['work', 'this desk does its part'],
    ['pass', 'it passes the form to the next desk'],
    ['last', 'no desk is left: the form comes back'],
  ],
  play: (t, v) => {
    const d = typed(v.d, /^(?:(stamp|sign|file)(?!.*\b\1\b)\s*){1,3}$/, 'Type stamp, sign and file, each at most once, with spaces.').split(/\s+/)
    const D = t.array('desks', d, { label: 'desks', index: false })
    const F = t.array('form', [], { label: 'on the form', index: false, capacity: 3 })
    t.step('line', 'The line is fixed before the form comes in. No desk has to know who works at the others.')
    d.forEach((x, i) => {
      D.clear()
      for (let k = 0; k < i; k++) D.role(k, 'done')
      D.role(i, 'active')
      F.push(JOB[x])
      t.step('work', `The desk “${x}” does its one job.`)
      if (i < d.length - 1) t.step('pass', 'Then it passes the form on. It doesn’t say to whom: just the next in line.')
    })
    D.clear()
    for (let k = 0; k < d.length; k++) D.role(k, 'done')
    t.step('last', 'Every desk had it once. A desk that forgets to pass it on would stop the form there.')
  },
})

const player = story({
  id: 'pl-py-inh-story-player',
  title: 'The player has a queue',
  blurb: 'Friends may add songs and hear the next one. May they also mix up the queue?',
  legend: { active: 'played now', new: 'added at the end' },
  inputs: [{ name: 's', label: 'Songs waiting', type: 'string', default: 'Lahar Safar', hint: '2 or 3 words of up to 6 letters' }],
  random: () => ({ s: ['Lahar Safar', 'Dhun Raat Megh', 'Umeed Dil'][rint(0, 2)] }),
  plain: [
    ['start', 'the queue is inside the player'],
    ['add', 'button “add”: goes to the end'],
    ['next', 'button “next”: the first one plays'],
    ['no', 'push a song into the middle: no button'],
    ['done', 'two buttons are all there is'],
  ],
  play: (t, v) => {
    const s = typed(v.s, /^[a-z]{1,6}(\s+[a-z]{1,6}){1,2}$/i, 'Type 2 or 3 words of up to 6 English letters.').split(/\s+/)
    const Q = t.array('queue', s, { label: 'inside the player', index: false, capacity: 4 })
    const N = t.array('now', ['–'], { label: 'playing', index: false })
    t.step('start', 'The player is no queue. It has one, behind the cover.')
    Q.push('Ghar')
    Q.role(Q.length - 1, 'new')
    t.step('add', 'A friend presses “add”, for Ghar. The player puts it at the end.')
    Q.clear()
    const x = Q.get(0)
    Q.remove(0)
    N.set(0, x ?? '')
    N.role(0, 'active')
    t.step('next', `Someone presses “next”. The player takes ${x} from the front of its queue.`)
    N.clear()
    t.step('no', 'Another friend wants to push in a song at the front. There is no button for that.')
    t.step('done', 'If the player were a queue, everything a queue can do would be open to everyone.')
  },
})

export const stories: Algorithm[] = [rules, cake, office, player]
