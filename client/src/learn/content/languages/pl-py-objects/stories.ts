import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf, Sheet, typed } from '../own'

/* The object model, before any code: one person with two names, a list and a cupboard, a light with a counter, two who wait. */

const person = story({
  id: 'pl-py-obj-story-person',
  title: 'Priya and Pinky',
  blurb: 'Your friend is Priya at school and Pinky at home. Who gets the haircut?',
  legend: { active: 'changed', compare: 'the arrow of this name moves' },
  inputs: [{ name: 'h', label: 'The new hair', type: 'string', default: 'short', hint: 'short, curly or red' }],
  random: () => ({ h: ['short', 'curly', 'red'][rint(0, 2)] }),
  plain: [
    ['one', 'one person, called Priya'],
    ['two', 'a second name for the same person'],
    ['cut', '“Pinky” gets a haircut'],
    ['see', 'what does Priya look like?'],
    ['other', 'later, another child is called Pinky'],
  ],
  play: (t, v) => {
    const h = oneOf(v.h, ['short', 'curly', 'red'] as const)
    const G = t.grid('who', [['Priya', 'long hair']], { label: 'each line is one person', colLabels: ['names', 'looks'] })
    t.step('one', 'One person, one name, long hair.')
    G.set(0, 0, 'Priya, Pinky')
    G.role(0, 0, 'compare')
    t.step('two', 'At home your friend is called Pinky. There are two names now, and still one person.')
    G.clear()
    G.set(0, 1, `${h} hair`)
    G.role(0, 1, 'active')
    t.step('cut', `Pinky goes to the hairdresser. Now it is ${h}.`)
    G.clear()
    t.step('see', `At school they look at Priya: ${h} hair. Nobody did anything to “Priya”. It was only ever one head.`)
    G.set(0, 0, 'Priya')
    G.rows.push(['Pinky', 'no hair'])
    G.role(1, 0, 'compare')
    t.step('other', 'Years later a baby in the family is called Pinky. The name points to someone else now. Priya’s hair stays as it is.')
  },
})

const cupboard = story({
  id: 'pl-py-obj-story-cupboard',
  title: 'You copied the list, not the papers',
  blurb: 'Two folders, each with a list on the front. Where are the papers themselves?',
  legend: { write: 'changed now', active: 'both lists lead here' },
  inputs: [num('m', 'The new mark', 95, 0, 100)],
  random: () => ({ m: String(rint(40, 100)) }),
  plain: [
    ['list', 'a list that says where the papers are'],
    ['copy', 'copy the list'],
    ['title', 'write another title on your list'],
    ['paper', 'follow your list, change a paper'],
    ['oh', 'the other list leads to the same paper'],
    ['deep', 'to be safe: copy the papers too'],
  ],
  play: (t, v) => {
    const m = whole(v.m, 0, 100, 'a mark')
    const L = t.grid('lists', [['Om', 'shelf 1'], ['', '']], { label: 'the lists: title, and where the papers are', rowLabels: ['old', 'yours'] })
    const C = t.grid('shelf', [[70, '']], { label: 'marks in the cupboard', colLabels: ['shelf 1', 'shelf 2'] })
    t.step('list', 'The list has a title, and it says where the papers are: shelf 1. The marks are not on the list.')
    L.set(1, 0, 'Om')
    L.set(1, 1, 'shelf 1')
    t.step('copy', 'You copy the list, word for word. So yours says shelf 1 as well.')
    L.set(1, 0, 'Zoya')
    L.role(1, 0, 'write')
    t.step('title', 'You change the title on yours. The old list keeps its title, because it is another sheet.')
    L.clear()
    C.set(0, 0, m)
    C.role(0, 0, 'write')
    t.step('paper', `You go to shelf 1 and write ${m} on the paper.`)
    C.clear().role(0, 0, 'active')
    t.step('oh', `Whoever follows the old list finds ${m} too. There were two lists, but one paper.`)
    C.clear()
    C.set(0, 0, 70)
    C.set(0, 1, m)
    L.set(1, 1, 'shelf 2')
    t.step('deep', 'If the old marks must stay, copy the papers as well, and put yours on another shelf.')
  },
})

