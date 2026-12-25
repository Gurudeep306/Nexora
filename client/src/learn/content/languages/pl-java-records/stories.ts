import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { story, wholes } from '../../dsa/story'
import { words } from '../javaInput'

/* Records, before any code: a guard at the door of a concert, and a till that knows its ways to pay. */

/** Compact constructor: checked once, trusted everywhere. */
const guard = story({
  id: 'pl-java-re-story-guard',
  title: 'The guard at the door',
  blurb: 'Good tickets have a number from 1 to 50. The guard looks once, at the door.',
  legend: { active: 'at the door', new: 'let in', removed: 'sent away' },
  inputs: [{ name: 'a', label: 'Ticket numbers (2 to 5)', type: 'array', default: '12 70 3 0', maxLen: 5 }],
  random: () => ({ a: Array.from({ length: rint(3, 5) }, () => rint(-5, 70)).join(' ') }),
  plain: [
    ['start', 'the hall is empty'],
    ['in', 'a good number: come in'],
    ['out', 'an impossible number: stay outside'],
    ['done', 'inside, nobody asks again'],
  ],
  snug: true,
  play: (t, v) => {
    const a = wholes(v.a, -99, 99, 2, 5)
    const D = t.array('door', a, { label: 'waiting at the door', index: false })
    const H = t.array('hall', [], { label: 'in the hall', capacity: a.length, index: false })
    const was: ('done' | 'removed')[] = []
    t.step('start', `${a.length} people wait. The rule: 1 to 50.`)
    a.forEach((x, i) => {
      const ok = x >= 1 && x <= 50
      D.clear()
      H.clear()
      was.forEach((r, k) => D.role(k, r))
      was.push(ok ? 'done' : 'removed')
      if (ok) {
        D.role(i, 'active')
        H.push(x)
        H.role(H.length - 1, 'new')
        t.step('in', `Ticket ${x} is fine. Come in.`)
      } else {
        D.role(i, 'removed')
        t.step('out', `Ticket ${x}? There is no such seat. You hear it here, not in the middle of the show.`)
      }
    })
    D.clear()
    H.clear()
    t.step('done', `${H.length} inside, and every ticket in there is good. No waiter has to check it again.`)
  },
})

const KNOWN = ['card', 'cash']
/** Sealed: a new way to pay, and a till that has not learned it. */
const till = story({
  id: 'pl-java-re-story-till',
  title: 'Has the till learned them all?',
  blurb: 'The till knows card and cash. The shop writes a list of all ways to pay.',
  legend: { active: 'checked now', done: 'the till knows it', removed: 'forgotten' },
  inputs: [{ name: 's', label: 'The shop’s list (1 to 4 ways)', type: 'string', default: 'card cash gift', hint: 'the till knows card and cash' }],
  random: () => ({ s: ['card cash gift', 'card cash', 'cash upi card'][rint(0, 2)] }),
  plain: [
    ['start', 'the list is complete: these, and no others'],
    ['ok', 'the till knows this one'],
    ['miss', 'the till does not know this one'],
    ['done', 'open the shop only if all are known'],
  ],
  play: (t, v) => {
    const all = words(v.s, 1, 4, 4).map((x) => x.toLowerCase())
    if (new Set(all).size < all.length) throw new Error('Type each way to pay only once.')
    const L = t.array('list', all, { label: 'the shop’s list', index: false })
    t.array('till', KNOWN, { label: 'what the till knows', index: false })
    t.step('start', 'Before the shop opens, someone goes through the list with the till.')
    const missing: string[] = []
    all.forEach((x, i) => {
      const ok = KNOWN.includes(x)
      if (!ok) missing.push(x)
      L.clear()
      for (let k = 0; k < i; k++) L.role(k, KNOWN.includes(all[k]) ? 'done' : 'removed')
      L.role(i, ok ? 'active' : 'removed')
      t.step(ok ? 'ok' : 'miss', ok ? `${x}: the till knows that.` : `${x}: the till has never heard of it.`)
    })
    t.step('done', missing.length ? `Don’t open yet: ${missing.join(' and ')} ${missing.length === 1 ? 'is' : 'are'} missing. Found before the first customer, and not by a customer.` : 'Every way on the list is known. The shop can open.')
  },
})

export const stories: Algorithm[] = [guard, till]
