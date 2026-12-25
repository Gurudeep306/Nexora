import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Templates, before any code: the everyday problem of each page, played out. */

const DOUGH = ['nut', 'fig', 'oat', 'rye']

/** The shape is made once. */
const cutter = story({
  id: 'pl-cpp-tem-story-cutter',
  title: 'One cutter, any dough',
  blurb: 'A new cutter for every dough, or one cutter for all of them?',
  legend: { new: 'just made', write: 'mended', done: 'a star' },
  inputs: [num('doughs', 'Kinds of dough', 3, 1, 4)],
  random: () => ({ doughs: String(rint(2, 4)) }),
  plain: [
    ['start', 'you want stars from each dough'],
    ['bend', 'way 1: bend a cutter for each dough'],
    ['mend', '    one point is crooked: mend them all'],
    ['one', 'way 2: bend one cutter'],
    ['cut', '    press it into the next dough'],
    ['end', '    one crooked point, mended once'],
  ],
  play: (t, v) => {
    const n = whole(v.doughs, 1, 4, 'a number of doughs')
    const all = DOUGH.slice(0, n)
    t.array('doughs', all, { label: 'the doughs', index: false })
    t.step('start', `${n} kind${n === 1 ? '' : 's'} of dough, and you want a star from each.`)
    const C = t.array('cutters', [], { label: 'cutters', capacity: 4, index: false })
    all.forEach((d, i) => {
      C.clear()
      C.push(d)
      C.role(i, 'new')
      t.step('bend', `Bend a cutter for the ${d} dough. ${i ? 'The same shape once more.' : 'It has five points.'}`)
    })
    C.clear()
    all.forEach((_, i) => C.role(i, 'write'))
    t.step('mend', `One point is crooked. ${n === 1 ? 'You mend the cutter.' : `All ${n} cutters were bent the same way, so you mend all ${n}.`}`)
    t.drop(C)
    const O = t.array('one', ['any'], { label: 'the cutter', index: false })
    O.role(0, 'new')
    t.step('one', 'The other way. The cutter has a shape. What it is pressed into is left open.')
    O.clear()
    const S = t.array('stars', [], { label: 'stars', capacity: 4, index: false })
    all.forEach((d, i) => {
      S.clear()
      S.push(d)
      S.role(i, 'done')
      t.step('cut', `Press it into the ${d} dough: ${d === 'oat' ? 'an' : 'a'} ${d} star.`)
    })
    S.clear()
    O.role(0, 'write')
    t.step('end', 'If a point is crooked now, you mend one cutter. And a new dough next week needs no new cutter.')
  },
})

/** Two knobs, many boxes. */
const factory = story({
  id: 'pl-cpp-tem-story-factory',
  title: 'The box machine',
  blurb: 'The machine has two knobs: what goes in, and how many places.',
  legend: { write: 'set now', new: 'filled in' },
  inputs: [{ name: 'what', label: 'What goes in (egg, bun or pie)', type: 'string', default: 'egg' }, num('places', 'Places', 4, 2, 5)],
  random: () => ({ what: ['egg', 'bun', 'pie'][rint(0, 2)], places: String(rint(2, 5)) }),
  plain: [
    ['open', 'the machine: two knobs, not set'],
    ['what', 'first knob: what goes in'],
    ['many', 'second knob: how many places'],
    ['box', 'out comes a box, made to measure'],
    ['fill', 'only the right thing fits in'],
    ['other', 'other knobs: another kind of box'],
  ],
  play: (t, v) => {
    const what = String(v.what ?? '').trim().toLowerCase()
    if (!['egg', 'bun', 'pie'].includes(what)) throw new Error('Use egg, bun or pie.')
    const n = whole(v.places, 2, 5, 'a number of places')
    const M = t.grid('knobs', [['?', '?']], { label: 'the machine', colLabels: ['what', 'places'] })
    t.step('open', 'One machine makes all the boxes. What goes in and how many places there are is still open.')
    M.set(0, 0, what)
    M.role(0, 0, 'write')
    t.step('what', `The first knob: ${what}. Now each place gets the shape of ${what === 'egg' ? 'an egg' : `a ${what}`}.`)
    M.clear()
    M.set(0, 1, n)
    M.role(0, 1, 'write')
    t.step('many', `The second knob: ${n}.`)
    M.clear()
    const B = t.array('box', Array.from({ length: n }, () => '–'), { label: 'the box', index: false })
    t.step('box', `A box with ${n} places comes out. It can’t grow later: ${n} is part of what it is.`)
    for (let i = 0; i < n; i++) B.set(i, what)
    for (let i = 0; i < n; i++) B.role(i, 'new')
    t.step('fill', `${n} ${what}s go in. A thing of another shape would not.`)
    B.clear()
    const k = n === 2 ? 3 : n - 1
    M.set(0, 1, k)
    M.role(0, 1, 'write')
    t.array('box2', Array.from({ length: k }, () => '–'), { label: 'another box', index: false })
    t.step('other', `Turn one knob to ${k}, and you get another kind of box. The machine is the same, and nobody designed it twice.`)
  },
})

