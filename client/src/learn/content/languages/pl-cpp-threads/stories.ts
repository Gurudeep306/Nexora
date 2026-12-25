import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Threads, before any code: the everyday problem of each page, played out. */

/** The slower one decides. */
const cooks = story({
  id: 'pl-cpp-thr-story-cooks',
  title: 'One cook or two',
  blurb: 'Rice and curry. Each square is ten minutes of work.',
  legend: { active: 'cooking', compare: 'both at once', dim: 'waits' },
  inputs: [num('rice', 'Rice, in tens of minutes', 1, 1, 2), num('curry', 'Curry, in tens of minutes', 3, 1, 3)],
  random: () => ({ rice: String(rint(1, 2)), curry: String(rint(1, 3)) }),
  plain: [
    ['alone', 'one cook: first the rice'],
    ['then', '    and only then the curry'],
    ['long', '    dinner: rice plus curry'],
    ['two', 'two cooks start together'],
    ['side', '    both work at the same time'],
    ['wait', '    one is ready, and waits'],
    ['eat', '    dinner: when the slower one is ready'],
  ],
  play: (t, v) => {
    const r = whole(v.rice, 1, 2, 'a number')
    const c = whole(v.curry, 1, 3, 'a number')
    const cols = Array.from({ length: r + c }, (_, i) => String((i + 1) * 10))
    const blank = () => cols.map(() => '')
    const A = t.grid('one', [blank(), blank()], { label: 'one cook', rowLabels: ['rice', 'curry'], colLabels: cols })
    for (let i = 0; i < r; i++) {
      A.clear()
      A.set(0, i, '•')
      A.role(0, i, 'active')
      t.step('alone', `Om is alone. Ten more minutes for the rice: ${(i + 1) * 10} so far.`)
    }
    for (let i = 0; i < c; i++) {
      A.clear()
      A.set(1, r + i, '•')
      A.role(1, r + i, 'active')
      t.step('then', `Now the curry. ${(r + i + 1) * 10} minutes have passed.`)
    }
    A.clear()
    t.step('long', `Dinner after ${(r + c) * 10} minutes. While the rice cooked, nothing happened to the curry.`)
    const end = Math.max(r, c)
    t.drop(A)
    const B = t.grid('one', [blank(), blank()], { label: 'two cooks', rowLabels: ['Om, rice', 'Zoe, curry'], colLabels: cols })
    t.step('two', 'The next day, Zoe comes to help. Om takes the rice, Zoe the curry.')
    for (let i = 0; i < end; i++) {
      B.clear()
      if (i < r && i < c) {
        B.set(0, i, '•')
        B.set(1, i, '•')
        B.role(0, i, 'compare')
        B.role(1, i, 'compare')
        t.step('side', `Both cook in the same ten minutes. ${(i + 1) * 10} so far.`)
      } else {
        const row = i < r ? 0 : 1
        B.set(row, i, '•')
        B.role(row, i, 'active')
        B.set(1 - row, i, '–')
        B.role(1 - row, i, 'dim')
        t.step('wait', `${row ? 'Om' : 'Zoe'} is ready and waits. ${row ? 'Zoe' : 'Om'} still cooks. ${(i + 1) * 10} so far.`)
      }
    }
    B.clear()
    t.step('eat', `Dinner after ${end * 10} minutes, not ${(r + c) * 10}. The slower dish decides. If one dish needed the other, two cooks would be no help.`)
  },
})

