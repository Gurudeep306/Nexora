import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Methods, before any code: two picture frames, a pile of plates, a station clock, a bag with a limit. */

const frames = story({
  id: 'pl-go-me-story-frames',
  title: 'Does the small frame fit?',
  blurb: 'Each frame knows its own size. So put your question to the frame.',
  legend: { compare: 'compared now' },
  inputs: [num('w', 'Small frame, width', 3, 1, 9), num('h', 'Small frame, height', 5, 1, 9)],
  random: () => ({ w: String(rint(1, 8)), h: String(rint(1, 8)) }),
  plain: [
    ['start', 'both frames know their size'],
    ['wide', 'is it narrow enough?'],
    ['high', 'is it low enough?'],
    ['turn', 'no? turn it, and ask again'],
    ['yes', 'it fits'],
    ['no', 'it fits in neither way'],
  ],
  play: (t, v) => {
    let w = whole(v.w, 1, 9, 'a width')
    let h = whole(v.h, 1, 9, 'a height')
    const G = t.grid('frames', [[w, h], [6, 4]], { label: 'the two frames', rowLabels: ['small', 'large'], colLabels: ['width', 'height'] })
    t.step('start', '“Small one, do you fit into the large one?” Nobody has to read out four numbers.')
    const ask = (c: number) => {
      G.clear()
      G.role(0, c, 'compare')
      G.role(1, c, 'compare')
    }
    for (const turned of [false, true]) {
      if (turned) {
        ;[w, h] = [h, w]
        G.clear()
        G.set(0, 0, w)
        G.set(0, 1, h)
        t.step('turn', `Turn it round. Now it is ${w} wide and ${h} high.`)
      }
      ask(0)
      t.step('wide', `${w} into 6: ${w <= 6 ? 'yes' : 'no, too wide'}.`)
      if (w > 6) continue
      ask(1)
      t.step('high', `${h} into 4: ${h <= 4 ? 'yes' : 'no, too high'}.`)
      if (h <= 4) {
        G.clear()
        t.step('yes', turned ? 'It fits, once it is turned.' : 'It fits as it is.')
        return
      }
    }
    G.clear()
    t.step('no', 'It fits in neither way.')
  },
})

const plates = story({
  id: 'pl-go-me-story-plates',
  title: 'A plate on the photo',
  blurb: 'A photo is good for counting. For a new plate, you have to go to the pile.',
  legend: { active: 'just added' },
  inputs: [num('n', 'Plates on the pile', 2, 1, 4)],
  random: () => ({ n: String(rint(1, 4)) }),
  plain: [
    ['start', 'a pile of plates in the kitchen'],
    ['photo', 'take a photo of it'],
    ['draw', 'draw one more plate on the photo'],
    ['look', 'look into the kitchen'],
    ['go', 'go there, put a plate on the pile'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 4, 'a number')
    const some = Array.from({ length: n }, () => '●')
    const P = t.array('pile', some, { label: 'the pile', index: false, inline: true })
    t.step('start', `${n} plate${n === 1 ? '' : 's'} in the kitchen.`)
    const F = t.array('photo', some, { label: 'the photo', index: false, inline: true })
    t.step('photo', `You can count on the photo, too: ${n}.`)
    F.push('●')
    F.role(n, 'active')
    t.step('draw', `Someone draws a plate on the photo. There it is ${n + 1} now.`)
    F.clear()
    t.step('look', `In the kitchen it is still ${n}. No one can eat from a drawing.`)
    P.push('●')
    P.role(n, 'active')
    t.step('go', `Go to the pile itself, and put a plate on it. Now it really is ${n + 1}.`)
  },
})

const two = (n: number) => String(n).padStart(2, '0')
const clock = story({
  id: 'pl-go-me-story-clock',
  title: 'We leave at 545',
  blurb: 'A bare number says nothing about what it counts. A clock does.',
  legend: { active: 'the number', write: 'on the clock' },
  inputs: [num('min', 'Minutes since midnight', 545, 0, 1439)],
  random: () => ({ min: String(rint(0, 1439)) }),
  plain: [
    ['start', 'a note with a bare number'],
    ['guess', 'everyone reads it in their own way'],
    ['hours', 'as a time: how many full hours?'],
    ['rest', 'and how many minutes are left?'],
    ['done', 'the clock shows it to everyone'],
  ],
  play: (t, v) => {
    const m = whole(v.min, 0, 1439, 'a number')
    const N = t.array('note', [m], { label: 'on the note', index: false })
    N.role(0, 'active')
    t.step('start', `“We leave at ${m}.”`)
    N.clear()
    t.step('guess', `${m} minutes? ${m} rupees? Bus number ${m}? The note doesn’t say.`)
    const C = t.array('clock', ['', ''], { label: 'the clock', index: false })
    const h = Math.floor(m / 60)
    C.set(0, two(h))
    C.role(0, 'write')
    t.step('hours', `Minutes since midnight, then. 60 go into ${m} ${h === 1 ? 'once' : `${h} times`}.`)
    C.clear()
    C.set(1, two(m % 60))
    C.role(1, 'write')
    t.step('rest', `${m % 60} are left over.`)
    C.clear()
    t.step('done', `${two(h)}:${two(m % 60)}. The number is the same. Now everyone knows what it means.`)
  },
})

const bag = story({
  id: 'pl-go-me-story-bag',
  title: 'A bag that is ready to use',
  blurb: 'The maker sets the limit and empties the bag. Only then does it go to the shop.',
  legend: { active: 'set now', write: 'put in', dim: 'gone into the bag', removed: 'stays outside' },
  inputs: [num('limit', 'The bag carries, in kg', 9, 1, 20)],
  random: () => ({ limit: String(rint(4, 14)) }),
  plain: [
    ['start', 'a bag without a label'],
    ['set', 'the maker sets the limit'],
    ['empty', 'and makes sure that it is empty'],
    ['put', 'it fits: put it in'],
    ['no', 'too heavy: leave it outside'],
    ['done', 'the bag did what it promised'],
  ],
  play: (t, v) => {
    const limit = whole(v.limit, 1, 20, 'a limit')
    const L = t.array('limit', ['?'], { label: 'limit', index: false, inline: true })
    const T = t.array('things', [4, 3, 5], { label: 'things', index: false, inline: true })
    const B = t.array('bag', [], { label: 'in the bag', index: false, inline: true, capacity: 3 })
    t.step('start', 'How much does it carry? Without a limit, nobody can say whether a thing still fits.')
    L.set(0, limit)
    L.role(0, 'active')
    t.step('set', `The maker writes ${limit} kg on it.`)
    L.clear()
    t.step('empty', 'It is empty, so it holds 0 kg. Now it may be sold.')
    let kg = 0
    ;[4, 3, 5].forEach((x, i) => {
      T.clear()
      B.clear()
      if (kg + x <= limit) {
        kg += x
        T.role(i, 'dim')
        B.push(x)
        B.role(B.length - 1, 'write')
        t.step('put', `${x} kg more make ${kg}. That is not over ${limit}, so in it goes.`)
      } else {
        T.role(i, 'removed')
        t.step('no', `${x} kg more would make ${kg + x}. That is too much, so it stays outside.`)
      }
    })
    T.clear()
    B.clear()
    t.step('done', `${kg} of ${limit} kg. Whoever bought the bag never had to think of preparing it.`)
  },
})

export const stories: Algorithm[] = [frames, plates, clock, bag]
