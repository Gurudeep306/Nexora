import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { story } from '../../dsa/story'
import { oneOf, Sheet } from '../own'

/* Type hints, before any code: labels on two holes, a phone list, a cloakroom. */

const holes = story({
  id: 'pl-py-typ-story-holes',
  title: 'Read the label first',
  blurb: 'A part goes into a machine. Nobody has to switch it on to see that it doesn’t fit.',
  legend: { active: 'the hole you chose', removed: 'doesn’t fit' },
  inputs: [
    { name: 'p', label: 'Your part', type: 'string', default: 'round', hint: 'round or square' },
    { name: 'h', label: 'The hole you choose', type: 'string', default: 'right', hint: 'left or right' },
  ],
  random: () => ({ p: ['round', 'square'][rint(0, 1)], h: ['left', 'right'][rint(0, 1)] }),
  plain: [
    ['start', 'two holes, each with a label'],
    ['choose', 'choose a hole for your part'],
    ['read', 'compare part and label'],
    ['fits', '    the same: put it in, switch on'],
    ['wrong', '    not the same: stop here'],
    ['late', 'without labels: you find out later'],
  ],
  play: (t, v) => {
    const p = oneOf(v.p, ['round', 'square'] as const)
    const h = oneOf(v.h, ['left', 'right'] as const)
    const i = h === 'left' ? 0 : 1
    const G = t.grid('machine', [['round', 'square'], ['', '']], { label: 'the machine is off', rowLabels: ['label', 'part'], colLabels: ['left', 'right'] })
    const ok = (i === 0) === (p === 'round')
    t.step('start', 'The label on the left hole says round, the one on the right says square.')
    G.set(1, i, p)
    G.role(1, i, 'active')
    t.step('choose', `Your part is ${p}, and you hold it to the ${h} hole.`)
    G.clear()
    G.role(0, i, ok ? 'active' : 'removed')
    t.step('read', `The label there says ${i ? 'square' : 'round'}. Your part is ${p}.`)
    G.clear()
    if (ok) {
      t.step('fits', 'They agree. Put it in, and switch the machine on without worry.')
      t.step('late', 'Without labels you would have tried it out, and this time you would have been lucky.')
    } else {
      G.set(1, i, '')
      t.step('wrong', 'They don’t agree. Nothing is broken, because the machine is still off.')
      t.step('late', 'Without labels you would hear it only when the machine runs. Maybe weeks later, and at someone else’s place.')
    }
  },
})

const BOOK: Record<string, string> = { asha: '98…21', om: '', zoya: '77…04' }
const phone = story({
  id: 'pl-py-typ-story-phone',
  title: 'Look, then dial',
  blurb: 'Not everyone in your list has a number. What do you do before you dial?',
  legend: { active: 'looked up', removed: 'nothing there' },
  inputs: [{ name: 'n', label: 'You call', type: 'string', default: 'om', hint: 'asha, om or zoya' }],
  random: () => ({ n: ['asha', 'om', 'zoya'][rint(0, 2)] }),
  plain: [
    ['start', 'you want to call someone'],
    ['find', 'look up the name'],
    ['ask', 'is there a number?'],
    ['dial', '    yes: now you can dial'],
    ['else', '    no: do something else'],
  ],
  play: (t, v) => {
    const n = oneOf(v.n, ['asha', 'om', 'zoya'] as const)
    const M = new Sheet(t, 'list', { label: 'your list' })
    for (const k of Object.keys(BOOK)) M.set(k, BOOK[k] || '—')
    t.step('start', `You want to call ${n}.`)
    const has = !!BOOK[n]
    M.mark(n, 'active')
    t.step('find', `You find the line of ${n}. Don’t dial yet.`)
    if (!has) M.clear().mark(n, 'removed')
    t.step('ask', has ? 'Is there a number? Yes.' : 'Is there a number? No, only a dash.')
    M.clear()
    t.step(has ? 'dial' : 'else', has ? `From here on you know that there is one. Dial ${BOOK[n]}.` : 'Dialling a dash makes no sense. Write a letter instead. You had a plan, because you had asked.')
  },
})

const cloak = story({
  id: 'pl-py-typ-story-cloak',
  title: 'What you give is what you get',
  blurb: 'The cloakroom has one rule for everything. Still you know what will come back.',
  legend: { active: 'yours' },
  inputs: [{ name: 'x', label: 'You hand in', type: 'string', default: 'coat', hint: 'coat, bag or hat' }],
  random: () => ({ x: ['coat', 'bag', 'hat'][rint(0, 2)] }),
  plain: [
    ['rule', 'the rule: something in, the same out'],
    ['give', 'you hand something in'],
    ['fill', 'for you, “something” now has a name'],
    ['back', 'you get it back, and know what it is'],
    ['vague', 'a worse rule: “you get a thing”'],
  ],
  play: (t, v) => {
    const x = oneOf(v.x, ['coat', 'bag', 'hat'] as const)
    const use = { coat: 'put it on', bag: 'open it', hat: 'wear it' }[x]
    const G = t.grid('rule', [['T', 'T']], { label: 'the rule on the wall', colLabels: ['in', 'out'] })
    t.step('rule', 'The rule says T in, T out. T can be anything, but both are the same.')
    G.set(0, 0, x)
    G.role(0, 0, 'active')
    t.step('give', `You hand in a ${x}.`)
    G.clear()
    G.set(0, 1, x)
    G.role(0, 1, 'active')
    t.step('fill', `So for you, T is ${x}, on both sides.`)
    G.clear()
    t.step('back', `You know beforehand what comes back: a ${x}. So you can plan to ${use}.`)
    G.set(0, 0, 'thing')
    G.set(0, 1, 'thing')
    t.step('vague', `If the rule only said “a thing in, a thing out”, it would be true as well. But nobody could promise that you can ${use}.`)
  },
})

export const stories: Algorithm[] = [holes, phone, cloak]