/** The sign at the entrance. */
const ride = story({
  id: 'pl-cpp-tem-story-ride',
  title: 'The sign at the entrance',
  blurb: 'Is it better to hear “too small” at the entrance, or halfway up?',
  legend: { active: 'looked at now', done: 'may ride', removed: 'too small' },
  inputs: [num('tall', 'Your height in cm', 114, 90, 190)],
  random: () => ({ tall: String([112, 118, 120, 131, 155][rint(0, 4)]) }),
  plain: [
    ['nosign', 'way 1: no sign, everybody gets on'],
    ['queue', '    you queue, get in, and sit down'],
    ['bar', '    the safety bar: does it hold you?'],
    ['sign', 'way 2: a sign, “at least 120 cm”'],
    ['check', '    stand beside it before you queue'],
    ['told', '    now you know, and you know why'],
  ],
  play: (t, v) => {
    const h = whole(v.tall, 90, 190, 'a height')
    const ok = h >= 120
    const W = t.array('way', ['1', '2', '3'], { label: 'gate, queue, seat', index: false })
    const Y = t.array('you', [h], { label: 'your height in cm', index: false })
    t.step('nosign', 'There is no sign. Whoever wants to ride gets into the queue.')
    W.role(0, 'done')
    W.role(1, 'done')
    t.step('queue', 'You wait for half an hour, get in, and sit down.')
    W.clear()
    W.role(2, 'active')
    Y.role(0, ok ? 'done' : 'removed')
    t.step('bar', ok ? 'The bar holds you. All went well, but nobody knew that before.' : 'The bar doesn’t hold you. Everything stops, everybody looks, and all you hear is: “Bar error 7”.')
    Y.clear()
    W.clear()
    const S = t.array('sign', [120], { label: 'the sign: at least', index: false })
    t.step('sign', 'The next day, there is a sign at the gate. It says what the ride needs.')
    W.role(0, 'active')
    S.role(0, 'compare')
    Y.role(0, 'compare')
    t.step('check', `You stand beside it: ${h} and 120.`)
    S.clear()
    Y.clear()
    W.clear()
    W.role(0, ok ? 'done' : 'removed')
    Y.role(0, ok ? 'done' : 'removed')
    t.step('told', ok ? 'You are tall enough, and you knew it before you queued.' : `You are ${120 - h} cm too small. You hear it at the gate, in plain words, and you lost no time.`)
  },
})

/** Who waits, and when. */
const party = story({
  id: 'pl-cpp-tem-story-party',
  title: 'Cook the evening before',
  blurb: 'The work is the same. The question is who waits for it.',
  legend: { removed: 'waits', done: 'eats at once', active: 'cooking' },
  inputs: [num('guests', 'Guests, one after the other', 3, 1, 5)],
  random: () => ({ guests: String(rint(2, 5)) }),
  plain: [
    ['plan', 'each guest gets a bowl of soup'],
    ['late', 'way 1: cook when a guest is there'],
    ['sum', '    add up the waiting'],
    ['before', 'way 2: cook the evening before'],
    ['taste', '    taste it: too much salt? mend it now'],
    ['serve', '    a guest comes: carry it in'],
  ],
  play: (t, v) => {
    const n = whole(v.guests, 1, 5, 'a number of guests')
    const G = t.array('guests', Array.from({ length: n }, () => '–'), { label: 'minutes each guest waits', index: false })
    const Y = t.array('you', ['–'], { label: 'minutes you cook before the party', index: false })
    t.step('plan', `${n} guest${n === 1 ? '' : 's'} will come, one after the other. Soup takes 20 minutes.`)
    for (let i = 0; i < n; i++) {
      G.set(i, 20)
      G.role(i, 'removed')
      t.step('late', `Guest ${i + 1} is here. Only now do you start to cook. 20 minutes.`)
    }
    t.step('sum', `${n} times 20: ${n * 20} minutes of waiting, for the same soup each time.`)
    for (let i = 0; i < n; i++) G.set(i, '–')
    G.clear()
    Y.set(0, 20)
    Y.role(0, 'active')
    t.step('before', 'The other way: one pot, the evening before. It takes 20 minutes, and nobody is waiting.')
    t.step('taste', 'You taste it. Too much salt! Good that you notice it now, and not a guest tomorrow.')
    Y.clear()
    for (let i = 0; i < n; i++) {
      G.set(i, 0)
      G.role(i, 'done')
    }
    t.step('serve', `The party. ${n === 1 ? 'The guest gets' : `All ${n} guests get`} the soup at once. This works because you knew beforehand what they would eat.`)
  },
})

export const stories: Algorithm[] = [cutter, factory, ride, party]
