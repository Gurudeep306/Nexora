import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { typed } from '../own'

/* Data, before any code: a thick book, the bag of a postman, a date on a ticket, a form that goes out and one that comes in. */

const PAGES = ['om', 'eva', 'ria', 'eva', 'ali']
const book = story({
  id: 'pl-go-da-story-book',
  title: 'One page at a time',
  blurb: 'Look for a name in a thick book. Only one page is open, and only the note stays.',
  legend: { active: 'the open page', dim: 'read and forgotten', write: 'noted' },
  inputs: [{ name: 'who', label: 'Look for (om, eva, ria, ali or another)', type: 'string', default: 'eva' }],
  random: () => ({ who: ['om', 'eva', 'ria', 'ali', 'zoe'][rint(0, 4)] }),
  plain: [
    ['start', 'the book is shut'],
    ['turn', 'turn to the next page'],
    ['note', '    the name? note the page'],
    ['done', 'no page left: read the note'],
  ],
  play: (t, v) => {
    const who = typed(v.who, /^[a-z]{1,8}$/i, 'Type one name, such as eva.').toLowerCase()
    const B = t.array('book', PAGES.map(() => '?'), { label: 'the book, one name on a page' })
    const N = t.array('note', [], { label: 'your note', index: false, capacity: 2 })
    t.step('start', `Nobody has to know how many pages there are. You look for ${who}.`)
    PAGES.forEach((p, i) => {
      B.clear()
      N.clear()
      if (i) B.set(i - 1, '·')
      for (let k = 0; k < i; k++) B.role(k, 'dim')
      B.set(i, p)
      B.role(i, 'active')
      t.step('turn', `Page ${i}: ${p}.${p === who ? '' : ' Not the one. Forget this page.'}`)
      if (p === who) {
        N.push(i)
        N.role(N.length - 1, 'write')
        t.step('note', `That is the name. Note the ${i}, and forget the page.`)
      }
    })
    B.clear()
    N.clear()
    B.set(PAGES.length - 1, '·')
    for (let k = 0; k < PAGES.length; k++) B.role(k, 'dim')
    t.step('done', N.length ? `The note says: page ${N.values().join(' and ')}. A book with a million pages needs no more room in your head.` : `The note is empty: ${who} is not in the book.`)
  },
})

const post = story({
  id: 'pl-go-da-story-post',
  title: 'The bag of the postman',
  blurb: 'Drive when the bag is full, and once more at the end.',
  legend: { active: 'put into the bag', done: 'has arrived' },
  inputs: [num('letters', 'Letters today', 5, 1, 7)],
  random: () => ({ letters: String(rint(1, 7)) }),
  plain: [
    ['start', 'the bag holds three letters'],
    ['put', 'put a letter into the bag'],
    ['drive', '    bag full: drive, empty it'],
    ['last', 'no letter left: drive once more'],
  ],
  play: (t, v) => {
    const n = whole(v.letters, 1, 7, 'a number')
    const B = t.array('bag', [], { label: 'the bag', capacity: 3, index: false, inline: true })
    const D = t.array('there', [], { label: 'arrived', capacity: 7, index: false, dense: true, inline: true })
    let drives = 0
    const drive = () => {
      const all = B.values()
      while (B.length) B.remove(0)
      B.clear()
      for (const x of all) D.push(x)
      drives++
    }
    t.step('start', `${n} letter${n === 1 ? '' : 's'} to deliver. The bag is empty.`)
    for (let i = 1; i <= n; i++) {
      B.clear()
      B.push('ABCDEFG'[i - 1])
      B.role(B.length - 1, 'active')
      t.step('put', `Letter ${'ABCDEFG'[i - 1]} goes into the bag. ${B.length === 3 ? 'Now it is full.' : 'Nobody has got it yet.'}`)
      if (B.length === 3) {
        drive()
        t.step('drive', 'One drive for three letters. The bag is empty again.')
      }
    }
    if (B.length) {
      const left = B.length
      drive()
      t.step('last', `${left === 1 ? 'One letter was' : `${left} letters were`} still in the bag. This last drive is easy to forget. ${drives} drive${drives === 1 ? '' : 's'} for ${n} letter${n === 1 ? '' : 's'}.`)
    } else t.step('last', `The bag happens to be empty. ${drives} drive${drives === 1 ? '' : 's'} for ${n} letters, and none is forgotten.`)
  },
})

