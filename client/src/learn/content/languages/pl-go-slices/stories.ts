import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Slices, before any code: a frame on a strip, one notebook for two, the address of a shop, a line of people. */

const strip = story({
  id: 'pl-go-sl-story-strip',
  title: 'Three days on a strip of paper',
  blurb: 'Lay a frame on the strip, and move only the frame.',
  legend: { window: 'inside the frame' },
  inputs: [num('day', 'The frame begins on day', 1, 1, 3)],
  random: () => ({ day: String(rint(1, 3)) }),
  plain: [
    ['start', 'the strip lies on the table'],
    ['lay', 'lay the frame on three days'],
    ['move', 'other days? move the frame by one'],
    ['done', 'at the end of the strip: stop'],
  ],
  play: (t, v) => {
    const day = whole(v.day, 1, 3, 'a day')
    const rain = [12, 0, 7, 30, 4]
    const S = t.array('strip', rain, { label: 'rain in mm, day 1 to day 5', index: false })
    const frame = (d: number) => S.clear().range([{ from: d - 1, to: d + 1, role: 'window' }])
    const seen = (d: number) => rain.slice(d - 1, d + 2).join(', ')
    t.step('start', 'Five days of rain on one strip of paper.')
    frame(day)
    t.step('lay', `The frame lies on days ${day} to ${day + 2}: ${seen(day)}. Nothing was copied.`)
    for (let d = day + 1; d <= 3; d++) {
      frame(d)
      t.step('move', `One day further: ${seen(d)}. Only the frame has moved.`)
    }
    t.step('done', 'The strip ends here. It is the same strip as before, with the same five numbers.')
  },
})

const notes = story({
  id: 'pl-go-sl-story-notes',
  title: 'One notebook for two',
  blurb: 'Both have read the same two lines. Both think that the next line is theirs.',
  legend: { active: 'just written', removed: 'written over' },
  inputs: [num('copy', 'Ravi copies first: 1 is yes, 0 is no', 0, 0, 1)],
  random: () => ({ copy: String(rint(0, 1)) }),
  plain: [
    ['start', 'two lines are written'],
    ['copy', 'Ravi copies them, or not'],
    ['asha', 'Asha writes the third line'],
    ['ravi', 'Ravi writes a third line, too'],
    ['done', 'Asha looks at the notes again'],
  ],
  play: (t, v) => {
    const copies = whole(v.copy, 0, 1, 'a number') === 1
    const N = t.array('notes', ['tea', 'egg', '', ''], { label: 'the notebook of Asha' })
    t.step('start', 'Asha and Ravi have both read lines 0 and 1. Each wants to go on in line 2.')
    const R = copies ? t.array('own', ['tea', 'egg', '', ''], { label: 'the copy of Ravi' }) : null
    t.step('copy', copies ? 'Ravi copies the two lines into another notebook.' : 'Ravi goes on in the same notebook. That is quicker.')
    N.set(2, 'oil')
    N.role(2, 'active')
    t.step('asha', 'Asha writes oil into line 2.')
    N.clear()
    const mine = R ?? N
    mine.set(2, 'jam')
    mine.role(2, R ? 'active' : 'removed')
    t.step('ravi', copies ? 'Ravi writes jam into line 2 of the copy.' : 'For Ravi, line 2 comes next, too. So jam goes there, over the oil.')
    mine.clear()
    t.step('done', copies ? 'The oil of Asha is still there. Two notebooks, and no quarrel.' : 'The oil is gone. In its place, Asha finds a line that somebody else wrote.')
  },
})

const address = story({
  id: 'pl-go-sl-story-address',
  title: 'The address of a shop',
  blurb: 'The helper gets a card with the address, not the shop.',
  legend: { active: 'just changed' },
  inputs: [num('house', 'Your shop is in house', 2, 0, 3)],
  random: () => ({ house: String(rint(0, 3)) }),
  plain: [
    ['start', 'your card says where the shop is'],
    ['card', 'the helper copies the card'],
    ['paint', 'the helper paints the shop'],
    ['move', 'the helper opens one next door'],
    ['done', 'read your own card again'],
  ],
  play: (t, v) => {
    const house = whole(v.house, 0, 3, 'a house')
    const S = t.array('street', [0, 1, 2, 3, 4].map((i) => (i === house ? 'old' : '')), { label: 'the street' })
    const Y = t.array('you', [house], { label: 'your card', index: false })
    t.step('start', `Your shop is in house ${house}. That is what your card says.`)
    const H = t.array('helper', [house], { label: 'the card of the helper', index: false })
    H.role(0, 'active')
    t.step('card', 'The helper copies the address. Two cards now, and still one shop.')
    H.clear()
    S.set(house, 'red')
    S.role(house, 'active')
    t.step('paint', `The helper goes to house ${house} and paints it red. You see that, too.`)
    S.clear()
    S.set(house + 1, 'new')
    H.set(0, house + 1)
    H.role(0, 'active')
    t.step('move', `Now the helper opens a shop in house ${house + 1} and writes that on the card.`)
    H.clear()
    Y.role(0, 'active')
    t.step('done', `Your card still says ${house}. To learn of the new shop, you need the card back.`)
  },
})

const line = story({
  id: 'pl-go-sl-story-line',
  title: 'Who has a ticket may stay',
  blurb: 'Go along the line once. Whoever may stay moves up to the front.',
  legend: { active: 'asked now', window: 'may stay' },
  inputs: [{ name: 'has', label: 'Tickets, 1 or 0 (2 to 5 people)', type: 'array', default: '1 0 1 0 1', maxLen: 5 }],
  random: () => ({ has: rarr(5, 0, 1).join(' ') }),
  plain: [
    ['start', 'nobody has been asked yet'],
    ['ask', 'ask the next person'],
    ['stay', '    ticket: move up behind the others'],
    ['go', '    no ticket: leave them standing'],
    ['done', 'send away all behind the last ticket'],
  ],
  play: (t, v) => {
    const has = wholes(v.has, 0, 1, 2, 5)
    const Q = t.array('line', has.map((x, i) => `${'ABCDE'[i]}${x ? '✓' : ''}`), { label: 'the line, front on the left' })
    let kept = 0
    const paint = (now?: number) => {
      Q.clear()
      Q.range(kept ? [{ from: 0, to: kept - 1, role: 'window' }] : [])
      if (now !== undefined) Q.role(now, 'active')
    }
    t.step('start', 'A ✓ is a ticket. Nobody has been asked yet.')
    has.forEach((x, i) => {
      const who = 'ABCDE'[i]
      paint(i)
      t.step('ask', `${who}, do you have a ticket?`)
      if (x) {
        const at = kept
        if (i !== kept) Q.swap(kept, i)
        kept++
        paint()
        t.step('stay', at === i ? `Yes. ${who} stays at place ${at}.` : `Yes. ${who} moves up to place ${at}. Whoever stood there had no ticket.`)
      } else t.step('go', `No. The next one who may stay will get place ${kept}.`)
    })
    while (Q.length > kept) Q.remove(Q.length - 1)
    paint()
    t.step('done', kept ? `${kept} may stay, in the old order. We went along the line once.` : 'Nobody had a ticket. The line is empty.')
  },
})

export const stories: Algorithm[] = [strip, notes, address, line]
