import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { typed } from '../own'

/* The collections module, before any code: chairs at a counter, a small display, a ballot box, a wall of boxes. */

const chairs = story({
  id: 'pl-py-col-story-chairs',
  title: 'Move the people, or move the sign?',
  blurb: 'Two ways to serve the same row of chairs. Count who has to stand up.',
  legend: { active: 'the sign “next” stands here', dim: 'served' },
  inputs: [num('n', 'People', 5, 2, 6)],
  random: () => ({ n: String(rint(3, 6)) }),
  plain: [
    ['start', 'everyone has a chair'],
    ['shift', 'first way: all move up one chair'],
    ['sit', 'second way: everyone sits again'],
    ['sign', 'only the sign goes to the next chair'],
    ['done', 'compare the two'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 2, 6, 'a number of people')
    const who = [...'ABCDEF'].slice(0, n)
    const C = t.array('chairs', who, { label: 'chairs, the counter is on the left', index: false, capacity: n })
    t.step('start', `${n} people sit in a row. The one on the first chair is served.`, { moves: 0 })
    let moves = 0
    for (let k = 0; k < n; k++) {
      C.remove(0)
      moves += n - 1 - k
      const left = n - 1 - k
      t.step('shift', left ? `${who[k]} leaves. ${left === 1 ? 'One person moves' : `${left} people move`} up one chair.` : `${who[k]} leaves. Nobody is left to move.`, { moves })
    }
    for (const x of who) C.push(x)
    C.role(0, 'active')
    t.step('sit', 'The same people again. Now a sign says who is next, and the chairs stay where they are.', { moves, sign: 0 })
    for (let k = 1; k < n; k++) {
      C.clear()
      for (let j = 0; j < k; j++) C.role(j, 'dim')
      C.role(k, 'active')
      t.step('sign', `${who[k - 1]} leaves. The sign goes to ${who[k]}, and nobody stands up.`, { moves, sign: k })
    }
    C.clear()
    t.step('done', `${moves} moves of people, or ${n - 1} of a sign. With twice the people, the moves grow about four times. The sign has only twice the way.`, { moves, sign: n - 1 })
  },
})

const display = story({
  id: 'pl-py-col-story-display',
  title: 'A display with a few places',
  blurb: 'A new reading comes every minute, and the wall has no more room.',
  legend: { active: 'the newest', removed: 'has to go' },
  inputs: [{ name: 'a', label: 'Readings (2 to 6 numbers)', type: 'array', default: '30 28 27 25 26', maxLen: 6 }, num('k', 'Places on the wall', 3, 1, 4)],
  random: () => ({ a: Array.from({ length: rint(4, 6) }, () => rint(18, 40)).join(' '), k: String(rint(2, 4)) }),
  plain: [
    ['start', 'the display is empty'],
    ['room', 'there is a free place: hang it up'],
    ['full', 'no free place: the oldest goes'],
    ['hang', '    then hang up the new one'],
    ['done', 'the wall shows only the last few'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, -50, 99, 2, 6)
    const k = whole(v.k, 1, 4, 'a number of places')
    const D = t.array('wall', [], { label: 'on the wall, oldest first', index: false, capacity: k })
    t.step('start', `${k} place${k === 1 ? '' : 's'}, and nothing on the wall yet.`)
    a.forEach((x) => {
      D.clear()
      const full = D.length === k
      if (full) {
        D.role(0, 'removed')
        t.step('full', `${x} comes, and every place is taken. ${D.get(0)} has hung there longest.`)
        D.remove(0)
      }
      D.clear()
      D.push(x)
      D.role(D.length - 1, 'active')
      t.step(full ? 'hang' : 'room', full ? `${x} goes to the end. Still ${k} on the wall.` : `${x} comes. There is room, so nothing has to go.`)
    })
    D.clear()
    t.step('done', `${a.length} readings came, and the wall never held more than ${k}. Nobody had to clean up later.`)
  },
})