/** Two came, the board says one. */
const board = story({
  id: 'pl-cpp-thr-story-board',
  title: 'Two people, one board',
  blurb: 'Read the number, add one in your head, write it back. And if two do so at once?',
  legend: { active: 'reads', write: 'writes', pick: 'one is missing', done: 'right' },
  inputs: [num('start', 'The board says', 5, 0, 20)],
  random: () => ({ start: String(rint(0, 20)) }),
  plain: [
    ['board', 'the board counts the guests'],
    ['read', 'read the number on the board'],
    ['write', 'write down one more'],
    ['lost', 'two came. what does the board say?'],
    ['again', 'once more, one after the other'],
    ['right', 'now the board is right'],
  ],
  play: (t, v) => {
    const s = whole(v.start, 0, 20, 'a number')
    const B = t.array('board', [s], { label: 'the board', index: false })
    const H = t.grid('heads', [['', '']], { label: 'what each one has in mind', colLabels: ['Om', 'Zoe'] })
    const mind = [0, 0]
    const mv = (who: number, step: 'read' | 'write', note: string) => {
      B.clear()
      H.clear()
      if (step === 'read') {
        mind[who] = Number(B.values()[0])
        H.set(0, who, mind[who])
        H.role(0, who, 'active')
      } else {
        B.set(0, mind[who] + 1)
        B.role(0, 'write')
      }
      t.step(step, note)
    }
    t.step('board', `Whoever comes in adds one to the board. It says ${s}. Om and Zoe come through two doors.`)
    mv(0, 'read', `Om reads ${s}.`)
    mv(1, 'read', `Zoe reads in the same moment. The board still says ${s}.`)
    mv(0, 'write', `Om adds one in the head, and writes ${s + 1}.`)
    mv(1, 'write', `Zoe does the same with the ${s} from before, and writes ${s + 1} too.`)
    B.clear()
    B.role(0, 'pick')
    t.step('lost', `Two people came, but the board went from ${s} to ${s + 1}. Neither of them made a mistake.`)
    B.clear()
    B.set(0, s)
    H.set(0, 0, '')
    H.set(0, 1, '')
    t.step('again', `Once more from ${s}. This time Zoe waits until Om has written.`)
    mv(0, 'read', `Om reads ${s}.`)
    mv(0, 'write', `Om writes ${s + 1}.`)
    mv(1, 'read', `Only now does Zoe read: ${s + 1}.`)
    mv(1, 'write', `Zoe writes ${s + 2}.`)
    B.clear()
    B.role(0, 'done')
    t.step('right', `Two people, and ${s + 2}. It isn’t about being quick. Nobody may come in between reading and writing.`)
  },
})

/** One key, one person inside. */
const key = story({
  id: 'pl-cpp-thr-story-key',
  title: 'One key at the counter',
  blurb: 'Whoever has the key goes in. The others wait for the key, not for a sign.',
  legend: { pick: 'has the key', dim: 'waits', done: 'has been in' },
  inputs: [num('people', 'People who need to go', 3, 1, 4)],
  random: () => ({ people: String(rint(2, 4)) }),
  plain: [
    ['hook', 'one bathroom, one key on a hook'],
    ['take', 'the key is there: take it, go in'],
    ['wait', '    the others find an empty hook'],
    ['back', 'come out, and hang the key back'],
    ['end', 'never two inside at once'],
  ],
  play: (t, v) => {
    const n = whole(v.people, 1, 4, 'a number of people')
    const who = ['Om', 'Zoe', 'Ali', 'Mia'].slice(0, n)
    const P = t.array('people', who, { label: 'who needs to go', index: false })
    const H = t.array('hook', ['key'], { label: 'the hook', index: false })
    const R = t.array('room', ['–'], { label: 'inside', index: false })
    t.step('hook', `A café with one bathroom. ${n === 1 ? 'One person needs' : `${n} people need`} it, and the key hangs at the counter.`)
    who.forEach((x, i) => {
      const paint = () => {
        P.clear()
        for (let k = 0; k < i; k++) P.role(k, 'done')
      }
      paint()
      P.role(i, 'pick')
      H.set(0, '–')
      R.set(0, x)
      t.step('take', `The key is on the hook. ${x} takes it and goes in.`)
      if (i < n - 1) {
        for (let k = i + 1; k < n; k++) P.role(k, 'dim')
        t.step('wait', `${who[i + 1]} looks at the hook: empty. So ${who[i + 1]} waits, and doesn’t even try the door.`)
      }
      paint()
      P.role(i, 'done')
      H.set(0, 'key')
      R.set(0, '–')
      t.step('back', `${x} comes out and hangs the key back.`)
    })
    P.clear()
    t.step('end', 'Never were two inside. But it only works because everyone asks for the key. The door would not have stopped anybody.')
  },
})

