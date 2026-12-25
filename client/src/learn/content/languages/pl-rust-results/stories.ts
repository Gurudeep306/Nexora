import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Option and Result, before any code: a letterbox, and three checks at the airport. */

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
/** Look first, then use what is there. */
const letterbox = story({
  id: 'pl-rust-res-story-letterbox',
  title: 'Is there a letter?',
  blurb: 'Every day you open the letterbox before you read. Some days it is empty.',
  legend: { active: 'opened today', done: 'read', dim: 'was empty' },
  inputs: [{ name: 'a', label: 'Letters on each day (2 to 5 numbers, 0 to 9)', type: 'array', default: '2 0 1 0', maxLen: 5 }],
  random: () => ({ a: Array.from({ length: rint(3, 5) }, () => rint(0, 2)).join(' ') }),
  plain: [
    ['start', 'shut: nobody can see inside'],
    ['open', 'open it, and look'],
    ['some', '    letters: read them'],
    ['none', '    empty: go back in'],
    ['done', 'the week is over'],
  ],
  play: (t, v) => {
    const a = wholes(v.a, 0, 9, 2, 5)
    const G = t.grid('week', [DAYS.slice(0, a.length), a.map(() => '?')], { label: 'the letterbox', rowLabels: ['day', 'in it'], colLabels: a.map(() => ''), dense: true })
    const R = t.array('read', [0], { label: 'letters read', index: false })
    let read = 0
    const paint = (now: number) => {
      G.clear()
      for (let k = 0; k < now; k++) G.role(1, k, a[k] ? 'done' : 'dim')
    }
    t.step('start', 'From outside, a full letterbox and an empty one look the same.')
    a.forEach((n, i) => {
      paint(i)
      G.set(1, i, n || '–')
      G.role(1, i, 'active')
      t.step('open', `${DAYS[i]}: open it. ${n ? `There ${n === 1 ? 'is 1 letter' : `are ${n} letters`}.` : 'Nothing in it.'}`)
      paint(i + 1)
      if (n) {
        read += n
        R.set(0, read)
        t.step('some', `Now you may read. That makes ${read} so far.`)
      } else t.step('none', 'Nothing to read, and nothing went wrong. An empty box is an ordinary day.')
    })
    t.step('done', `${read} letter${read === 1 ? '' : 's'} read. Because you looked first each time, you never read a letter that wasn’t there.`)
  },
})

const CHECKS = ['ID', 'bag', 'fee']
const WHY = ['the photo doesn’t match', 'there is a knife in it', 'it hasn’t been paid']
/** The first failure ends it, and its reason goes back. */
const checks = story({
  id: 'pl-rust-res-story-checks',
  title: 'Three checks before the plane',
  blurb: 'Whoever fails a check goes straight back, and is told why. The checks after it never see them.',
  legend: { active: 'being checked', done: 'passed', dim: 'never reached' },
  inputs: [num('at', 'Fails at check, 0 for none', 2, 0, 3)],
  random: () => ({ at: String(rint(0, 3)) }),
  plain: [
    ['start', 'three checks, one after another'],
    ['check', 'the next check looks'],
    ['pass', '    good: go on'],
    ['back', '    not good: back, with the reason'],
    ['done', 'all passed: on to the plane'],
  ],
  play: (t, v) => {
    const at = whole(v.at, 0, 3, 'a check')
    const C = t.grid('checks', [CHECKS, ['', '', '']], { label: 'the checks', rowLabels: ['check', 'result'], colLabels: ['1', '2', '3'], dense: true })
    const paint = (now: number) => {
      C.clear()
      for (let k = 0; k < now; k++) C.role(1, k, 'done')
    }
    t.step('start', 'The ID, the bag, the fee. All three must be good.')
    for (let i = 0; i < 3; i++) {
      paint(i)
      C.role(1, i, 'active')
      t.step('check', `Check ${i + 1} looks at the ${CHECKS[i]}.`)
      if (i + 1 === at) {
        C.set(1, i, 'no')
        for (let k = i + 1; k < 3; k++) C.role(1, k, 'dim')
        const left = 2 - i
        t.step('back', `Not good: ${WHY[i]}. Back at once, with this reason. ${left ? `${left === 1 ? 'One check' : 'Two checks'} never had to look.` : 'So close, and still no flight.'}`)
        return
      }
      C.set(1, i, 'ok')
      paint(i + 1)
      t.step('pass', `The ${CHECKS[i]} is good. Go on.`)
    }
    t.step('done', 'All three were good. Whoever stands here has passed every check, so nobody has to ask again.')
  },
})

export const stories: Algorithm[] = [letterbox, checks]
