import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Files in C, before any code: the everyday problem of each page, played out. */

const s = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
const NEEDS = ['salt', 'soap', 'rice', 'tea', 'oil', 'nuts', 'milk']

/** buffer: a list by the door, and one walk for all of it. */
const market = story({
  id: 'pl-c-fil-story-market',
  title: 'One walk to the market',
  blurb: 'Writing on the list takes a moment. Walking takes half an hour.',
  legend: { write: 'written down now', dim: 'waiting on the list', done: 'bought' },
  inputs: [num('n', 'Things the shop needs', 5, 1, 7), num('room', 'Lines on the list', 3, 2, 4)],
  random: () => ({ n: String(rint(3, 7)), room: String(rint(2, 4)) }),
  plain: [
    ['start', 'an empty list by the door'],
    ['note', 'something is missing: write it down'],
    ['full', 'the list is full: walk now, buy it all'],
    ['close', 'closing time: walk for what is left'],
    ['done', 'count the walks'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 7, 'a number of things')
    const room = whole(v.room, 2, 4, 'a number of lines')
    const L = t.array('list', Array.from({ length: room }, () => ''), { label: 'the list by the door', index: false })
    const B = t.array('shop', [0], { label: 'things bought', index: false })
    let walks = 0
    let on = 0
    let bought = 0
    t.step('start', `The shop is open. The list has ${room} lines, all empty.`, { walks })
    const walk = () => {
      for (let k = 0; k < room; k++) L.set(k, '')
      L.clear()
      bought += on
      on = 0
      walks++
      B.set(0, bought)
      B.role(0, 'done')
    }
    for (let i = 0; i < n; i++) {
      B.clear()
      L.clear()
      for (let k = 0; k < on; k++) L.role(k, 'dim')
      L.set(on, NEEDS[i])
      L.role(on, 'write')
      on++
      t.step('note', `No ${NEEDS[i]} left. Write it down, and go on selling. Nobody walks yet.`, { walks })
      if (on === room) {
        const now = on
        walk()
        t.step('full', `The list is full. One walk brings all ${now} things, and the list is empty again.`, { walks })
      }
    }
    if (on) {
      const now = on
      walk()
      t.step('close', `Closing time, and ${now === 1 ? 'one thing is' : `${now} things are`} still on the list. One last walk, or it would be forgotten.`, { walks })
    }
    L.clear()
    B.clear()
    t.step('done', `${s(n, 'thing')}, ${s(walks, 'walk')}. Without the list it would have been ${s(n, 'walk')}.`, { walks })
  },
})

/** lines: a heap of sand, and a bucket that is smaller. */
const sand = story({
  id: 'pl-c-fil-story-sand',
  title: 'A heap of sand and a bucket',
  blurb: 'Take what fits, carry it away, come back for the rest.',
  legend: { active: 'in the bucket now' },
  inputs: [num('heap', 'Sand in kg', 25, 1, 60), num('bucket', 'The bucket holds, in kg', 10, 8, 20)],
  random: () => ({ heap: String(rint(12, 50)), bucket: String(rint(8, 15)) }),
  plain: [
    ['start', 'look at the heap and the bucket'],
    ['fill', 'more than a bucket: fill it up'],
    ['rest', 'a bucket or less: take all of it'],
    ['done', 'the heap is gone'],
  ],
  play: (t, v) => {
    const heap = whole(v.heap, 1, 60, 'an amount of sand')
    const bucket = whole(v.bucket, 8, 20, 'a bucket size')
    const H = t.array('heap', [heap], { label: 'the heap, in kg', index: false })
    const B = t.array('carried', [], { label: 'carried on each walk, in kg', index: false, capacity: Math.ceil(heap / bucket) })
    let left = heap
    t.step('start', `${heap} kg of sand, and a bucket for ${bucket} kg.`, { walks: 0 })
    while (left > 0) {
      const take = Math.min(left, bucket)
      left -= take
      H.set(0, left)
      B.push(take)
      B.clear()
      B.role(B.length - 1, 'active')
      if (take === bucket && left) t.step('fill', `The bucket is full with ${take} kg. ${left} kg stay where they are, and wait for you.`, { walks: B.length })
      else t.step('rest', `This walk takes the last ${take} kg. Nothing is left behind.`, { walks: B.length })
    }
    B.clear()
    t.step('done', `${s(B.length, 'walk')}. ${B.length > 1 ? 'A small bucket is no problem, as long as you come back.' : 'The bucket was large enough for everything.'}`, { walks: B.length })
  },
})

