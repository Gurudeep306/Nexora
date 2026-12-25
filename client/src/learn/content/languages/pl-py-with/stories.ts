import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { story } from '../../dsa/story'
import { oneOf, Sheet, typed } from '../own'

/* Context managers, before any code: a till and an alarm, a guard at night, a table laid and cleared. */

const till = story({
  id: 'pl-py-wit-story-till',
  title: 'The till and the fire alarm',
  blurb: 'You open the drawer and count. Then you leave, one way or another. Is it shut?',
  legend: { active: 'happens now', removed: 'left open' },
  inputs: [
    { name: 'a', label: 'Does the alarm ring?', type: 'string', default: 'yes', hint: 'yes or no' },
    { name: 's', label: 'Does the drawer have a spring?', type: 'string', default: 'no', hint: 'yes or no' },
  ],
  random: () => ({ a: ['yes', 'no'][rint(0, 1)], s: ['yes', 'no'][rint(0, 1)] }),
  plain: [
    ['open', 'open the drawer'],
    ['count', 'count the money'],
    ['alarm', 'the alarm rings: run!'],
    ['push', 'finished: you push the drawer shut'],
    ['spring', 'a spring pulls it shut when you leave'],
    ['bad', 'nobody has shut it'],
  ],
  play: (t, v) => {
    const alarm = oneOf(v.a, ['yes', 'no'] as const) === 'yes'
    const spring = oneOf(v.s, ['yes', 'no'] as const) === 'yes'
    const M = new Sheet(t, 'till', { label: 'the till' })
    M.set('drawer', 'shut').set('money', '900')
    M.set('drawer', 'open').mark('drawer', 'active')
    t.step('open', `You open the drawer.${spring ? ' It has a spring that will pull it shut.' : ' You will have to shut it yourself at the end.'}`)
    M.clear().mark('money', 'active')
    t.step('count', 'You count: 500, 700, …')
    M.clear()
    if (alarm) t.step('alarm', 'The alarm rings, and you run. All that you still wanted to do stays undone.')
    if (spring) {
      M.set('drawer', 'shut').mark('drawer', 'active')
      t.step('spring', `${alarm ? 'You didn’t think of the drawer. The spring did.' : 'You finish and leave. The spring pulls it shut.'} It doesn’t ask why you left.`)
    } else if (alarm) {
      M.mark('drawer', 'removed')
      t.step('bad', 'The drawer is open, with 900 in it. “Shut it at the end” is no good if you never get to the end.')
    } else {
      M.set('drawer', 'shut').mark('drawer', 'active')
      t.step('push', 'You finish, and push it shut. All is well, as long as nothing comes in between.')
    }
  },
})

const night = story({
  id: 'pl-py-wit-story-night',
  title: 'A tap, or a fire?',
  blurb: 'At the end of the round, the guard says what was wrong. Who has to know?',
  legend: { active: 'found', done: 'dealt with', removed: 'reported' },
  inputs: [{ name: 'w', label: 'What happens', type: 'string', default: 'tap', hint: 'nothing, tap or fire' }],
  random: () => ({ w: ['nothing', 'tap', 'fire'][rint(0, 2)] }),
  plain: [
    ['round', 'the guard ends the round, and locks up'],
    ['told', 'was something wrong?'],
    ['calm', '    nothing: go home'],
    ['mine', '    a dripping tap: “that’s for me”'],
    ['report', '    anything else: tell those above'],
  ],
  play: (t, v) => {
    const w = oneOf(v.w, ['nothing', 'tap', 'fire'] as const)
    const M = new Sheet(t, 'book', { label: 'the guard’s book' })
    M.set('doors', 'locked').set('found', '?')
    t.step('round', 'First the doors are locked. That is done every night, whatever else has happened.')
    M.set('found', w).mark('found', 'active')
    t.step('told', w === 'nothing' ? 'Nothing was wrong tonight.' : w === 'tap' ? 'A tap is dripping on the first floor.' : 'There is a fire on the first floor.')
    M.clear()
    if (w === 'nothing') t.step('calm', 'So there is nothing to decide. Good night.')
    else if (w === 'tap') {
      M.mark('found', 'done')
      t.step('mine', 'The guard is there for exactly this, and turns it off. Nobody above hears of it, and the day begins as usual.')
    } else {
      M.mark('found', 'removed')
      t.step('report', 'That is not for the guard alone. The report goes up at once. To keep quiet here would be the worst mistake.')
    }
  },
})

const table = story({
  id: 'pl-py-wit-story-table',
  title: 'Lay, eat, clear away',
  blurb: 'The first and the last step belong to one person. What is between them changes daily.',
  legend: { write: 'put there now', active: 'the meal' },
  inputs: [{ name: 'm', label: 'The meal', type: 'string', default: 'dosa', hint: 'up to 6 letters' }],
  random: () => ({ m: ['dosa', 'rice', 'soup', 'idli'][rint(0, 3)] }),
  plain: [
    ['empty', 'the table is empty'],
    ['lay', 'the helper lays the table'],
    ['wait', 'and steps aside'],
    ['eat', 'you eat, whatever it is today'],
    ['clear', 'the helper goes on: clears away'],
  ],
  play: (t, v) => {
    const m = typed(v.m, /^[a-z]{1,6}$/i, 'Type a word of 1 to 6 English letters.')
    const T = t.array('table', [], { label: 'on the table', index: false, capacity: 3 })
    t.step('empty', 'One helper takes care of the table, before and after the meal.')
    T.push('plate')
    T.push('spoon')
    T.role(1, 'write')
    t.step('lay', 'The helper brings a plate and a spoon.')
    T.clear()
    t.step('wait', 'Then the helper steps aside, in the middle of the work. The second half is not forgotten, it only waits.')
    T.push(m)
    T.role(2, 'active')
    t.step('eat', `Today it is ${m}. The helper doesn’t need to know that.`)
    T.clear()
    while (T.length) T.remove(0)
    t.step('clear', 'You get up, and the helper goes on where the work had stopped. The table is as empty as before.')
  },
})

export const stories: Algorithm[] = [till, night, table]
