import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Goroutines, before any code: three pots, a bank with two counters, a number on a board, a sheet for each child. */

const cook = story({
  id: 'pl-go-gr-story-cook',
  title: 'Three things for dinner',
  blurb: 'Put everything on, and then wait until the last one is ready.',
  legend: { active: 'cooking', write: 'ready' },
  inputs: [num('rice', 'Minutes for the rice', 7, 1, 20)],
  random: () => ({ rice: String(rint(2, 20)) }),
  plain: [
    ['start', 'three things, each with a time'],
    ['on', 'put all of them on'],
    ['ready', 'the next one is ready'],
    ['done', 'nothing is cooking: serve'],
  ],
  play: (t, v) => {
    const names = ['soup', 'beans', 'rice']
    const min = [8, 5, whole(v.rice, 1, 20, 'minutes')]
    const G = t.grid('pots', [min, ['', '', '']], { label: 'on the stove', rowLabels: ['minutes', 'ready'], colLabels: names })
    const C = t.array('count', [0], { label: 'still cooking', index: false, inline: true })
    t.step('start', `One after the other, that would be ${min.join(' + ')} = ${min[0] + min[1] + min[2]} minutes.`)
    for (let i = 0; i < 3; i++) G.role(0, i, 'active')
    C.set(0, 3)
    t.step('on', 'You put all three on at once. None of them needs you while it cooks.')
    const order = [0, 1, 2].sort((a, b) => min[a] - min[b])
    order.forEach((i, k) => {
      G.role(0, i, null)
      if (k) G.role(1, order[k - 1], null)
      G.set(1, i, 'yes')
      G.role(1, i, 'write')
      C.set(0, 2 - k)
      t.step('ready', `Minute ${min[i]}: the ${names[i]} ${i === 1 ? 'are' : 'is'} ready. ${k < 2 ? `${2 - k} still cooking, so don’t serve yet.` : 'That was the last one.'}`)
    })
    G.clear()
    const last = order[2]
    t.step('done', `Dinner after ${min[last]} minutes. Only the slowest counts: the ${names[last]}.`)
  },
})

const bank = story({
  id: 'pl-go-gr-story-bank',
  title: 'Two counters for everybody',
  blurb: 'Whoever fills in a form steps aside, so that the counter is free for the next one.',
  legend: { active: 'served now', write: 'changed place' },
  inputs: [num('n', 'Visitors', 4, 3, 5)],
  random: () => ({ n: String(rint(3, 5)) }),
  plain: [
    ['start', 'visitors wait, two counters free'],
    ['serve', 'the first two go to the counters'],
    ['form', 'a form to fill in: step aside'],
    ['next', 'the next in the line comes'],
    ['back', 'form is ready: join the line'],
    ['turn', 'one is done, the next one comes'],
    ['done', 'nobody is waiting'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 3, 5, 'visitors')
    const line = ['A', 'B', 'C', 'D', 'E'].slice(0, n)
    const L = t.array('line', line, { label: 'the line', index: false, inline: true, capacity: n })
    const C = t.array('counters', ['', ''], { label: 'counters', index: false, inline: true })
    const F = t.array('form', [''], { label: 'form table', index: false, inline: true })
    t.step('start', `${n} visitors, and only two counters.`)
    const come = (at: number) => {
      const who = String(L.get(0))
      L.remove(0)
      C.set(at, who)
      return who
    }
    come(0)
    come(1)
    C.role(0, 'active')
    C.role(1, 'active')
    t.step('serve', 'A and B are served.')
    C.set(0, '')
    C.role(0, null)
    F.set(0, 'A')
    F.role(0, 'write')
    t.step('form', 'A gets a form. That takes a while, and nobody needs a counter for it.')
    F.clear()
    const c = come(0)
    C.role(0, 'write')
    t.step('next', `${c} takes the free counter. A does not mind.`)
    C.role(0, 'active')
    F.set(0, '')
    L.push('A')
    L.role(L.length - 1, 'write')
    t.step('back', 'A is ready with the form, and joins the line again, at its end.')
    let at = 1
    while (L.length) {
      L.clear()
      const was = C.get(at)
      const who = come(at)
      C.role(at, 'write')
      C.role(1 - at, 'active')
      t.step('turn', `${was} is done. ${who} comes to the counter.`)
      at = 1 - at
    }
    C.clear()
    t.step('done', `Nobody waits any more. Two counters were enough for ${n}.`)
  },
})

