import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { words } from '../javaInput'

/* Generics, before any code: a jar with and without a label, and boxes on their way. */

/** The label: the mistake shows at the jar, or in the tea. */
const jars = story({
  id: 'pl-java-ge-story-jars',
  title: 'A label on the jar',
  blurb: 'White powder goes into two jars. Only one of them has a label.',
  legend: { active: 'poured now', new: 'went in', removed: 'the wrong one' },
  inputs: [{ name: 's', label: 'Spoons (1 to 4)', type: 'string', default: 'sugar salt sugar', hint: 'sugar or salt' }],
  random: () => ({ s: Array.from({ length: rint(2, 4) }, () => (rint(0, 2) ? 'sugar' : 'salt')).join(' ') }),
  plain: [
    ['start', 'two empty jars, one with a label'],
    ['sugar', 'sugar: goes into both'],
    ['salt', 'salt: the label stops it, the other jar not'],
    ['tea', 'now make tea from the jar with no label'],
  ],
  snug: true,
  play: (t, v) => {
    const s = words(v.s, 1, 4, 5).map((x) => x.toLowerCase())
    if (s.some((x) => x !== 'sugar' && x !== 'salt')) throw new Error('Type sugar or salt, with spaces between them.')
    const A = t.array('plain', [], { label: 'no label', capacity: s.length, index: false })
    const B = t.array('label', [], { label: 'the label says “sugar”', capacity: s.length, index: false })
    t.step('start', 'Sugar and salt look the same. Who can tell them apart later?')
    for (const x of s) {
      A.clear()
      B.clear()
      A.push(x)
      A.role(A.length - 1, 'new')
      if (x === 'sugar') {
        B.push(x)
        B.role(B.length - 1, 'new')
        t.step('sugar', 'Sugar. Both jars take it.')
      } else t.step('salt', 'Salt. You read the label, and stop. The jar with no label takes it without a word.')
    }
    A.clear()
    B.clear()
    const bad = s.indexOf('salt')
    if (bad >= 0) A.role(bad, 'removed')
    t.step('tea', bad >= 0 ? 'The first jar spoils your tea, days later. The second told you while you were pouring.' : 'This time all went well. But only the label could promise that.')
  },
})

/** Erasure: checked while packing, all alike on the road. */
const truck = story({
  id: 'pl-java-ge-story-truck',
  title: 'The labels come off',
  blurb: 'Each box gets a label and is checked. Then the truck leaves, without the labels.',
  legend: { active: 'you point at this box' },
  inputs: [num('n', 'On the road you point at box', 1, 0, 2)],
  random: () => ({ n: String(rint(0, 2)) }),
  plain: [
    ['start', 'three boxes, each with a label'],
    ['check', 'compare label and content while packing'],
    ['off', 'take the labels off, and drive'],
    ['ask', 'on the road: what kind of box is this?'],
    ['open', 'so open it, and look at a thing'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 0, 2, 'a box')
    const label = ['cups', 'pens', 'caps']
    const G = t.grid('boxes', [[...label], ['box', 'box', 'box']], { label: 'the boxes', rowLabels: ['label', ''], colLabels: ['0', '1', '2'], dense: true })
    t.step('start', 'cups, pens and caps. The boxes themselves are all the same kind.')
    t.step('check', 'Cups in the box for cups, pens in the box for pens. All is right, and it will stay right.')
    label.forEach((_, k) => G.set(0, k, ''))
    t.step('off', 'The labels have done their work. Off they come.')
    G.role(1, n, 'active')
    t.step('ask', `“Is box ${n} a box of ${label[n]}?” Nobody on the truck can say. It is a box, that is all.`)
    t.step('open', `Take one thing out: a ${label[n].slice(0, -1)}. The thing still knows what it is. The box doesn’t.`)
  },
})

export const stories: Algorithm[] = [jars, truck]
