import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Inheritance, before any code: the everyday problem of each page, played out. */

/** Everything from the first course, and a little more. */
const licence = story({
  id: 'pl-cpp-inh-story-licence',
  title: 'The lorry course',
  blurb: 'Repeat the whole car course, or build on it?',
  legend: { dim: 'heard before', new: 'really new', removed: 'out of date', write: 'corrected' },
  inputs: [num('extra', 'Lessons only for lorries', 2, 1, 2)],
  random: () => ({ extra: String(rint(1, 2)) }),
  plain: [
    ['car', 'the car course has three lessons'],
    ['again', 'way 1: a lorry course with all of it'],
    ['more', '    and then the new lessons'],
    ['fix', 'lesson 2 changes: correct the car course'],
    ['forgot', '    and the lorry course? forgotten'],
    ['on', 'way 2: “the car course, and also …”'],
    ['once', '    lesson 2 is corrected once'],
  ],
  play: (t, v) => {
    const n = whole(v.extra, 1, 2, 'a number of lessons')
    const C = t.array('car', [1, 2, 3], { label: 'car course', index: false })
    t.step('car', 'The car course: 1 steering, 2 braking, 3 parking. A lorry driver needs these too.')
    const L = t.array('lorry', [1, 2, 3], { label: 'lorry course', capacity: 5, index: false })
    for (let i = 0; i < 3; i++) L.role(i, 'dim')
    t.step('again', 'The first way: write a lorry course that has everything in it. Three lessons are copied.')
    const extra = [4, 5].slice(0, n)
    for (const x of extra) {
      L.push(x)
      L.role(L.values().length - 1, 'new')
    }
    t.step('more', `Then comes what is really new: ${n === 1 ? 'lesson 4, long bends' : 'lesson 4, long bends, and lesson 5, loading'}.`)
    L.clear()
    C.set(1, '2b')
    C.role(1, 'write')
    t.step('fix', 'Next year, the rules for braking change. Lesson 2 of the car course is corrected.')
    C.clear()
    L.role(1, 'removed')
    t.step('forgot', 'The lorry course has a lesson 2 of its own, and nobody thought of it. Lorry drivers learn the old rule.')
    t.drop(L)
    const M = t.array('on', extra, { label: 'lorry course: the car course, and also', capacity: 2, index: false })
    extra.forEach((_, i) => M.role(i, 'new'))
    t.step('on', 'The other way: the lorry course says “the car course, and also this”. Only the new part is written down.')
    M.clear()
    C.role(1, 'write')
    t.step('once', 'Lesson 2 stands in one place. Correct it there, and both courses are right.')
  },
})

/** Nothing stands on what isn’t there. */
const house = story({
  id: 'pl-cpp-inh-story-house',
  title: 'Build it, pull it down',
  blurb: 'Each part stands on the one below. That fixes both orders.',
  legend: { new: 'just built', active: 'taken off next' },
  inputs: [num('floors', 'Floors', 1, 1, 3)],
  random: () => ({ floors: String(rint(1, 3)) }),
  plain: [
    ['plan', 'could the roof come first?'],
    ['build', 'build the next part on what stands'],
    ['live', 'the house is ready'],
    ['pull', 'take off what is on top'],
    ['gone', 'the ground is empty again'],
  ],
  play: (t, v) => {
    const f = whole(v.floors, 1, 3, 'a number of floors')
    const parts = ['the foundation', ...Array.from({ length: f }, (_, i) => `floor ${i + 1}`), 'the roof']
    const S = t.stack('house', 'the house, from the ground up')
    t.step('plan', 'Could you start with the roof? It would lie on the grass, with nothing to rest on.')
    parts.forEach((p, i) => {
      S.clear()
      S.push(i + 1)
      S.role(i, 'new')
      t.step('build', `Part ${i + 1} is ${p}. ${i ? 'It stands on the one below.' : 'It needs nothing but the ground.'}`)
    })
    S.clear()
    t.step('live', `${parts.length} parts, and each had a finished part to stand on.`)
    for (let i = parts.length - 1; i >= 0; i--) {
      S.clear()
      S.role(i, 'active')
      t.step('pull', `Now it is pulled down. On top is ${parts[i]}: that goes ${i === parts.length - 1 ? 'first' : i ? 'next' : 'last'}.`)
      S.pop()
    }
    S.clear()
    t.step('gone', 'All gone, in exactly the opposite order. No part ever hung in the air.')
  },
})

