import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* defer and panic, before any code: doors on the way in and out, two notes on a fridge, a house on fire, a belt of parcels. */

const doors = story({
  id: 'pl-go-de-story-doors',
  title: 'Three doors, and the phone',
  blurb: 'Whoever opens a door writes “shut it” on a pile. On the way out, the pile is worked off from the top.',
  legend: { active: 'opened now', write: 'shut now' },
  inputs: [num('ring', 'The phone rings after door', 3, 1, 3)],
  random: () => ({ ring: String(rint(1, 3)) }),
  plain: [
    ['start', 'three doors, and an empty pile'],
    ['open', 'open a door, write “shut it”'],
    ['ring', 'the phone rings: go out'],
    ['shut', 'shut the door on top of the pile'],
    ['done', 'the pile is empty'],
  ],
  play: (t, v) => {
    const ring = whole(v.ring, 1, 3, 'a door')
    const names = ['A', 'B', 'C']
    const D = t.grid('doors', [names, ['', '', '']], { label: 'the way in', rowLabels: ['door', 'it is'], colLabels: ['', '', ''] })
    const P = t.array('pile', [], { label: 'the pile: “shut it”', index: false, capacity: 3 })
    t.step('start', 'You go in through A, then B, then C. All of them should be shut again when you leave.')
    for (let i = 0; i < ring; i++) {
      D.clear()
      P.clear()
      D.set(1, i, 'open')
      D.role(1, i, 'active')
      P.push(names[i])
      t.step('open', `You open ${names[i]}, and write it on the pile at once. Later you might forget.`)
    }
    D.clear()
    t.step('ring', ring < 3 ? `The phone rings. You leave at once, and never come to ${names[ring]}.` : 'You are in. The phone rings, and you have to leave.')
    for (let i = ring - 1; i >= 0; i--) {
      D.clear()
      D.set(1, i, 'shut')
      D.role(1, i, 'write')
      P.remove(i)
      t.step('shut', `On top of the pile: ${names[i]}. You shut it.`)
    }
    D.clear()
    t.step('done', ring < 3 ? 'All that you opened is shut. Nothing was on the pile for the others.' : 'All are shut, the last one first. In the other order you would lock yourself in.')
  },
})

const note = story({
  id: 'pl-go-de-story-note',
  title: 'Two notes on the fridge',
  blurb: 'A note with a number stays as it is. A note that says “look in the book” is always right.',
  legend: { active: 'read now', write: 'just written' },
  inputs: [num('owed', 'You owe in the morning, in rupees', 3, 0, 9)],
  random: () => ({ owed: String(rint(1, 9)) }),
  plain: [
    ['start', 'the book says what you owe'],
    ['number', 'note 1: write down the number'],
    ['look', 'note 2: write “look in the book”'],
    ['more', 'you buy milk: the book changes'],
    ['one', 'evening: read note 1'],
    ['two', 'read note 2, and look'],
  ],
  play: (t, v) => {
    const n = whole(v.owed, 0, 9, 'an amount')
    const B = t.array('book', [n], { label: 'in the book', index: false, inline: true })
    const N = t.array('notes', ['', ''], { label: 'on the fridge', index: false, inline: true })
    t.step('start', `In the morning you owe the shop ${n}. In the evening you want to pay.`)
    N.set(0, n)
    N.role(0, 'write')
    t.step('number', `Note 1 says ${n}. The number is copied now.`)
    N.clear()
    N.set(1, 'look')
    N.role(1, 'write')
    t.step('look', 'Note 2 has no number. It says what to do: look in the book.')
    N.clear()
    B.set(0, n + 2)
    B.role(0, 'write')
    t.step('more', `Milk for 2 more. The book says ${n + 2}. The notes hang there as before.`)
    B.clear()
    N.role(0, 'active')
    t.step('one', `Evening. Note 1 still says ${n}. That is 2 too little.`)
    N.clear()
    N.role(1, 'active')
    B.role(0, 'active')
    t.step('two', `Note 2 sends you to the book: ${n + 2}. That is right.`)
  },
})