/** Everyone has one thing and waits for the next. */
const table = story({
  id: 'pl-cpp-thr-story-table',
  title: 'Pen, ink and nobody writes',
  blurb: 'To write you need two things. Everyone takes one first. Which one makes all the difference.',
  legend: { active: 'takes it', removed: 'waits for it', done: 'has written' },
  inputs: [num('people', 'People at the table', 2, 2, 3)],
  random: () => ({ people: String(rint(2, 3)) }),
  plain: [
    ['need', 'each needs two things to write'],
    ['grab', 'each takes one of them first'],
    ['stuck', 'each waits for the second. for ever'],
    ['rule', 'a rule: the lower number first'],
    ['low', '    take your lower number'],
    ['hold', '    it is taken: wait, with empty hands'],
    ['write', '    you have both: write, put them back'],
  ],
  play: (t, v) => {
    const n = whole(v.people, 2, 3, 'a number of people')
    const who = ['Om', 'Zoe', 'Ali'].slice(0, n)
    const thing = ['pen', 'ink', 'pad'].slice(0, n)
    // Person i needs the things i and i + 1, round the table.
    const first = who.map((_, i) => i)
    const second = who.map((_, i) => (i + 1) % n)
    const T = t.array('things', thing.map(() => '–'), { label: `on the table, and who has it: ${thing.map((x, i) => `${i + 1} ${x}`).join(', ')}`, index: false })
    t.step('need', `${n} people want to write. ${who.map((x, i) => `${x} needs the ${thing[first[i]]} and the ${thing[second[i]]}`).join('. ')}.`)
    who.forEach((x, i) => {
      T.clear()
      T.set(first[i], x)
      T.role(first[i], 'active')
      t.step('grab', `${x} takes the ${thing[first[i]]}.`)
    })
    T.clear()
    for (let i = 0; i < n; i++) T.role(i, 'removed')
    t.step('stuck', `${who.map((x, i) => `${x} waits for the ${thing[second[i]]}`).join(', ')}. Nobody lets go, so nobody writes. Not now, and not tomorrow.`)
    T.clear()
    for (let i = 0; i < n; i++) T.set(i, '–')
    t.step('rule', `Everything goes back. A new rule: the things have numbers, ${thing.map((x, i) => `${i + 1} ${x}`).join(', ')}. Everyone takes the lower number first.`)
    const low = who.map((_, i) => Math.min(first[i], second[i]))
    const high = who.map((_, i) => Math.max(first[i], second[i]))
    for (let i = 0; i < n - 1; i++) {
      T.clear()
      T.set(low[i], who[i])
      T.role(low[i], 'active')
      t.step('low', `${who[i]} takes the ${thing[low[i]]}.`)
    }
    const last = n - 1
    T.clear()
    T.role(low[last], 'removed')
    t.step('hold', `${who[last]} has to begin with the ${thing[low[last]]} as well, and that is taken. So ${who[last]} waits, and keeps nothing from anybody.`)
    for (let i = n - 2; i >= 0; i--) {
      T.clear()
      T.set(high[i], who[i])
      T.role(high[i], 'done')
      T.role(low[i], 'done')
      t.step('write', `The ${thing[high[i]]} is free. ${who[i]} takes it, writes, and puts both back.`)
      T.set(high[i], '–')
      T.set(low[i], '–')
    }
    T.clear()
    T.set(low[last], who[last])
    T.set(high[last], who[last])
    T.role(low[last], 'done')
    T.role(high[last], 'done')
    t.step('write', `Now both are free for ${who[last]} too. All have written. The rule cost nothing, and there is no ring of waiting any more.`)
  },
})

export const stories: Algorithm[] = [cooks, board, key, table]