const board = story({
  id: 'pl-go-gr-story-board',
  title: 'How many guests?',
  blurb: 'Two people each add one guest to the number on the board.',
  legend: { active: 'reads now', write: 'writes now' },
  inputs: [num('same', 'At the same time: 1, one by one: 0', 1, 0, 1)],
  random: () => ({ same: String(rint(0, 1)) }),
  plain: [
    ['start', 'the board says 5 guests'],
    ['read', 'read the board'],
    ['add', 'add one, in your head'],
    ['write', 'write the new number'],
    ['done', 'is it right?'],
  ],
  play: (t, v) => {
    const same = whole(v.same, 0, 1, 'a number')
    const B = t.array('board', [5], { label: 'the board', index: false, inline: true })
    const H = t.grid('heads', [['', '']], { label: 'in the head', rowLabels: [''], colLabels: ['Mia', 'Ben'] })
    const who = ['Mia', 'Ben']
    t.step('start', 'Mia and Ben each bring one more guest. The board should say 7 in the end.')
    const read = (i: number) => {
      B.clear()
      H.clear()
      H.set(0, i, B.get(0) ?? 0)
      B.role(0, 'active')
      H.role(0, i, 'active')
      t.step('read', `${who[i]} reads ${B.get(0)}.${same && i ? ' The board has not changed yet.' : ''}`)
    }
    const add = (i: number) => {
      B.clear()
      H.clear()
      H.set(0, i, Number(H.rows[0][i]) + 1)
      H.role(0, i, 'active')
      t.step('add', `${who[i]} adds one: ${H.rows[0][i]}. Nobody else can see that.`)
    }
    const write = (i: number) => {
      H.clear()
      B.set(0, H.rows[0][i])
      B.role(0, 'write')
      H.role(0, i, 'write')
      t.step('write', `${who[i]} writes ${B.get(0)}.${same && i ? ' It was 6 already.' : ''}`)
    }
    if (same) [read, add, write].forEach((f) => [0, 1].forEach(f))
    else [0, 1].forEach((i) => [read, add, write].forEach((f) => f(i)))
    B.clear()
    H.clear()
    t.step('done', same ? 'Two more guests, and the board says 6. One of them gets no chair, though both counted well.' : 'The board says 7. Ben read the number only after Mia had written it.')
  },
})

const sheets = story({
  id: 'pl-go-gr-story-sheets',
  title: 'A sheet for each child',
  blurb: 'Each child has a sheet with a number, and draws only there.',
  legend: { active: 'drawing', write: 'ready' },
  inputs: [{ name: 'min', label: 'Minutes of the 3 children', type: 'array', default: '3 1 2', maxLen: 3 }],
  random: () => ({ min: [rint(1, 9), rint(1, 9), rint(1, 9)].join(' ') }),
  plain: [
    ['start', 'lay out a sheet for each child'],
    ['draw', 'all of them draw'],
    ['ready', 'one is ready, on their own sheet'],
    ['done', 'all are ready: look at them'],
  ],
  play: (t, v) => {
    const min = wholes(v.min, 1, 9, 3, 3)
    const what = ['sun', 'cat', 'car']
    const G = t.grid('sheets', [['', '', '']], { label: 'the sheets', rowLabels: [''], colLabels: ['1', '2', '3'] })
    t.step('start', 'Three children, three sheets. Child 1 has sheet 1, and so on.')
    for (let i = 0; i < 3; i++) G.role(0, i, 'active')
    t.step('draw', 'All draw at the same time. Nobody waits for a sheet.')
    const order = [0, 1, 2].sort((a, b) => min[a] - min[b])
    order.forEach((i, k) => {
      if (k) G.role(0, order[k - 1], null)
      G.set(0, i, what[i])
      G.role(0, i, 'write')
      t.step('ready', `Minute ${min[i]}: child ${i + 1} is ready. The ${what[i]} is on sheet ${i + 1}.`)
    })
    G.clear()
    t.step('done', `Ready in the order ${order.map((i) => i + 1).join(', ')}. But the sheets lie there as 1, 2, 3.`)
  },
})

export const stories: Algorithm[] = [cook, bank, board, sheets]