const ticket = story({
  id: 'pl-go-da-story-ticket',
  title: 'What does 03/04 mean?',
  blurb: 'One known day, written in the same way, answers it: 2 January.',
  legend: { pick: 'the day' },
  inputs: [num('first', 'The day comes first: 1 is yes, 0 is no', 1, 0, 1)],
  random: () => ({ first: String(rint(0, 1)) }),
  plain: [
    ['start', 'a ticket, and nobody to ask'],
    ['example', 'find a day you know: 2 January'],
    ['learn', 'where does its 2 stand?'],
    ['read', 'the day of the ticket stands there, too'],
  ],
  play: (t, v) => {
    const first = whole(v.first, 0, 1, 'a number') === 1
    const at = first ? 0 : 1
    const T = t.array('ticket', ['03', '04'], { label: 'on the ticket', index: false })
    t.step('start', 'Is this 3 April or 4 March? Both are possible.')
    const E = t.array('known', first ? ['02', '01'] : ['01', '02'], { label: '2 January, same printer', index: false })
    t.step('example', `An old ticket from the same office. You know that it was for 2 January.`)
    E.role(at, 'pick')
    t.step('learn', `The 2 stands ${first ? 'first' : 'second'}. So this office writes the day ${first ? 'first' : 'second'}.`)
    E.clear()
    T.role(at, 'pick')
    t.step('read', `Then the day here is the ${first ? '3, and it is 3 April' : '4, and it is 4 March'}. One example was enough.`)
  },
})

const form = story({
  id: 'pl-go-da-story-form',
  title: 'Filling in the form for a parcel',
  blurb: 'Your notes stay at home. What the other side needs goes onto the form, under its name.',
  legend: { active: 'your note', write: 'on the form', removed: 'stays at home' },
  inputs: [num('kg', 'Weight in kg', 4, 1, 99)],
  random: () => ({ kg: String(rint(1, 20)) }),
  plain: [
    ['start', 'your notes, in your own way'],
    ['fill', 'write it on the line with that name'],
    ['skip', 'only for you? leave it out'],
    ['done', 'send the form, not the notes'],
  ],
  play: (t, v) => {
    const kg = whole(v.kg, 1, 99, 'a weight')
    const N = t.array('notes', ['pen', kg, 'red'], { label: 'your notes', index: false })
    const F = t.grid('form', [['', '']], { label: 'the form', colLabels: ['goods', 'kg'] })
    t.step('start', `Your notes say: pen, ${kg}, red. What is red? Only you know that.`)
    N.role(0, 'active')
    F.set(0, 0, 'pen')
    F.role(0, 0, 'write')
    t.step('fill', 'pen is what you send. It goes on the line “goods”.')
    N.clear()
    F.clear()
    N.role(1, 'active')
    F.set(0, 1, kg)
    F.role(0, 1, 'write')
    t.step('fill', `${kg} is the weight. On the form, everyone can see that, because the line says kg.`)
    N.clear()
    F.clear()
    N.role(2, 'removed')
    t.step('skip', 'red is the shelf where it lay. That is no business of theirs, so it stays at home.')
    N.clear()
    t.step('done', 'The other office has never seen your notes, and still understands every word.')
  },
})

const order = story({
  id: 'pl-go-da-story-order',
  title: 'An order with an empty line',
  blurb: 'Your list has a plan for everything. The form changes only what it really says.',
  legend: { active: 'read now', write: 'copied', dim: 'skipped' },
  inputs: [num('count', 'Pieces on the form', 3, 0, 9)],
  random: () => ({ count: String([0, 0, 2, 5][rint(0, 3)]) }),
  plain: [
    ['start', 'your list says one piece already'],
    ['copy', 'my list has this line: copy it'],
    ['skip', 'not on my list: skip it'],
    ['keep', 'empty on the form: keep my plan'],
    ['done', 'pack what the list says'],
  ],
  play: (t, v) => {
    const n = whole(v.count, 0, 9, 'a number')
    const F = t.grid('form', [['pen', 'fri', n || '']], { label: 'the form that came', colLabels: ['goods', 'day', 'count'] })
    const L = t.grid('list', [['', 1]], { label: 'your list', colLabels: ['goods', 'count'] })
    const wipe = () => {
      F.clear()
      L.clear()
    }
    t.step('start', 'Your list says one piece already, before you read the form.')
    F.role(0, 0, 'active')
    L.set(0, 0, 'pen')
    L.role(0, 0, 'write')
    t.step('copy', 'goods: your list has such a line. Copy pen.')
    wipe()
    F.role(0, 1, 'dim')
    t.step('skip', 'day: your list has no such line. Leave it, and go on.')
    wipe()
    if (n) {
      F.role(0, 2, 'active')
      L.set(0, 1, n)
      L.role(0, 1, 'write')
      t.step('copy', `count: ${n} takes the place of the 1.`)
    } else t.step('keep', 'count: nothing was written there. So nobody touches your 1.')
    wipe()
    t.step('done', `Pack ${n || 1} pen${(n || 1) === 1 ? '' : 's'}. ${n ? 'The form had the last word.' : 'The empty line did no harm, because you had a plan.'}`)
  },
})

export const stories: Algorithm[] = [book, post, ticket, form, order]
