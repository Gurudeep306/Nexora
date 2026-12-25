import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { Sheet, typed } from '../own'

/* Classes, before any code: accounts at a bank, a notice board and small notes, a clock, a lock that counts. */

const bank = story({
  id: 'pl-py-cls-story-bank',
  title: 'One rule, many accounts',
  blurb: 'Paying in works the same for everyone. Whose money changes?',
  legend: { active: 'this account now' },
  inputs: [{ name: 'w', label: 'Who pays in 50', type: 'string', default: 'Asha Om Asha', hint: '1 to 5 times Asha, Om or Ravi' }],
  random: () => ({ w: Array.from({ length: rint(2, 5) }, () => ['Asha', 'Om', 'Ravi'][rint(0, 2)]).join(' ') }),
  plain: [
    ['open', 'three accounts, all begin with 0'],
    ['who', 'somebody comes: which account?'],
    ['add', 'the one rule: add 50 to this account'],
    ['done', 'one rule, three different sums'],
  ],
  play: (t, v) => {
    const who = typed(v.w, /^(Asha|Om|Ravi)(\s+(Asha|Om|Ravi)){0,4}$/, 'Type Asha, Om or Ravi, 1 to 5 times, with spaces.').split(/\s+/)
    const A = new Sheet(t, 'accounts', { label: 'accounts' })
    for (const x of ['Asha', 'Om', 'Ravi']) A.set(x, 0)
    t.step('open', 'Each account has a sum of its own. The rule for paying in is written down only once.')
    for (const x of who) {
      A.clear().mark(x, 'active')
      t.step('who', `${x} comes to pay in. “This account” now means the one of ${x}.`)
      A.add(x, 50).mark(x, 'active')
      t.step('add', `Add 50 to this account: ${A.get(x)}. The others stay as they are.`)
    }
    A.clear()
    t.step('done', `The rule was used ${who.length} time${who.length === 1 ? '' : 's'}. It never says a name, only “this account”.`)
  },
})

const board = story({
  id: 'pl-py-cls-story-board',
  title: 'The board, and a note of your own',
  blurb: 'When does school end today? First look at your own note, then at the board.',
  legend: { active: 'read here', write: 'changed', dim: 'no note' },
  inputs: [num('t', 'New closing time', 3, 1, 6)],
  random: () => ({ t: String(rint(1, 6)) }),
  plain: [
    ['start', 'one board for all, a note for Om only'],
    ['board', 'no note of your own: read the board'],
    ['note', 'a note of your own: that one counts'],
    ['change', 'somebody changes the board'],
    ['done', 'one change, all without a note follow'],
  ],
  play: (t, v) => {
    const n = whole(v.t, 1, 6, 'a time')
    const G = t.grid('school', [[4, '', 2, '']], { label: 'when school ends', colLabels: ['board', 'Asha', 'Om', 'Ravi'] })
    const names = ['', 'Asha', 'Om', 'Ravi']
    t.step('start', 'The board says 4 o’clock. Om has a note from home: today at 2, because of the doctor.')
    const ask = (i: number, now: number) => {
      G.clear()
      G.role(0, i === 2 ? 2 : 0, 'active')
      if (i === 2) t.step('note', 'Om looks at the note first. It says 2, so the board doesn’t matter.')
      else {
        G.role(0, i, 'dim')
        t.step('board', `${names[i]} has no note, so the board counts: ${now}.`)
      }
    }
    ask(1, 4)
    ask(2, 4)
    G.clear()
    G.set(0, 0, n)
    G.role(0, 0, 'write')
    t.step('change', `The board is changed to ${n}. One stroke, in one place.`)
    ask(1, n)
    ask(2, n)
    ask(3, n)
    G.clear()
    t.step('done', 'Asha and Ravi follow the board, and nobody had to tell them. Om still has 2.')
  },
})

