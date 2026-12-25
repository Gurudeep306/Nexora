import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { typed } from '../own'

/* Interfaces, before any code: rooms with a floor, vouchers at a till, a slip from the office, a sack of post, a sheet on a desk. */

const rooms = story({
  id: 'pl-go-if-story-rooms',
  title: 'How much floor is there?',
  blurb: 'The tiler asks every room the same question, and never asks for its shape.',
  legend: { active: 'asked now', write: 'the answer' },
  inputs: [num('side', 'Side of the square room', 3, 1, 9)],
  random: () => ({ side: String(rint(2, 9)) }),
  plain: [
    ['start', 'three rooms, each with a shape'],
    ['ask', '“How large is your floor?”'],
    ['tell', 'the room works it out in its way'],
    ['done', 'add up the answers'],
  ],
  play: (t, v) => {
    const s = whole(v.side, 1, 9, 'a side')
    const kinds: [string, string, number][] = [
      ['A', `It is square: ${s} times ${s}`, s * s],
      ['B', 'It is long: 2 times 5', 10],
      ['C', 'It is round, with a radius of 2: about 3 times 2 times 2', 12],
    ]
    const G = t.grid('rooms', [kinds.map(([n]) => n), ['', '', '']], { label: 'the rooms', rowLabels: ['room', 'floor'], colLabels: ['', '', ''] })
    t.step('start', 'A is square, B is long, C is round. The tiler needs one number from each.')
    let sum = 0
    kinds.forEach(([n, how, area], i) => {
      G.clear()
      G.role(0, i, 'active')
      t.step('ask', `“Room ${n}, how large is your floor?” The same question as always.`)
      G.clear()
      G.set(1, i, area)
      G.role(1, i, 'write')
      t.step('tell', `${how}. The answer is ${area}.`)
      sum += area
    })
    G.clear()
    t.step('done', `${kinds.map(([, , a]) => a).join(' + ')} = ${sum}. A room with a new shape could come tomorrow, and nothing would change here.`)
  },
})

const vouchers = story({
  id: 'pl-go-if-story-vouchers',
  title: 'Vouchers at the till',
  blurb: 'The till says “take yourself off”. How much that is, the voucher knows.',
  legend: { active: 'this voucher', write: 'the new price' },
  inputs: [num('price', 'Price in rupees', 200, 10, 990)],
  random: () => ({ price: String(rint(5, 60) * 10) }),
  plain: [
    ['start', 'a price, and three vouchers'],
    ['take', 'take the next voucher'],
    ['off', 'it takes itself off the price'],
    ['done', 'no voucher left: pay'],
  ],
  play: (t, v) => {
    let p = whole(v.price, 10, 990, 'a price')
    const kinds: [string, (x: number) => number, string][] = [
      ['−5', () => 5, 'It is a fixed one: 5 rupees'],
      ['10%', (x) => Math.floor(x / 10), 'It is a share: a tenth of the price'],
      ['−9', () => 9, 'A fixed one again: 9 rupees'],
    ]
    const V = t.array('vouchers', kinds.map(([n]) => n), { label: 'vouchers', index: false })
    const P = t.array('price', [p], { label: 'price', index: false })
    t.step('start', `The price is ${p}. The vouchers are of two kinds.`)
    kinds.forEach(([n, f, how], i) => {
      P.clear()
      V.clear()
      V.role(i, 'active')
      t.step('take', `Next one: ${n}. “Take yourself off, please.”`)
      const off = f(p)
      const was = p
      p = Math.max(0, p - off)
      V.clear()
      P.set(0, p)
      P.role(0, 'write')
      t.step('off', `${how}, so ${off}. ${was} becomes ${p}.`)
    })
    P.clear()
    t.step('done', `You pay ${p}. The person at the till never had to ask what kind a voucher is.`)
  },
})

const vote = story({
  id: 'pl-go-if-story-vote',
  title: 'Come back in three years',
  blurb: 'A good “no” says why, and how much is missing.',
  legend: { active: 'looked at', write: 'on the slip' },
  inputs: [num('age', 'Your age', 15, 1, 99)],
  random: () => ({ age: String(rint(10, 24)) }),
  plain: [
    ['start', 'you come to the voting desk'],
    ['ask', 'are you 18 or older?'],
    ['in', 'yes: no slip, go in'],
    ['slip', 'no: write a slip with the facts'],
    ['use', 'anyone can use what is on it'],
  ],
  play: (t, v) => {
    const age = whole(v.age, 1, 99, 'an age')
    const A = t.array('age', [age], { label: 'your age', index: false })
    const S = t.array('slip', [], { label: 'on the slip', index: false, capacity: 1 })
    t.step('start', 'The desk may let you in, or send you home.')
    A.role(0, 'active')
    t.step('ask', `${age}. Is that 18 or more? ${age >= 18 ? 'Yes.' : 'No.'}`)
    A.clear()
    if (age >= 18) {
      t.step('in', 'You get no slip. “No slip” means that all is well.')
      return
    }
    const n = 18 - age
    S.push(n)
    S.role(0, 'write')
    t.step('slip', `18 minus ${age} is ${n}. That goes on the slip.`)
    S.clear()
    t.step('use', `You read: “Come back in ${n} year${n === 1 ? '' : 's'}.” And your calendar can take the ${n} and set a reminder.`)
  },
})