const light = story({
  id: 'pl-py-obj-story-light',
  title: 'The last one turns off the light',
  blurb: 'Nobody has to look around. A counter at the door is enough.',
  legend: { active: 'the counter changes', removed: 'the light goes off' },
  inputs: [{ name: 's', label: 'At the door', type: 'string', default: 'in in out out', hint: '2 to 6 times in or out, begin with in' }],
  random: () => ({ s: ['in in out out', 'in out', 'in in out in out out', 'in in out'][rint(0, 3)] }),
  plain: [
    ['first', 'someone comes in: the light goes on'],
    ['in', 'one more: count up'],
    ['out', 'one leaves: count down'],
    ['dark', '    0: the light goes off'],
    ['still', 'somebody is still there'],
  ],
  play: (t, v) => {
    const s = typed(v.s, /^in(\s+(in|out)){1,5}$/, 'Type in or out, 2 to 6 times, and begin with in.').split(/\s+/)
    const M = new Sheet(t, 'room', { label: 'the room' })
    let n = 0
    for (const x of s) {
      if (x === 'out' && !n) throw new Error('Nobody is in the room, so nobody can go out.')
      M.clear()
      n += x === 'in' ? 1 : -1
      M.set('people', n).set('light', n ? 'on' : 'off')
      if (!n) {
        M.mark('light', 'removed')
        t.step('dark', 'The last one leaves: 0. Nobody needs the light any more, so it goes off at once.')
      } else {
        M.mark('people', 'active')
        t.step(x === 'out' ? 'out' : n === 1 ? 'first' : 'in', x === 'out' ? `One leaves: ${n}. The light stays on.` : n === 1 ? 'Someone comes in: 1. The light goes on.' : `One more comes in: ${n}.`)
      }
    }
    if (n) {
      M.clear()
      t.step('still', `${n === 1 ? 'One is' : `${n} are`} still there, so the light is on. The counter never asks who it is, only how many.`)
    }
  },
})

const hall = story({
  id: 'pl-py-obj-story-hall',
  title: '“I’ll go when you go”',
  blurb: 'Two people wait for each other. The counter at the door will never reach 0.',
  legend: { removed: 'stuck', active: 'now' },
  inputs: [
    { name: 'p', label: 'One', type: 'string', default: 'Asha', hint: 'up to 6 letters' },
    { name: 'q', label: 'The other', type: 'string', default: 'Om', hint: 'up to 6 letters' },
  ],
  random: () => ({ p: ['Asha', 'Ravi'][rint(0, 1)], q: ['Om', 'Zoya'][rint(0, 1)] }),
  plain: [
    ['start', 'the party is over, two are left'],
    ['one', 'one waits for the other'],
    ['two', 'and the other for the first'],
    ['stuck', 'the counter stays at 2'],
    ['walk', 'a caretaker walks round and asks'],
    ['off', 'both go, and the light goes off'],
  ],
  play: (t, v) => {
    const w = (x: unknown) => typed(x, /^[a-z]{1,6}$/i, 'Type a name of 1 to 6 English letters.')
    const p = w(v.p)
    const q = w(v.q)
    if (p.toLowerCase() === q.toLowerCase()) throw new Error('Type two different names.')
    const G = t.graph('hall', [p, q], [], { label: 'who waits for whom', directed: true })
    const M = new Sheet(t, 'door', { label: 'at the door' })
    M.set('people', 2)
    t.step('start', 'Everyone else has gone. The counter says 2, so the light is on.')
    G.addEdge(p, q)
    G.role(p, 'active')
    t.step('one', `${p} says: “I’ll go when ${q} goes.”`)
    G.clear()
    G.addEdge(q, p)
    G.role(q, 'active')
    t.step('two', `And ${q} says: “I’ll go when ${p} goes.”`)
    G.clear()
    M.mark('people', 'removed')
    t.step('stuck', 'Nobody goes, so it never becomes 0. A counter can’t see that they only wait for each other.')
    M.clear()
    t.step('walk', 'Now and then a caretaker comes. The question is another one: “Is anybody out in the street waiting for you?” Nobody is.')
    G.removeEdge(p, q)
    G.removeEdge(q, p)
    M.set('people', 0).mark('people', 'active')
    t.step('off', 'So both can go, and the light goes off. It needed someone who looks at the whole room.')
  },
})

export const stories: Algorithm[] = [person, cupboard, light, hall]