const clock = story({
  id: 'pl-py-cls-story-clock',
  title: 'Two ways to set a clock',
  blurb: 'Turn two wheels, or say the time. It ends with the same clock.',
  legend: { write: 'turned now', active: 'heard' },
  inputs: [{ name: 's', label: 'Say a time', type: 'string', default: '9:05', hint: 'hour:minute' }],
  random: () => ({ s: ['9:05', '14:30', '7:45', '23:10'][rint(0, 3)] }),
  plain: [
    ['start', 'the clock has two wheels, nothing else'],
    ['hear', 'someone says the time'],
    ['cut', 'a helper cuts it in two parts'],
    ['turn', 'and turns the wheels, as always'],
    ['done', 'the clock doesn’t know who set it'],
  ],
  play: (t, v) => {
    const s = typed(v.s, /^([01]?\d|2[0-3]):[0-5]\d$/, 'Type a time like 9:05.')
    const [h, m] = s.split(':')
    const P = t.array('said', [''], { label: 'what was said', index: false, capacity: 2 })
    const W = new Sheet(t, 'wheels', { label: 'the wheels of the clock' })
    W.set('hour', 0).set('minute', 0)
    t.step('start', 'You can set it by turning the wheels. That always works, and it needs two numbers.')
    P.set(0, s)
    P.role(0, 'active')
    t.step('hear', `But people say “${s}”. That is one text, not two numbers.`)
    P.clear()
    P.set(0, h)
    P.push(m)
    t.step('cut', `A helper cuts at the colon: “${h}” and “${m}”.`)
    W.set('hour', Number(h)).mark('hour', 'write')
    t.step('turn', `Then the helper turns the first wheel to ${Number(h)}.`)
    W.clear()
    W.set('minute', Number(m)).mark('minute', 'write')
    t.step('turn', `And the second one to ${Number(m)}. The ordinary way, with numbers.`)
    W.clear()
    t.step('done', 'The clock is the same as one set by hand. The helper only added a way to get there.')
  },
})

const lock = story({
  id: 'pl-py-cls-story-lock',
  title: 'The lock that counts wrong tries',
  blurb: 'After 3 wrong tries it blocks. Unless someone turns the counter back.',
  legend: { write: 'changed now', removed: 'touched from outside' },
  inputs: [num('r', 'Someone sets it to 0 after try', 2, 0, 3)],
  random: () => ({ r: String(rint(0, 3)) }),
  plain: [
    ['start', 'the counter stands at 0'],
    ['try', 'a wrong try: the lock counts one more'],
    ['touch', 'someone sets the counter to 0 by hand'],
    ['block', 'three: the lock blocks'],
    ['done', 'the thief may go on trying'],
  ],
  play: (t, v) => {
    const r = whole(v.r, 0, 3, 'a try')
    const M = new Sheet(t, 'lock', { label: 'the lock' })
    M.set('wrong tries', 0).set('blocked', 'no')
    t.step('start', r ? `A thief will try up to 4 times. After try ${r}, someone opens the back and touches the counter.` : 'A thief will try up to 4 times. Nobody touches the counter.')
    for (let i = 1; i <= 4; i++) {
      M.clear()
      M.add('wrong tries', 1).mark('wrong tries', 'write')
      t.step('try', `Try ${i} is wrong. The lock itself counts: ${M.get('wrong tries')}.`)
      if (M.get('wrong tries') === 3 && i !== r) {
        M.clear()
        M.set('blocked', 'yes').mark('blocked', 'write')
        t.step('block', 'Three wrong tries. It blocks, as it should.')
        return
      }
      if (i === r) {
        M.clear()
        M.set('wrong tries', 0).mark('wrong tries', 'removed')
        t.step('touch', 'Someone sets it back to 0 from outside. The lock can’t know that this happened.')
      }
    }
    M.clear()
    t.step('done', 'Four wrong tries, and it never blocked. A sign “do not open” on the back would have warned an honest person.')
  },
})

export const stories: Algorithm[] = [bank, board, clock, lock]
