import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Iterators, before any code: a roll of tickets, and a cook who waits for orders. */

/** One at a time, until it says "empty". */
const tickets = story({
  id: 'pl-rust-it-story-tickets',
  title: 'Press for a ticket',
  blurb: 'Each press gives one ticket. You can’t see how many are left on the roll.',
  legend: { active: 'the one you just got' },
  inputs: [num('n', 'Tickets on the roll', 3, 0, 5)],
  random: () => ({ n: String(rint(0, 5)) }),
  plain: [
    ['start', 'stand in front of the machine'],
    ['press', 'press: out comes the next ticket'],
    ['empty', 'press: it says “empty”, so stop'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 5, 'a number of tickets')
    const H = t.array('hand', [], { label: 'tickets in your hand', index: false })
    const P = t.array('press', [0], { label: 'times you pressed', index: false })
    t.step('start', 'How many are on the roll? The machine doesn’t say, and you need not know.')
    for (let k = 1; k <= n; k++) {
      H.clear()
      H.push(40 + k)
      H.role(k - 1, 'active')
      P.set(0, k)
      t.step('press', `Out comes ${40 + k}. The machine remembers how far it is.`)
    }
    H.clear()
    P.set(0, n + 1)
    t.step('empty', n ? `“Empty.” So you stop. ${n} ticket${n === 1 ? '' : 's'}, and ${n + 1} presses: the last one only told you that it is over.` : '“Empty”, at the very first press. The same rule works for a roll with nothing on it.')
  },
})

const PLATES = 5
/** Working ahead against waiting to be asked. */
const cook = story({
  id: 'pl-rust-it-story-cook',
  title: 'Two cooks',
  blurb: 'One cooks the whole menu in the morning. The other cooks a plate when somebody asks for it.',
  legend: { active: 'just cooked', done: 'served', removed: 'thrown away' },
  inputs: [num('n', 'Plates ordered', 2, 0, 5)],
  random: () => ({ n: String(rint(0, 5)) }),
  plain: [
    ['ahead', 'the first cook makes all five now'],
    ['wait', 'the second one writes down the plan'],
    ['order', 'an order: only now is a plate made'],
    ['done', 'closing time: what is left over?'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, PLATES, 'a number of plates')
    const A = t.array('ahead', [1, 2, 3, 4, 5], { label: 'cooked ahead', index: false })
    const B = t.array('asked', ['', '', '', '', ''], { label: 'cooked when asked', index: false })
    t.step('ahead', 'Morning. The first cook has five plates ready. Nobody has asked for any.')
    t.step('wait', 'The second cook knows how to make each plate, and waits.')
    for (let k = 0; k < n; k++) {
      B.clear()
      for (let j = 0; j < k; j++) B.role(j, 'done')
      for (let j = 0; j <= k; j++) A.role(j, 'done')
      B.set(k, k + 1)
      B.role(k, 'active')
      t.step('order', `Order ${k + 1}. The first cook takes a plate from the shelf, the second makes it now.`)
    }
    B.clear()
    for (let k = 0; k < PLATES; k++) {
      if (k < n) B.role(k, 'done')
      A.role(k, k < n ? 'done' : 'removed')
    }
    const over = PLATES - n
    t.step('done', over ? `${n === 0 ? 'Nobody came' : `Every guest was served by both`}. The first cook throws ${over} plate${over === 1 ? '' : 's'} away, the second none.` : 'All five were ordered. This time both did the same work.')
  },
})

export const stories: Algorithm[] = [tickets, cook]
