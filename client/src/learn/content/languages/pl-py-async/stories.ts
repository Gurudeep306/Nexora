import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'
import { oneOf } from '../own'

/* asyncio, threads and the GIL, before any code: tea and toast, three loads of washing, two sellers, a workshop with one machine. */

const kitchen = story({
  id: 'pl-py-asy-story-kitchen',
  title: 'Tea and toast',
  blurb: 'One cook, two things that take time. What does the cook do while the kettle is on?',
  legend: { active: 'the cook is here', window: 'works by itself', done: 'ready' },
  inputs: [num('a', 'Minutes for tea', 3, 1, 4), num('b', 'Minutes for toast', 1, 1, 4)],
  random: () => ({ a: String(rint(1, 4)), b: String(rint(1, 4)) }),
  plain: [
    ['tea', 'switch the kettle on, don’t wait'],
    ['toast', 'put the bread in, don’t wait'],
    ['wait', 'nothing to do: a minute goes by'],
    ['ring', 'something is ready: go there'],
    ['done', 'both are ready'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 1, 4, 'a number of minutes')
    const b = whole(v.b, 1, 4, 'a number of minutes')
    const M = t.map('kitchen', { label: 'minutes left' })
    M.set('tea', a).mark('tea', 'active')
    t.step('tea', `The cook switches the kettle on. It needs ${a} minute${a === 1 ? '' : 's'}, but no cook.`, { minute: 0 })
    M.clear().mark('tea', 'window')
    M.set('toast', b).mark('toast', 'active')
    t.step('toast', `So the cook has time, and puts the bread in: ${b} minute${b === 1 ? '' : 's'}.`, { minute: 0 })
    const end = Math.max(a, b)
    for (let m = 1; m <= end; m++) {
      M.clear()
      const ready: string[] = []
      for (const [k, x] of [['tea', a], ['toast', b]] as const) {
        M.set(k, m >= x ? 'ready' : x - m)
        M.mark(k, m >= x ? 'done' : 'window')
        if (m === x) ready.push(k)
      }
      if (ready.length) t.step('ring', `Minute ${m}: ${ready.join(' and ')} ${ready.length > 1 ? 'are' : 'is'} ready. The cook goes there.`, { minute: m })
      else t.step('wait', `Minute ${m}: nothing is ready. The cook may sit down.`, { minute: m })
    }
    t.step('done', `${end} minute${end === 1 ? '' : 's'}, not ${a + b}. There was only one cook, and nobody worked faster. The waiting happened side by side.`, { minute: end })
  },
})

const laundry = story({
  id: 'pl-py-asy-story-laundry',
  title: 'Three loads of washing',
  blurb: 'One machine, or three side by side. The washing takes as long as it takes.',
  legend: { active: 'the longest load' },
  inputs: [{ name: 'd', label: 'Hours for loads A, B, C (1 to 3 each)', type: 'array', default: '1 2 1', maxLen: 3 }],
  random: () => ({ d: Array.from({ length: 3 }, () => rint(1, 3)).join(' ') }),
  plain: [
    ['row', 'one machine: the next load waits'],
    ['sum', 'the hours add up'],
    ['side', 'three machines: all start at once'],
    ['max', 'the longest load decides'],
  ],
  play: (t, v) => {
    const d = wholes(v.d, 1, 3, 3, 3)
    const sum = d[0] + d[1] + d[2]
    const top = Math.max(...d)
    const G = t.grid('hours', d.map(() => Array.from({ length: sum }, () => '')), { label: 'one column is one hour', rowLabels: ['A', 'B', 'C'], dense: true })
    let at = 0
    d.forEach((x, r) => {
      for (let k = 0; k < x; k++) G.set(r, at + k, '■')
      t.step('row', r ? `${'ABC'[r]} can begin only when ${'ABC'[r - 1]} is out: after ${at} hour${at === 1 ? '' : 's'}.` : `A goes in first, and takes ${x} hour${x === 1 ? '' : 's'}.`, { hours: at + x })
      at += x
    })
    t.step('sum', `One machine: ${d.join(' + ')} = ${sum} hours. Most of the time the washing only waited for its turn.`, { hours: sum })
    d.forEach((x, r) => {
      for (let k = 0; k < sum; k++) G.set(r, k, k < x ? '■' : '')
    })
    t.step('side', 'Three machines: A, B and C all begin in the first hour.', { hours: 0 })
    const r = d.indexOf(top)
    G.role(r, top - 1, 'active')
    t.step('max', `Ready after ${top} hour${top === 1 ? '' : 's'}, when the longest load is done. The others were ready before or at the same time.`, { hours: top })
  },
})