const votes = story({
  id: 'pl-py-col-story-votes',
  title: 'Counting the votes',
  blurb: 'Open a slip, make a stroke. One sheet is enough for any number of slips.',
  legend: { active: 'one more stroke', pick: 'the most votes', dim: 'counted' },
  inputs: [{ name: 'v', label: 'Votes', type: 'string', default: 'Om Asha Om Ravi Om', hint: '2 to 6 names of up to 5 letters' }],
  random: () => ({ v: Array.from({ length: rint(4, 6) }, () => ['Om', 'Asha', 'Ravi'][rint(0, 2)]).join(' ') }),
  plain: [
    ['start', 'an empty sheet'],
    ['new', 'a new name: write it down with 1'],
    ['more', 'a known name: one stroke more'],
    ['done', 'look for the longest row of strokes'],
  ],
  play: (t, v) => {
    const names = typed(v.v, /^[a-z]{1,5}(\s+[a-z]{1,5}){1,5}$/i, 'Type 2 to 6 names of up to 5 English letters.').split(/\s+/)
    const S = t.array('slips', names, { label: 'slips from the box', index: false, dense: true })
    const M = t.map('sheet', { label: 'the sheet' })
    t.step('start', `${names.length} slips, and nothing on the sheet.`)
    names.forEach((x, i) => {
      if (i) S.role(i - 1, 'dim')
      M.clear()
      const known = M.has(x)
      M.add(x)
      M.mark(x, 'active')
      t.step(known ? 'more' : 'new', known ? `${x} again: now ${M.get(x)}.` : `${x} is not on the sheet yet. Write the name, with 1.`)
    })
    S.role(names.length - 1, 'dim')
    M.clear()
    const top = M.entries.reduce((a, b) => (Number(b.v) > Number(a.v) ? b : a))
    M.mark(top.k, 'pick')
    const tie = M.entries.filter((e) => e.v === top.v).length > 1
    t.step('done', tie ? `The highest count is ${top.v}, and more than one name has it. ${top.k} came first.` : `${top.k} has the most: ${top.v}. Every slip was opened once.`)
  },
})

const boxes = story({
  id: 'pl-py-col-story-boxes',
  title: 'Letters into boxes',
  blurb: 'One box for each street. But who sets up the box when a street is new?',
  legend: { active: 'gets the letter', write: 'a new box', dim: 'sorted' },
  inputs: [{ name: 's', label: 'Streets on the letters', type: 'string', default: 'Lake Hill Lake Park Hill', hint: '2 to 6 names of up to 5 letters' }],
  random: () => ({ s: Array.from({ length: rint(4, 6) }, () => ['Lake', 'Hill', 'Park', 'Mill'][rint(0, 3)]).join(' ') }),
  plain: [
    ['start', 'an empty wall'],
    ['box', 'no box for this street: set one up'],
    ['put', 'put the letter into its box'],
    ['done', 'every letter has a place'],
  ],
  play: (t, v) => {
    const s = typed(v.s, /^[a-z]{1,5}(\s+[a-z]{1,5}){1,5}$/i, 'Type 2 to 6 names of up to 5 English letters.').split(/\s+/)
    const L = t.array('letters', s, { label: 'letters', index: false, dense: true })
    const W = t.map('wall', { label: 'letters in each box' })
    let stops = 0
    t.step('start', `${s.length} letters, and no boxes on the wall.`, { stops })
    s.forEach((x, i) => {
      W.clear()
      if (!W.has(x)) {
        W.set(x, 0).mark(x, 'write')
        t.step('box', `${x} has no box. Stop, and set up an empty one.`, { stops: ++stops })
        W.clear()
      }
      W.add(x).mark(x, 'active')
      L.role(i, 'dim')
      t.step('put', `Into the box for ${x}. It holds ${W.get(x)} now.`, { stops })
    })
    W.clear()
    t.step('done', `The work stopped ${stops} time${stops === 1 ? '' : 's'}, always for the same reason. A helper who sets up new boxes would take that off your hands.`, { stops })
  },
})

export const stories: Algorithm[] = [chairs, display, votes, boxes]
