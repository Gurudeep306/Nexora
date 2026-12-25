import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* select, context, mutex and once, before any code: two taxis, a slip in a kitchen, one bed for a guest, an oven. */

const taxis = story({
  id: 'pl-go-sy-story-taxis',
  title: 'Two taxis, and six minutes',
  blurb: 'You called two, and you take the first one. After six minutes you walk.',
  legend: { active: 'you watch these', write: 'this one came first' },
  inputs: [num('red', 'Red comes after minutes', 4, 1, 9), num('blue', 'Blue comes after minutes', 2, 1, 9)],
  random: () => ({ red: String(rint(1, 9)), blue: String(rint(1, 9)) }),
  plain: [
    ['start', 'call two taxis, look at the clock'],
    ['watch', 'stand where you see all three'],
    ['taxi', 'a taxi is first: get in'],
    ['walk', 'the 6 minutes are first: walk'],
    ['done', 'forget about the others'],
  ],
  play: (t, v) => {
    const r = whole(v.red, 1, 9, 'minutes')
    const b = whole(v.blue, 1, 9, 'minutes')
    const G = t.grid('wait', [[r, b, 6]], { label: 'comes after minutes', rowLabels: [''], colLabels: ['red', 'blue', 'clock'] })
    t.step('start', 'You called a red one and a blue one. And you give them 6 minutes.')
    for (let i = 0; i < 3; i++) G.role(0, i, 'active')
    t.step('watch', 'You don’t know the times. So you wait for whatever comes first.')
    G.clear()
    const first = Math.min(r, b)
    if (first < 6) {
      const red = r <= b
      G.role(0, red ? 0 : 1, 'write')
      t.step('taxi', r === b ? `Minute ${r}: both are there at once. One is as good as the other, so you take the red one.` : `Minute ${first}: the ${red ? 'red' : 'blue'} one is there. You get in.`)
      G.clear()
      t.step('done', 'You stop looking for the other one, and at the clock.')
      return
    }
    G.role(0, 2, 'write')
    t.step('walk', first === 6 ? 'Minute 6: the time is over, just as a taxi turns the corner. Either would be fine. You walk.' : 'Minute 6: the time is over, and nobody is there. You walk.')
    G.clear()
    t.step('done', 'Without the clock, you would still be standing there.')
  },
})

const slip = story({
  id: 'pl-go-sy-story-slip',
  title: 'The guest has left',
  blurb: 'The news is on the slip. The cook looks at it before each step.',
  legend: { active: 'the cook looks', write: 'done now', removed: 'crossed out' },
  inputs: [num('leaves', 'The guest leaves in minute', 2, 1, 4)],
  random: () => ({ leaves: String(rint(1, 4)) }),
  plain: [
    ['start', 'a slip comes to the kitchen'],
    ['work', 'slip is fine: do the next step'],
    ['leave', 'guest leaves: cross out the slip'],
    ['look', 'look at the slip again'],
    ['stop', 'crossed out: stop'],
  ],
  play: (t, v) => {
    const m = whole(v.leaves, 1, 4, 'a minute')
    const steps = ['wash', 'cut', 'fry', 'mix', 'serve']
    const S = t.array('slip', ['soup'], { label: 'the slip', index: false, inline: true })
    const W = t.array('steps', steps, { label: 'five steps, a minute each', index: false, dense: true })
    t.step('start', 'Soup for table 4. Each of the five steps takes a minute.')
    for (let i = 0; i < m; i++) {
      W.clear()
      W.role(i, 'write')
      t.step('work', `The slip is fine. Minute ${i + 1}: ${steps[i]}.`)
    }
    S.set(0, 'gone')
    S.role(0, 'removed')
    t.step('leave', `In the same minute, the guest leaves. The waiter crosses out the slip. The cook goes on for a moment: nobody pulls the pan away.`)
    W.clear()
    S.role(0, 'active')
    t.step('look', `Before “${steps[m]}”, the cook looks at the slip.`)
    S.role(0, 'removed')
    const rest = 5 - m
    t.step('stop', `Crossed out. The cook stops, and saves ${rest === 1 ? 'the last step' : `${rest} steps`}.${m === 4 ? ' Not much, but better than soup for nobody.' : ''}`)
  },
})