const sellers = story({
  id: 'pl-py-asy-story-sellers',
  title: 'Two sellers, one notebook',
  blurb: 'Both look, both sell, both write. How many seats are left?',
  legend: { active: 'does something now', removed: 'wrong', found: 'right' },
  inputs: [num('n', 'Seats left', 5, 2, 50), { name: 'k', label: 'Is there a key?', type: 'string', default: 'no', hint: 'yes or no' }],
  random: () => ({ n: String(rint(3, 40)), k: ['yes', 'no'][rint(0, 1)] }),
  plain: [
    ['start', 'the number of seats is in the notebook'],
    ['key', 'take the key: the other one has to wait'],
    ['look', 'look into the notebook, remember the number'],
    ['write', 'sell one, write down one less'],
    ['done', 'compare with the seats that were sold'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 2, 50, 'a number of seats')
    const key = oneOf(v.k, ['yes', 'no'] as const) === 'yes'
    const M = t.map('desk', { label: 'on the desk, and in their heads' })
    M.set('notebook', n).set('Asha', '–').set('Om', '–')
    t.step('start', `The notebook says ${n}. Asha and Om each sell one seat, so ${n - 2} should be left.`)
    const look = (x: string) => {
      M.clear()
      M.set(x, M.get('notebook') ?? 0).mark(x, 'active')
      t.step('look', `${x} looks: ${M.get(x)}, and keeps that in mind.`)
    }
    const write = (x: string) => {
      M.clear()
      const y = Number(M.get(x)) - 1
      M.set('notebook', y).mark('notebook', 'active')
      t.step('write', `${x} sells one, and writes ${y}.`)
    }
    if (key) {
      for (const x of ['Asha', 'Om']) {
        M.clear().mark(x, 'active')
        t.step('key', x === 'Asha' ? 'Asha takes the key of the desk. Om wants to look too, and has to wait.' : 'Asha gives the key back. Now Om takes it.')
        look(x)
        write(x)
      }
    } else {
      look('Asha')
      look('Om')
      write('Asha')
      write('Om')
    }
    M.clear().mark('notebook', key ? 'found' : 'removed')
    t.step('done', key ? `${n - 2} are left, as it should be. Looking and writing were never torn apart.` : `The notebook says ${n - 1}, but two seats are sold. Om wrote down what was true before Asha’s sale.`)
  },
})

const workshop = story({
  id: 'pl-py-asy-story-workshop',
  title: 'Two workers, one machine',
  blurb: 'Each has two hours of work. Does a second worker help?',
  legend: { active: 'at the machine', dim: 'has to wait' },
  inputs: [{ name: 'w', label: 'The work', type: 'string', default: 'sawing', hint: 'sawing, or drying (glue)' }],
  random: () => ({ w: ['sawing', 'drying'][rint(0, 1)] }),
  plain: [
    ['start', 'two workers, one saw'],
    ['saw', 'one saws, the other has to wait'],
    ['dry', 'the glue dries, for both at once'],
    ['done', 'did the second worker help?'],
    ['two', 'what would help: a second workshop'],
  ],
  play: (t, v) => {
    const w = oneOf(v.w, ['sawing', 'drying'] as const)
    const cols = w === 'sawing' ? 4 : 2
    const G = t.grid('day', [0, 1].map(() => Array.from({ length: cols }, () => '')), { label: 'hour by hour', rowLabels: ['Asha', 'Om'], colLabels: Array.from({ length: cols }, (_, i) => String(i + 1)) })
    t.step('start', w === 'sawing' ? 'Each has two hours of sawing to do. There is one saw in the workshop.' : 'Each has glued a chair. The glue needs two hours, and no worker and no saw.')
    if (w === 'sawing') {
      for (let h = 0; h < 4; h++) {
        const a = h % 2
        G.clear()
        G.set(a, h, 'saws')
        G.set(1 - a, h, 'waits')
        G.role(a, h, 'active').role(1 - a, h, 'dim')
        t.step('saw', `Hour ${h + 1}: ${a ? 'Om' : 'Asha'} has the saw. ${a ? 'Asha' : 'Om'} stands beside it.`)
      }
      G.clear()
      t.step('done', 'Four hours, the same as for one worker alone. The saw was busy all the time, so a second pair of hands had nothing to do.')
      t.step('two', 'A second workshop with a saw of its own would have done it in two hours.')
    } else {
      for (let h = 0; h < 2; h++) {
        G.set(0, h, 'dries')
        G.set(1, h, 'dries')
        t.step('dry', `Hour ${h + 1}: both chairs dry, side by side. The saw is free.`)
      }
      t.step('done', 'Two hours for both, not four. Where people only wait, one saw is no problem at all.')
    }
  },
})

export const stories: Algorithm[] = [kitchen, laundry, sellers, workshop]