/** The frame looks fine. */
const photo = story({
  id: 'pl-cpp-inh-story-photo',
  title: 'A large photo in a small frame',
  blurb: 'It fits once the edge is cut off. Nobody tells you what was on the edge.',
  legend: { removed: 'cut off', pick: 'missing in the frame' },
  inputs: [num('frame', 'People the frame has room for', 2, 1, 4)],
  random: () => ({ frame: String(rint(1, 4)) }),
  plain: [
    ['photo', 'five people are on the photo'],
    ['cut', 'cut off what is too wide'],
    ['frame', 'put the rest into the frame'],
    ['miss', 'who is missing? the frame won’t say'],
    ['note', 'better: a note where the photo hangs'],
  ],
  play: (t, v) => {
    const n = whole(v.frame, 1, 4, 'a number of people')
    const all = ['you', 'Om', 'Zoe', 'Ali', 'Mia']
    const P = t.array('photo', all, { label: 'the photo', index: false })
    t.step('photo', `Five people are on the photo. The frame has room for ${n}.`)
    for (let i = n; i < 5; i++) P.role(i, 'removed')
    t.step('cut', `The copy for the frame is cut: ${5 - n} ${n === 4 ? 'person doesn’t' : 'people don’t'} fit.`)
    P.clear()
    const F = t.array('frame', all.slice(0, n), { label: 'in the frame', index: false })
    t.step('frame', 'It looks like a perfectly good picture. Nothing shows that something was cut.')
    for (let i = n; i < 5; i++) P.role(i, i === n ? 'pick' : 'dim')
    t.step('miss', `A visitor asks for ${all[n]}. In the frame, there is no ${all[n]}, and there never will be.`)
    t.drop(F)
    P.clear()
    t.array('note', ['→'], { label: 'a note: it hangs in the hall', index: false })
    t.step('note', 'The better way: no copy at all, but a note that says where the photo hangs. Whoever follows it sees all five.')
  },
})

/** The driver has a key, not an engine. */
const car = story({
  id: 'pl-cpp-inh-story-car',
  title: 'Who may touch the engine?',
  blurb: 'First the engine lies open. Then there is a bonnet, and the driver has a key.',
  legend: { removed: 'burnt for nothing', write: 'used for driving', active: 'just changed' },
  inputs: [num('fuel', 'Litres in the tank', 20, 10, 60)],
  random: () => ({ fuel: String(rint(2, 12) * 5) }),
  plain: [
    ['open', 'way 1: the engine lies open'],
    ['pull', 'anybody can pull its lever'],
    ['shut', 'way 2: the engine is under a bonnet'],
    ['no', 'the same person finds no lever'],
    ['key', 'the driver turns the key'],
    ['drive', 'the car asks its engine for power'],
  ],
  play: (t, v) => {
    const f = whole(v.fuel, 10, 60, 'an amount')
    const T = t.array('tank', [f], { label: 'litres in the tank', index: false })
    const E = t.array('engine', ['off'], { label: 'engine', index: false })
    t.step('open', `A parked car with ${f} litres. The engine is off, and it lies open on the street.`)
    T.set(0, f - 5)
    T.role(0, 'removed')
    t.step('pull', 'Someone passing by pulls a lever. Five litres are burnt, and the car hasn’t moved. Nobody broke a rule: the lever was there.')
    T.clear()
    T.set(0, f)
    t.step('shut', `Once more from the start, with ${f} litres. This time the engine is inside the car, under a bonnet.`)
    t.step('no', 'The same person comes by. There is no lever outside, so nothing happens.')
    E.set(0, 'on')
    E.role(0, 'active')
    t.step('key', 'The driver turns the key. The car starts its engine. The driver never touched it.')
    E.clear()
    T.set(0, f - 5)
    T.role(0, 'write')
    t.step('drive', 'Now the car asks for power, and burns five litres to get somewhere. It decides when that is allowed.')
  },
})

export const stories: Algorithm[] = [licence, house, photo, car]