const key = story({
  id: 'pl-go-sy-story-key',
  title: 'One bed for a guest',
  blurb: 'Two people share a flat, and a book for the guest bed. The book is in a box, and the box may have a key.',
  legend: { active: 'looks into the book', write: 'just written' },
  inputs: [num('key', 'Is there a key? Yes 1, no 0', 1, 0, 1)],
  random: () => ({ key: String(rint(0, 1)) }),
  plain: [
    ['start', 'one bed, and a book'],
    ['take', 'take the key, or wait for it'],
    ['look', 'look: is the bed free?'],
    ['write', 'yes: write in your guest'],
    ['give', 'give the key back'],
    ['done', 'how many come tonight?'],
  ],
  play: (t, v) => {
    const k = whole(v.key, 0, 1, 'a number')
    const B = t.array('book', [], { label: 'in the book', index: false, inline: true, capacity: 2 })
    if (!k) {
      t.step('start', 'Mia and Ben both want to invite somebody for tonight. There is no key.')
      t.step('look', 'Mia opens the book. Nobody is in it. “Free!”')
      t.step('look', 'Ben looks over Mia’s shoulder. Still nobody. “Free!”')
      B.push('Lea')
      B.role(0, 'write')
      t.step('write', 'Mia writes in Lea.')
      B.clear()
      B.push('Om')
      B.role(1, 'write')
      t.step('write', 'Ben writes in Om. The bed was free a moment ago, after all.')
      B.clear()
      t.step('done', 'Two guests and one bed. Both looked first, and both were right when they looked.')
      return
    }
    const K = t.grid('key', [['', '']], { label: 'who has the key', rowLabels: [''], colLabels: ['Mia', 'Ben'] })
    t.step('start', 'Mia and Ben both want to invite somebody for tonight. The book is locked in.')
    K.set(0, 0, 'key')
    K.role(0, 0, 'write')
    t.step('take', 'Mia is first and takes the key. Ben waits.')
    K.clear()
    t.step('look', 'Nobody is in the book. The bed is free, and nobody can change that now.')
    B.push('Lea')
    B.role(0, 'write')
    t.step('write', 'Mia writes in Lea.')
    B.clear()
    K.set(0, 0, '')
    K.set(0, 1, 'key')
    K.role(0, 1, 'write')
    t.step('give', 'Mia gives the key back, and Ben takes it.')
    K.clear()
    B.role(0, 'active')
    t.step('look', 'Ben looks: Lea is in the book. The bed is taken, so Ben’s guest comes tomorrow.')
    B.clear()
    K.set(0, 1, '')
    t.step('give', 'Ben gives the key back as well, though nothing was written.')
    t.step('done', 'One guest, one bed. Looking and writing were one piece, with nobody in between.')
  },
})

const oven = story({
  id: 'pl-go-sy-story-oven',
  title: 'Who heats the oven?',
  blurb: 'The first one who needs it switches it on. Nobody else has to.',
  legend: { active: 'comes now', write: 'waits so long' },
  inputs: [{ name: 'at', label: 'Three cooks come in minute', type: 'array', default: '0 4 15', maxLen: 3 }],
  random: () => ({ at: [rint(0, 5), rint(6, 12), rint(13, 30)].join(' ') }),
  plain: [
    ['start', 'the oven is cold'],
    ['on', 'first one: switch it on, wait'],
    ['wait', 'it is heating: wait for it, too'],
    ['hot', 'it is hot: just bake'],
    ['done', 'how often was it switched on?'],
  ],
  play: (t, v) => {
    const at = wholes(v.at, 0, 60, 3, 3).sort((a, b) => a - b)
    const G = t.grid('cooks', [at, ['', '', '']], { label: 'in minutes', rowLabels: ['comes', 'waits'], colLabels: ['A', 'B', 'C'] })
    t.step('start', 'It needs 10 minutes to get hot. Nobody switches it on in advance: perhaps nobody bakes today.')
    const hot = at[0] + 10
    at.forEach((m, i) => {
      const w = Math.max(0, hot - m)
      G.clear()
      G.set(1, i, w)
      G.role(0, i, 'active')
      G.role(1, i, 'write')
      const n = 'ABC'[i]
      if (i === 0) t.step('on', `Minute ${m}: ${n} finds it cold and switches it on. It will be hot in minute ${hot}.`)
      else if (w) t.step('wait', `Minute ${m}: ${n} sees that it is heating already. Only ${w} minute${w === 1 ? '' : 's'} to wait.`)
      else t.step('hot', `Minute ${m}: it is hot. ${n} bakes at once.`)
    })
    G.clear()
    t.step('done', 'It was switched on once, by whoever came first. And nobody put bread into a cold oven.')
  },
})

export const stories: Algorithm[] = [taxis, slip, key, oven]