const fire = story({
  id: 'pl-go-de-story-fire',
  title: 'Everybody out',
  blurb: 'In a fire, nobody goes on working. But on the way out, each floor turns off its gas.',
  legend: { active: 'leaves now', write: 'turned off' },
  inputs: [num('floor', 'It burns on floor', 3, 1, 3)],
  random: () => ({ floor: String(rint(1, 3)) }),
  plain: [
    ['start', 'people cook on the lower floors'],
    ['fire', 'fire: all work stops'],
    ['out', 'leave the floor, turn off the gas'],
    ['done', 'on the street: say what happened'],
  ],
  play: (t, v) => {
    const f = whole(v.floor, 1, 3, 'a floor')
    const at = (n: number) => 3 - n
    const H = t.grid('house', [3, 2, 1].map((n) => [n <= f ? 'on' : '']), { label: 'the house', rowLabels: ['floor 3', 'floor 2', 'floor 1'], colLabels: ['gas'] })
    t.step('start', f === 3 ? 'The gas is on, on every floor.' : `The gas is on, up to floor ${f}. Nobody is above.`)
    H.role(at(f), 0, 'active')
    t.step('fire', `Fire on floor ${f}! Nobody finishes the soup first.`)
    for (let n = f; n >= 1; n--) {
      H.clear()
      H.set(at(n), 0, 'off')
      H.role(at(n), 0, 'write')
      t.step('out', `Floor ${n} is left. One thing is done on the way out: the gas goes off.`)
    }
    H.clear()
    t.step('done', `All are on the street, and all the gas is off. The fire brigade hears: “Fire on floor ${f}”.`)
  },
})

const parcels = story({
  id: 'pl-go-de-story-parcels',
  title: 'A parcel bursts open',
  blurb: 'With a net under the belt, one bad parcel does not stop the others.',
  legend: { active: 'on the belt now', write: 'sorted', removed: 'burst: in the net' },
  inputs: [{ name: 'ok', label: 'Good 1, bad 0 (1 to 4 parcels)', type: 'array', default: '1 0 1', maxLen: 4 }],
  random: () => ({ ok: Array.from({ length: 4 }, () => rint(0, 1)).join(' ') }),
  plain: [
    ['start', 'parcels on a belt, a net below'],
    ['next', 'take the next parcel'],
    ['good', 'it holds: sort it'],
    ['burst', 'it bursts: the net catches it'],
    ['done', 'report what is in the net'],
  ],
  play: (t, v) => {
    const a = wholes(v.ok, 0, 1, 1, 4)
    const P = t.array('belt', a, { label: 'the belt', index: false, inline: true })
    const S = t.array('sorted', [], { label: 'sorted', index: false, inline: true, capacity: a.length })
    const N = t.array('net', [], { label: 'the net', index: false, inline: true, capacity: a.length })
    t.step('start', 'Without the net, the first bad parcel would stop the whole belt.')
    a.forEach((ok, i) => {
      P.clear()
      S.clear()
      N.clear()
      P.role(i, 'active')
      t.step('next', `Parcel ${i + 1} is lifted.`)
      P.clear()
      const to = ok ? S : N
      to.push(i + 1)
      to.role(to.length - 1, ok ? 'write' : 'removed')
      t.step(ok ? 'good' : 'burst', ok ? `It holds. Parcel ${i + 1} is sorted.` : `It bursts! The net catches it, and the belt runs on.`)
    })
    S.clear()
    N.clear()
    const bad = a.filter((x) => !x).length
    t.step('done', bad ? `${a.length - bad} sorted, ${bad} in the net. Somebody hears about ${bad === 1 ? 'it' : 'them'}: a net must not hide anything.` : 'All are sorted. The net was there, and stayed empty.')
  },
})

export const stories: Algorithm[] = [doors, note, fire, parcels]