const post = story({
  id: 'pl-go-if-story-post',
  title: 'Sorting a sack of post',
  blurb: 'In the sack, everything is just “something”. Look at it, and it gets a pile.',
  legend: { active: 'taken out', write: 'put here' },
  inputs: [{ name: 'sack', label: 'In the sack: L letter, P parcel, ? something else', type: 'string', default: 'L P ? L' }],
  random: () => ({ sack: ['L P ? L', 'P P L', '? L P P', 'L ? ? P'][rint(0, 3)] }),
  plain: [
    ['start', 'a sack full of “something”'],
    ['take', 'take one out, and look at it'],
    ['letter', '    a letter: to the letters'],
    ['parcel', '    a parcel: to the parcels'],
    ['rest', '    neither: to the rest'],
    ['done', 'the sack is empty'],
  ],
  play: (t, v) => {
    const sack = typed(v.sack, /^[LP?]( [LP?]){1,4}$/i, 'Type 2 to 5 of L, P and ?, with spaces between them.').toUpperCase().split(' ')
    const G = t.grid('piles', [sack.map(() => '…'), ...[1, 2, 3].map(() => sack.map(() => ''))], { label: 'the post', rowLabels: ['in the sack', 'letters', 'parcels', 'the rest'], dense: true })
    t.step('start', 'From outside, all of them look alike.')
    sack.forEach((x, i) => {
      G.clear()
      G.set(0, i, x)
      G.role(0, i, 'active')
      t.step('take', x === '?' ? 'What is this? An umbrella.' : `Look: it is a ${x === 'L' ? 'letter' : 'parcel'}.`)
      const to = x === 'L' ? 1 : x === 'P' ? 2 : 3
      G.clear()
      G.set(0, i, '')
      G.set(to, i, x)
      G.role(to, i, 'write')
      t.step(x === 'L' ? 'letter' : x === 'P' ? 'parcel' : 'rest', x === 'L' ? 'To the letters. There, someone will open it.' : x === 'P' ? 'To the parcels. There, someone will weigh it.' : 'No pile has its name. It goes to the rest, so that it is not lost.')
    })
    G.clear()
    t.step('done', 'On each pile, everyone knows what they hold, and what can be done with it.')
  },
})

const desk = story({
  id: 'pl-go-if-story-desk',
  title: 'A list with no lines',
  blurb: 'The boss only looks whether a paper lies there.',
  legend: { active: 'the boss sees this', removed: 'a mistake' },
  inputs: [num('n', 'Complaints today', 0, 0, 3)],
  random: () => ({ n: String([0, 0, 1, 2][rint(0, 3)]) }),
  plain: [
    ['start', 'a sheet: “Complaints”'],
    ['write', 'write down the complaints of today'],
    ['desk', 'put the sheet on the desk'],
    ['boss', 'the boss: “Is there a paper?”'],
    ['better', 'none? then put no sheet there'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 3, 'a number')
    const S = t.array('sheet', ['title'], { label: 'the sheet', index: false })
    t.step('start', 'Every morning, someone takes a sheet and writes a title on it.')
    for (let i = 1; i <= n; i++) S.push(`no. ${i}`)
    t.step('write', n ? `Below the title there ${n === 1 ? 'is one line' : `are ${n} lines`} now.` : 'There are none today. Below the title, the sheet stays empty.')
    const D = t.array('desk', ['paper'], { label: 'the desk of the boss', index: false })
    t.step('desk', 'In the evening, the sheet goes on the desk.')
    D.role(0, n ? 'active' : 'removed')
    t.step('boss', n ? 'There is a paper, so there is a complaint. This time that is right.' : 'There is a paper, so there must be a complaint! But nobody complained.')
    if (!n) {
      D.clear()
      D.remove(0)
      t.step('better', 'No complaints, no sheet. An empty desk is the only thing that means “all is well”.')
    } else t.step('better', 'Now try a day with no complaints: type 0.')
  },
})

export const stories: Algorithm[] = [rooms, vouchers, vote, post, desk]
