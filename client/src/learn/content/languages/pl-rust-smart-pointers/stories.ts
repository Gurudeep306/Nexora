import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Smart pointers, before any code: a shared flat, and two friends who wait for each other. */

const FLAT = ['Asha', 'Om', 'Ravi', 'Tara']
/** Counting the owners: the last one hands in the key. */
const flat = story({
  id: 'pl-rust-ptr-story-flat',
  title: 'The last one hands in the key',
  blurb: 'Friends share a flat. They move out one after another, and nobody knows beforehand who will be last.',
  legend: { active: 'moves now', dim: 'has moved out' },
  inputs: [num('n', 'Friends in the flat', 3, 1, 4)],
  random: () => ({ n: String(rint(1, 4)) }),
  plain: [
    ['in', 'one moves in: the number goes up'],
    ['out', 'one moves out: the number goes down'],
    ['stay', '    not 0: someone still lives here'],
    ['key', '    0: hand in the key'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 1, 4, 'a number of friends')
    const names = FLAT.slice(0, n)
    const P = t.array('flat', names.map(() => ''), { label: 'in the flat', dense: true, index: false })
    const C = t.array('count', [0], { label: 'how many live here', index: false })
    names.forEach((x, i) => {
      P.clear()
      P.set(i, x)
      P.role(i, 'active')
      C.set(0, i + 1)
      t.step('in', `${x} moves in. On the door it says ${i + 1} now.`)
    })
    // They leave in another order than they came: the first one in need not be the last one out.
    const order = names.map((_, i) => (i + 1) % n)
    order.forEach((who, k) => {
      const left = n - 1 - k
      P.clear()
      for (const x of order.slice(0, k)) P.role(x, 'dim')
      P.role(who, 'active')
      C.set(0, left)
      t.step('out', `${names[who]} moves out. ${left} ${left === 1 ? 'is' : 'are'} left.`)
      P.role(who, 'dim')
      if (left) t.step('stay', `Not 0, so the flat stays. ${names[who]} doesn’t have to know who is still there.`)
      else t.step('key', `0. So ${names[who]} was the last one, and hands in the key. Exactly once, and not too early.`)
    })
  },
})

/** Two who wait for each other never leave. */
const goodbye = story({
  id: 'pl-rust-ptr-story-goodbye',
  title: '“I’ll leave when you have left”',
  blurb: 'Two friends are at a party. How many of them wait for the other one to go first?',
  legend: { active: 'thinks about leaving', done: 'has gone home' },
  inputs: [num('w', 'How many wait for the other', 2, 1, 2)],
  random: () => ({ w: String(rint(1, 2)) }),
  plain: [
    ['start', 'the party is over'],
    ['wait', 'the other one is here: wait'],
    ['go', 'waits for nobody: go home'],
    ['after', 'the other one has gone: go too'],
    ['done', 'who is still there?'],
  ],
  play: (t, v) => {
    const w = whole(v.w, 1, 2, 'a number')
    const G = t.grid('party', [['Asha', 'Om'], ['here', 'here']], { label: 'at the party', rowLabels: ['who', 'is'], colLabels: ['1', '2'], dense: true })
    t.step('start', w === 2 ? 'Asha says: I’ll go when Om has gone. Om says the same about Asha.' : 'Asha says: I’ll go when Om has gone. Om only knows where Asha lives, and can visit later.')
    G.role(1, 0, 'active')
    t.step('wait', 'Asha looks: Om is still here. So Asha waits.')
    G.clear()
    G.role(1, 1, 'active')
    if (w === 2) {
      t.step('wait', 'Om looks: Asha is still here. So Om waits.')
      G.clear()
      G.role(1, 0, 'active')
      t.step('wait', 'Midnight. Asha looks again. Nothing has changed, and nothing ever will.')
      G.clear()
      t.step('done', 'Both are there for ever, though everyone else went home long ago. One of the two would have to stop waiting.')
      return
    }
    G.set(1, 1, 'home')
    t.step('go', 'Om waits for nobody, and goes home.')
    G.clear()
    G.role(1, 1, 'done')
    G.set(1, 0, 'home')
    G.role(1, 0, 'active')
    t.step('after', 'Asha looks: Om has gone. So Asha goes too.')
    G.clear()
    t.step('done', 'The hall is empty. It was enough that one of the two only knew the address, and didn’t wait.')
  },
})

export const stories: Algorithm[] = [flat, goodbye]
