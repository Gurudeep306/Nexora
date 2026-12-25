import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Maps, before any code: a ticket for a coat, and the next bus. */

const HOOKS = ['red', '–', 'tan', '–', 'fur']
/** Asking by a number: a coat, or a clear "nothing". */
const coats = story({
  id: 'pl-rust-map-story-coats',
  title: 'A ticket at the cloakroom',
  blurb: 'You hand in a ticket. You get what hangs there, or you hear that nothing does.',
  legend: { active: 'the hook of your ticket', pick: 'your coat' },
  inputs: [num('n', 'Number on the ticket', 2, 0, 4)],
  random: () => ({ n: String(rint(0, 4)) }),
  plain: [
    ['start', 'every hook has its own number'],
    ['go', 'go straight to the hook of the ticket'],
    ['coat', '    a coat: hand it over'],
    ['none', '    nothing: say “nothing here”'],
    ['done', 'both are clear answers'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 4, 'a hook')
    const H = t.array('hooks', [...HOOKS], { label: 'the hooks' })
    const D = t.array('desk', [''], { label: 'handed over', index: false })
    const had = HOOKS[n]
    t.step('start', 'Five hooks. A coat hangs on three of them.')
    for (let ask = 1; ask <= 2; ask++) {
      const coat = H.get(n)
      H.clear()
      D.clear()
      H.role(n, 'active')
      D.set(0, '')
      t.step('go', ask === 1 ? `Ticket ${n}. Straight to hook ${n}, past all the others.` : `Someone hands in ticket ${n} once more.`)
      if (coat !== '–') {
        H.set(n, '–')
        D.set(0, coat ?? '')
        D.role(0, 'pick')
        t.step('coat', `Here it is: the ${coat} one. Now the hook is empty.`)
      } else t.step('none', `Nothing hangs on hook ${n}. That is an answer, and no accident.`)
    }
    H.clear()
    t.step('done', had === '–' ? 'Twice “nothing here”. Nobody was given an empty bag and told it is a coat.' : 'First a coat, then “nothing here”. You always know which of the two it is.')
  },
})

/** Asking for the next one: only an order can answer. */
const bus = story({
  id: 'pl-rust-map-story-bus',
  title: 'When does the next bus go?',
  blurb: 'The timetable is in order. So you go down until a time is not before now.',
  legend: { compare: 'is this one still to come?', pick: 'the next bus', dim: 'gone already' },
  inputs: [
    { name: 'a', label: 'Bus times (3 to 5 hours)', type: 'array', default: '9 11 14 17', maxLen: 5 },
    num('now', 'It is now', 12, 0, 23),
  ],
  random: () => ({ now: String(rint(6, 18)) }),
  plain: [
    ['start', 'the timetable, from early to late'],
    ['gone', 'before now: that one is gone'],
    ['next', 'not before now: take this one'],
    ['none', 'no time left: no bus today'],
  ],
  play: (t, v) => {
    const a = [...new Set(wholes(v.a, 0, 23, 3, 5))].sort((x, y) => x - y)
    const now = whole(v.now, 0, 23, 'an hour')
    const T = t.array('times', a, { label: 'the timetable', index: false })
    t.step('start', `It is ${now} o’clock. ${a.includes(now) ? 'Is there one right now?' : `There is no bus at exactly ${now}. You want the first one after it.`}`)
    for (let i = 0; i < a.length; i++) {
      T.clear()
      for (let k = 0; k < i; k++) T.role(k, 'dim')
      if (a[i] < now) {
        T.role(i, 'compare')
        t.step('gone', `${a[i]} is before ${now}. That one is gone.`)
      } else {
        T.role(i, 'pick')
        t.step('next', `${a[i]} is not before ${now}, so this is it. All later ones come after it, so you need not look at them.`)
        return
      }
    }
    T.clear()
    for (let k = 0; k < a.length; k++) T.role(k, 'dim')
    t.step('none', 'All of them are gone. No bus today: that is an answer too.')
  },
})

export const stories: Algorithm[] = [coats, bus]
