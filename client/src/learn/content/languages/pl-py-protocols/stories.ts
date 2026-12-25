import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { story } from '../../dsa/story'
import { oneOf, typed } from '../own'

/* ABCs and protocols, before any code: things to write with, a new way to pay, plugs and a socket. */

const WRITES: Record<string, boolean> = { pencil: true, chalk: true, pen: true, spoon: false, shoe: false }
const write = story({
  id: 'pl-py-pro-story-write',
  title: 'Can it write?',
  blurb: 'You need something to write with. You try it, and don’t ask what it is called.',
  legend: { active: 'tried now', done: 'wrote', removed: 'can’t write' },
  inputs: [{ name: 'a', label: 'Things', type: 'string', default: 'pencil chalk spoon', hint: '1 to 4 of pencil, chalk, pen, spoon, shoe' }],
  random: () => ({ a: ['pencil chalk spoon', 'pen shoe', 'chalk pen pencil', 'spoon pen'][rint(0, 3)] }),
  plain: [
    ['start', 'a table with things on it'],
    ['take', 'take the next one, try to write'],
    ['yes', '    it writes: good enough'],
    ['no', '    it doesn’t: stop'],
    ['done', 'nobody asked for a name'],
  ],
  play: (t, v) => {
    const a = typed(v.a, /^(pencil|chalk|pen|spoon|shoe)(\s+(pencil|chalk|pen|spoon|shoe)){0,3}$/, 'Type 1 to 4 of pencil, chalk, pen, spoon and shoe, with spaces.').split(/\s+/)
    const A = t.array('things', a, { label: 'on the table', index: false })
    t.step('start', 'They were never made for each other, and have no common maker.')
    for (const [i, x] of a.entries()) {
      A.role(i, 'active')
      t.step('take', `Take the ${x} and try to write a line.`)
      if (!WRITES[x]) {
        A.role(i, 'removed')
        t.step('no', `A ${x} leaves no line. You notice it the moment you try, not before.`)
        return
      }
      A.role(i, 'done')
      t.step('yes', `The ${x} writes. That is all you wanted from it.`)
    }
    t.step('done', `${a.length === 1 ? 'It' : 'Each one'} did the job. Asking “are you a pencil?” would have turned good things away.`)
  },
})

const pay = story({
  id: 'pl-py-pro-story-pay',
  title: 'Checked before it is let in',
  blurb: 'A new way to pay wants into the shop. There is a list on the door.',
  legend: { compare: 'checked now', done: 'can do it', removed: 'missing' },
  inputs: [{ name: 'c', label: 'It can', type: 'string', default: 'pay', hint: 'pay, refund or both' }],
  random: () => ({ c: ['pay', 'refund', 'both'][rint(0, 2)] }),
  plain: [
    ['list', 'the list: pay, refund'],
    ['ok', 'it can do this one'],
    ['miss', 'it can’t do this one'],
    ['refuse', 'something is missing: not let in'],
    ['open', 'all there: it may start'],
  ],
  play: (t, v) => {
    const c = oneOf(v.c, ['pay', 'refund', 'both'] as const)
    const G = t.grid('list', [['?', '?']], { label: 'the list on the door', colLabels: ['pay', 'refund'] })
    t.step('list', 'Whoever wants to take money here must be able to do both. That is written down before anybody comes.')
    const need = ['pay', 'refund']
    const can = need.map((x) => c === 'both' || c === x)
    need.forEach((x, i) => {
      G.set(0, i, can[i] ? 'yes' : 'no')
      G.role(0, i, can[i] ? 'done' : 'removed')
      t.step(can[i] ? 'ok' : 'miss', can[i] ? `Can it ${x}? Yes.` : `Can it ${x}? No.`)
    })
    const all = can.every(Boolean)
    t.step(all ? 'open' : 'refuse', all ? 'Everything on the list is there. From now on nobody in the shop has to wonder.' : 'So it isn’t let in, and no customer ever meets it. Without the list, an angry one would have found out.')
  },
})

const plugs = story({
  id: 'pl-py-pro-story-plugs',
  title: 'Only the shape counts',
  blurb: 'A socket with two holes. Which devices may be plugged in?',
  legend: { compare: 'held beside the socket', done: 'fits', dim: 'doesn’t fit' },
  inputs: [{ name: 'l', label: 'Pins of the lamp', type: 'string', default: '2', hint: '2 or 3' }],
  random: () => ({ l: ['2', '3'][rint(0, 1)] }),
  plain: [
    ['shape', 'the socket shows its shape: two holes'],
    ['look', 'look at the plug of a device'],
    ['fits', '    the same shape: it may go in'],
    ['not', '    another shape: it stays out'],
    ['done', 'nobody signed a contract'],
  ],
  play: (t, v) => {
    const l = Number(oneOf(v.l, ['2', '3'] as const))
    const dev: [string, number][] = [['phone', 2], ['lamp', l], ['oven', 3]]
    const G = t.grid('devices', [dev.map(([, n]) => n)], { label: 'pins of each device', colLabels: dev.map(([n]) => n) })
    t.step('shape', 'The socket has two holes. That is all a maker has to know.')
    let n = 0
    dev.forEach(([x, k], i) => {
      G.role(0, i, 'compare')
      t.step('look', `The ${x} has ${k} pins. You can see that without any power.`)
      const ok = k === 2
      if (ok) n++
      G.role(0, i, ok ? 'done' : 'dim')
      t.step(ok ? 'fits' : 'not', ok ? `Two pins, two holes: the ${x} fits. Its maker never talked to the power company.` : `Three pins don’t go into two holes. The ${x} stays out.`)
    })
    t.step('done', `${n} of 3 fit. Each one was judged by its shape, not by who made it.`)
  },
})

export const stories: Algorithm[] = [write, pay, plugs]
