import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Borrowing, before any code: a timetable that is taken down too early, and a room booked until six. */

const TIMES = [7, 9, 12, 18]
/** Readers and a writer at the same time: a sheet with holes. */
const wall = story({
  id: 'pl-rust-bor-story-wall',
  title: 'The timetable is taken down',
  blurb: 'You copy the times from the wall. Someone else wants to write a new timetable.',
  legend: { active: 'copied now', dim: 'taken down' },
  inputs: [num('k', 'Lines copied before it is taken down', 2, 0, 4)],
  random: () => ({ k: String(rint(0, 4)) }),
  plain: [
    ['start', 'the timetable hangs on the wall'],
    ['copy', 'copy the next time'],
    ['take', 'someone takes it down'],
    ['wrong', 'copy on: there is nothing to see'],
    ['done', 'what would have been right?'],
  ],
  play: (t, v) => {
    const k = whole(v.k, 0, 4, 'a number of lines')
    const W = t.array('wall', [...TIMES], { label: 'on the wall', index: false })
    const S = t.array('sheet', ['', '', '', ''], { label: 'on your sheet', index: false })
    t.step('start', 'Four times. Many people can copy them at once, and nobody is in the way.')
    for (let i = 0; i < k; i++) {
      S.clear()
      S.set(i, TIMES[i])
      S.role(i, 'active')
      t.step('copy', `${TIMES[i]} o’clock is on your sheet.`)
    }
    S.clear()
    for (let i = 0; i < 4; i++) {
      W.set(i, '')
      W.role(i, 'dim')
    }
    t.step('take', k === 4 ? 'You have finished. Only now is the timetable taken down.' : 'Someone takes it down to write a new one. You are not finished yet.')
    if (k < 4) {
      for (let i = k; i < 4; i++) S.set(i, '?')
      t.step('wrong', `You look up, and the wall is bare. ${4 - k === 1 ? 'One time is' : `${4 - k} times are`} missing on your sheet.`)
    }
    t.step('done', k === 4 ? 'Nothing went wrong, because the writer waited for the last reader. That is the rule: many read, or one writes.' : 'Many may read at once. But whoever wants to write must wait until the last reader has finished.')
  },
})

/** A loan ends with its last use, not at the hour on the booking. */
const room = story({
  id: 'pl-rust-bor-story-room',
  title: 'Booked until six',
  blurb: 'A group has the room from one to six. The last person leaves earlier.',
  legend: { active: 'someone is in the room', pick: 'free from here on', dim: 'over' },
  inputs: [num('last', 'The last person leaves at', 4, 2, 6)],
  random: () => ({ last: String(rint(2, 6)) }),
  plain: [
    ['start', 'the booking says: one to six'],
    ['use', 'someone is still inside: wait'],
    ['free', 'the last one has left: go in'],
    ['done', 'what counts, paper or people?'],
  ],
  play: (t, v) => {
    const last = whole(v.last, 2, 6, 'an hour')
    const R = t.array('hours', [1, 2, 3, 4, 5, 6], { label: 'the hours', dense: true, index: false })
    const paint = (now: number) => {
      R.clear()
      for (let k = 0; k < now; k++) R.role(k, 'dim')
    }
    t.step('start', 'The next group waits outside. On the door it says: until six.')
    for (let h = 1; h < last; h++) {
      paint(h - 1)
      R.role(h - 1, 'active')
      t.step('use', `${h} o’clock: people are inside. Nobody may move the furniture now.`)
    }
    paint(last - 1)
    R.role(last - 1, 'pick')
    t.step('free', `${last} o’clock: the last person leaves. The next group can go in.`)
    const saved = 6 - last
    t.step('done', saved ? `By the paper they would have waited ${saved} hour${saved === 1 ? '' : 's'} more, for a room with nobody in it. What counts is the last one inside.` : 'This time someone stayed to the very end. So paper and people say the same.')
  },
})

export const stories: Algorithm[] = [wall, room]