/** eof: a closed tin, and a hand that comes out empty. */
const tin = story({
  id: 'pl-c-fil-story-tin',
  title: 'Is there a biscuit left?',
  blurb: 'You can’t see into the tin. Only reaching in tells you.',
  legend: { found: 'got one', removed: 'nothing in it' },
  inputs: [num('n', 'Biscuits in the tin', 2, 0, 5)],
  random: () => ({ n: String(rint(0, 5)) }),
  plain: [
    ['start', 'the tin is closed'],
    ['got', 'reach in: a biscuit, so eat it'],
    ['empty', 'reach in: nothing, so stop'],
    ['done', 'compare reaching in with eating'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 5, 'a number of biscuits')
    const T = t.array('tin', ['?'], { label: 'the tin, closed', index: false })
    const H = t.array('hand', [''], { label: 'your hand', index: false })
    t.step('start', 'How many are in there? The tin says nothing, and shaking it does not help.', { reached: 0, eaten: 0 })
    for (let i = 1; i <= n; i++) {
      H.clear()
      H.set(0, 'biscuit')
      H.role(0, 'found')
      t.step('got', `Reach in. A biscuit! ${i === n ? 'Was it the last one? You can’t know yet.' : 'Eat it, then try again.'}`, { reached: i, eaten: i })
    }
    H.clear()
    H.set(0, 'empty')
    H.role(0, 'removed')
    t.step('empty', 'Reach in. The hand comes out empty. Only now do you know, and there is nothing to eat this time.', { reached: n + 1, eaten: n })
    H.clear()
    t.step('done', `${s(n, 'biscuit')} eaten, and you reached in ${n + 1 === 1 ? 'once' : `${n + 1} times`}. The empty hand is always one time more.`, { reached: n + 1, eaten: n })
  },
})

/** seek: lockers of one width. */
const lockers = story({
  id: 'pl-c-fil-story-lockers',
  title: 'Walk straight to the locker',
  blurb: 'All lockers are equally wide, so a sum replaces the search.',
  legend: { active: 'the one you open', dim: 'walked past' },
  inputs: [num('k', 'Lockers in front of yours', 3, 0, 5), num('cm', 'Width of a locker in cm', 40, 20, 60)],
  random: () => ({ k: String(rint(0, 5)), cm: String(rint(2, 6) * 10) }),
  plain: [
    ['start', 'a wall of closed lockers'],
    ['sum', 'how many before it, times the width'],
    ['walk', 'walk that far, open nothing on the way'],
    ['open', 'open this one'],
  ],
  play: (t, v) => {
    const k = whole(v.k, 0, 5, 'a number of lockers')
    const cm = whole(v.cm, 20, 60, 'a width')
    const L = t.array('wall', ['shut', 'shut', 'shut', 'shut', 'shut', 'shut'], { label: 'the wall, with the cm where each one begins', index: false, address: { base: 0, size: cm } })
    t.step('start', `Six lockers, each ${cm} cm wide. ${k ? `Yours has ${k} in front of it.` : 'Yours is the very first.'}`)
    t.step('sum', `${k} times ${cm} is ${k * cm}. Your locker begins at ${k * cm} cm.`, { cm: k * cm })
    for (let i = 0; i < k; i++) L.role(i, 'dim')
    L.ptr('you', k)
    t.step('walk', k ? `Measure ${k * cm} cm and stand there. ${k === 1 ? 'One door' : `${k} doors`} passed, and none opened.` : 'Stay where you are. 0 cm is the start of the wall.', { cm: k * cm })
    L.set(k, 'open')
    L.role(k, 'active')
    t.step('open', 'Open one door, the right one. With lockers of many widths, this sum would not work.', { cm: k * cm })
  },
})

const NOTES = ['no note', 'moved to 12', 'back at 5']
/** errors: a door that stays shut, and the note on it. */
const door = story({
  id: 'pl-c-fil-story-door',
  title: 'Nobody opens the door',
  blurb: '“It failed” is one thing to know. Why it failed is another.',
  legend: { active: 'now', removed: 'failed', write: 'the reason' },
  inputs: [num('note', '0 no note, 1 moved, 2 back at 5', 1, 0, 2)],
  random: () => ({ note: String(rint(0, 2)) }),
  plain: [
    ['ring', 'ring the bell'],
    ['shut', 'nobody opens: it failed'],
    ['read', 'look for a note at once'],
    ['act', 'do what fits the reason'],
  ],
  play: (t, v) => {
    const k = whole(v.note, 0, 2, 'a note')
    const D = t.array('door', ['shut'], { label: 'the door', index: false })
    const N = t.array('note', [''], { label: 'the note beside it', index: false })
    D.role(0, 'active')
    t.step('ring', 'You ring the bell and wait.')
    D.clear()
    D.role(0, 'removed')
    t.step('shut', 'The door stays shut. That much you can see, but not what to do next.')
    D.clear()
    N.set(0, NOTES[k])
    N.role(0, 'write')
    t.step('read', k ? `There is a note: “${NOTES[k]}”. Read it now. Someone may put up another one later.` : 'No note anywhere. You know that it failed, and nothing more.')
    N.clear()
    t.step('act', ['Wait, come back, or look for another address? You can only guess. That is why a note matters.', 'So waiting is useless. Walk to number 12.', 'So the address is right. Come back at 5.'][k])
  },
})

export const stories: Algorithm[] = [market, sand, tin, lockers, door]
