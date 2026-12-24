import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/*
 * Testing, before any code: the everyday problem of each page, played out. One
 * picture for every language, with the method in plain words beside it.
 */

/** Tests as a guard: check everything after every repair. */
const bicycle = story({
  id: 'pl-test-story-bicycle',
  title: 'A repair on the bicycle',
  blurb: 'You mend one part, and another one stops working. Who notices, and when?',
  legend: { write: 'just repaired', removed: 'does not work', done: 'checked, works', dim: 'not checked' },
  inputs: [num('part', 'The part you repair (1 to 4)', 2, 1, 4)],
  random: () => ({ part: String(rint(1, 4)) }),
  plain: [
    ['repair', 'mend the part that is broken'],
    ['only', 'first try: check only that part'],
    ['road', 'ride off'],
    ['all', 'second try: check every part on the list'],
    ['mend', 'something else is broken: mend it'],
    ['done', 'check the whole list again'],
  ],
  play: (t, v) => {
    const parts = ['front light', 'back light', 'brakes', 'bell']
    const p = whole(v.part, 1, 4, 'a part') - 1
    const q = [1, 0, 3, 2][p]
    const G = t.grid('bicycle', parts.map((x) => [x, '']), { label: 'the bicycle', rowLabels: parts.map(() => ''), colLabels: ['part', 'checked'] })
    G.role(p, 0, 'write')
    t.step('repair', `You mend the ${parts[p]}. While you do it, a cable comes loose. You don’t see that.`)
    G.clear()
    G.set(p, 1, 'works')
    G.role(p, 1, 'done')
    t.step('only', `Check it: the ${parts[p]} work${p === 2 ? '' : 's'}. Three other parts are not looked at, because you didn’t touch them.`)
    G.clear()
    G.role(q, 0, 'removed')
    t.step('road', `On the road, in the dark: the ${parts[q]} do${q === 2 ? '' : 'es'} not work. That is the worst place to find out.`)
    G.clear()
    parts.forEach((_, i) => {
      G.set(i, 1, i === q ? 'broken' : 'works')
      G.role(i, 1, i === q ? 'removed' : 'done')
    })
    t.step('all', `Back in the garage, with a list of four checks. It takes a minute, and there it is: the ${parts[q]}.`)
    G.clear()
    parts.forEach((_, i) => G.set(i, 1, ''))
    G.role(q, 0, 'write')
    t.step('mend', 'Mend that too. This was a repair as well, so the old checks say nothing any more.')
    G.clear()
    parts.forEach((_, i) => {
      G.set(i, 1, 'works')
      G.role(i, 1, 'done')
    })
    t.step('done', 'The whole list once more: all four work. Now ride off.')
  },
})

/** Edges: the one age where the machine is wrong. */
const entry = story({
  id: 'pl-test-story-entry',
  title: 'Free up to 12, says the sign',
  blurb: 'The machine at the door is wrong for a single age. Which ages would you try?',
  legend: { done: 'machine and sign agree', removed: 'they disagree', active: 'being asked' },
  inputs: [num('limit', 'Free up to this age', 12, 4, 17)],
  random: () => ({ limit: String(rint(5, 17)) }),
  plain: [
    ['start', 'the sign says who gets in free'],
    ['any', 'first try: ages that come to mind'],
    ['near', 'second try: the limit, and one on each side'],
    ['done', 'say what the machine does wrong'],
  ],
  play: (t, v) => {
    const limit = whole(v.limit, 4, 17, 'an age')
    const sign = (a: number) => (a <= limit ? 'free' : 'pays')
    const machine = (a: number) => (a < limit ? 'free' : 'pays')
    const G = t.grid('ages', [['', '', ''], ['', '', ''], ['', '', '']], { label: 'who gets in free?', rowLabels: ['age', 'sign', 'machine'], colLabels: ['', '', ''] })
    t.step('start', `Free up to ${limit}, says the sign. Someone of ${limit} gets in free too. Does the machine know that?`)
    const run = (step: string, ages: number[], say: (a: number, ok: boolean) => string) =>
      ages.forEach((a, i) => {
        if (i === 0) for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) G.set(r, k, '')
        G.clear()
        for (let k = 0; k < i; k++) G.role(2, k, sign(ages[k]) === machine(ages[k]) ? 'done' : 'removed')
        G.set(0, i, a)
        G.set(1, i, sign(a))
        G.set(2, i, machine(a))
        const ok = sign(a) === machine(a)
        G.role(2, i, ok ? 'done' : 'removed')
        t.step(step, say(a, ok), { tried: i + 1 })
      })
    run('any', [2, 30, 60], (a) => `${a}: the machine says “${machine(a)}”. Right.`)
    t.ask({ q: 'Three ages, three right answers. Is the machine right?', answer: 'Nobody knows yet', wrong: ['Yes', 'No, it never works'], why: `All three are far from ${limit}. Far away, a slightly wrong rule gives the same answers.` })
    run('near', [limit - 1, limit, limit + 1], (a, ok) => (ok ? `${a}: “${machine(a)}”. Right.` : `${a}: “${machine(a)}”. But the sign says free! The girl at the counter is right.`))
    G.clear()
    G.role(2, 1, 'removed')
    t.step('done', `The machine lets in everyone below ${limit}, and forgets ${limit} itself. Of a hundred ages, only this one shows it.`, { tried: 3 })
  },
})

/** Test first: write down what the page should say. */
const pens = story({
  id: 'pl-test-story-pens',
  title: 'What should the shop page say?',
  blurb: 'The right sentences are written down first. Then the page is built until it says them.',
  legend: { write: 'what you want', removed: 'not what you want', done: 'as you want it' },
  inputs: [num('many', 'Pens in stock', 3, 2, 9)],
  random: () => ({ many: String(rint(2, 9)) }),
  plain: [
    ['want', 'write down what you want to read'],
    ['red', 'ask the page: it can’t say it yet'],
    ['rule', 'add the smallest rule that helps'],
    ['ask', 'ask for every line again'],
    ['done', 'every line is as you want it: stop'],
  ],
  play: (t, v) => {
    const n = whole(v.many, 2, 9, 'a number of pens')
    const stock = [n, 1, 0]
    const want = stock.map((x) => `${x} ${x === 1 ? 'pen' : 'pens'}`)
    const G = t.grid('page', stock.map((_, i) => [want[i], '']), { label: 'what the page should say', rowLabels: stock.map(String), colLabels: ['wanted', 'page'] })
    stock.forEach((_, i) => G.role(i, 0, 'write'))
    t.step('want', `Before there is any page: say it aloud for ${n}, for 1 and for 0. “1 pens” sounds wrong, and you hear it now.`)
    G.clear()
    stock.forEach((_, i) => {
      G.set(i, 1, '–')
      G.role(i, 1, 'removed')
    })
    t.step('red', 'Ask the page. It says nothing yet, so all three are wrong. That is how it should be: the questions work.')
    const show = (f: (x: number) => string, note: string) => {
      G.clear()
      stock.forEach((x, i) => {
        G.set(i, 1, f(x))
        G.role(i, 1, f(x) === want[i] ? 'done' : 'removed')
      })
      t.step('ask', note)
    }
    const rule = (note: string) => {
      G.clear()
      stock.forEach((_, i) => G.set(i, 1, ''))
      t.step('rule', note)
    }
    rule('The smallest rule: the number, then “pens”.')
    show((x) => `${x} pens`, `${n} and 0 are fine. 1 is not, and you know it before any customer does.`)
    rule('One more rule, only for 1: “pen”.')
    show((x) => `${x} ${x === 1 ? 'pen' : 'pens'}`, 'Ask for all three again. All as you wrote them down.')
    G.clear()
    t.step('done', 'Finished, and you know that you are finished. 0 needed no rule, so there is none.')
  },
})

/** Fresh: a bowl that nobody used before you. */
const bowl = story({
  id: 'pl-test-story-bowl',
  title: 'There was sugar in the bowl',
  blurb: 'Two cooks weigh their flour, one after the other. First in one bowl, then in a clean one each.',
  legend: { removed: 'wrong, though the scale is right', done: 'right', dim: 'left over' },
  inputs: [num('a', 'Flour of the first cook, in grams', 200, 50, 400), num('b', 'Flour of the second cook, in grams', 300, 50, 400)],
  random: () => ({ a: String(rint(1, 8) * 50), b: String(rint(1, 8) * 50) }),
  plain: [
    ['start', 'first try: one bowl for both'],
    ['weigh', 'put the flour in and read the scale'],
    ['blame', 'the second number is wrong: whose mistake is it?'],
    ['clean', 'second try: take a clean bowl each time'],
    ['fresh', 'put the flour in and read the scale'],
    ['done', 'in any order, both are right'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 50, 400, 'a weight')
    const b = whole(v.b, 50, 400, 'a weight')
    const G = t.grid('cooks', [[a, b], ['', '']], { label: 'grams', rowLabels: ['put in', 'scale'], colLabels: ['cook 1', 'cook 2'] })
    const B = t.array('bowl', [0], { label: 'in the bowl before', index: false })
    t.step('start', 'The bowl stands on the scale, and it is empty.')
    G.set(1, 0, a)
    G.role(1, 0, 'done')
    t.step('weigh', `Cook 1 puts in ${a}. The scale says ${a}. Right. The flour stays in the bowl.`)
    G.clear()
    B.set(0, a)
    B.role(0, 'dim')
    t.ask({ q: `Cook 2 puts ${b} into the same bowl. What does the scale say?`, answer: String(a + b), wrong: [String(b), String(a)], why: `${a} are still in there.` })
    G.set(1, 1, a + b)
    G.role(1, 1, 'removed')
    t.step('weigh', `Cook 2 puts in ${b}, and the scale says ${a + b}.`)
    t.step('blame', 'Cook 2 did nothing wrong, and the scale is right. Had cook 2 come first, cook 1 would have the wrong number.')
    G.clear()
    B.clear()
    B.set(0, 0)
    G.set(1, 0, '')
    G.set(1, 1, '')
    t.step('clean', 'Again, with a new rule: whoever weighs takes a clean bowl first.')
    ;[b, a].forEach((x, i) => {
      G.clear()
      G.set(1, 1 - i, x)
      G.role(1, 1 - i, 'done')
      t.step('fresh', `Cook ${2 - i} comes ${i ? 'second' : 'first'} this time, with a clean bowl: ${x}. Right.`)
    })
    G.clear()
    G.role(1, 0, 'done')
    G.role(1, 1, 'done')
    t.step('done', 'Both are right, in any order. Nobody has to know who was there before.')
  },
})

/** Tools: walk along the corridor, don’t work from memory. */
const doors = story({
  id: 'pl-test-story-doors',
  title: 'Are all the doors locked?',
  blurb: 'A list in the pocket forgets the new room. Walking along the corridor does not.',
  legend: { done: 'locked', removed: 'open', active: 'being tried', dim: 'not on the list' },
  inputs: [num('open', 'The door that is open, 0 for none', 5, 0, 5)],
  random: () => ({ open: String(rint(0, 5)) }),
  plain: [
    ['list', 'first try: a list of doors, written last year'],
    ['tick', 'try the doors on the list'],
    ['home', 'the list is finished: go home'],
    ['walk', 'second try: walk along, try every door you see'],
    ['report', 'say how many, and which one is open'],
  ],
  play: (t, v) => {
    const open = whole(v.open, 0, 5, 'a door')
    const D = t.array('doors', [1, 2, 3, 4, 5], { label: 'doors in the corridor', index: false })
    t.step('list', 'The list in your pocket has doors 1 to 4. Room 5 was built in spring, and nobody added it.', { tried: 0, open: 0 })
    for (let i = 0; i < 4; i++) D.role(i, i + 1 === open ? 'removed' : 'done')
    D.role(4, 'dim')
    const seen = open >= 1 && open <= 4 ? 1 : 0
    t.step('tick', `Doors 1 to 4 are tried. ${seen ? `Door ${open} is open, so you lock it.` : 'All locked.'}`, { tried: 4, open: seen })
    t.step('home', open === 5 ? 'The list says all is well, and door 5 stands open all night. Nothing on the list told you that it was missing.' : 'You go home. Nobody tried door 5, and the list doesn’t say so.', { tried: 4, open: seen })
    let found = 0
    for (let i = 0; i < 5; i++) {
      D.clear()
      for (let k = 0; k < i; k++) D.role(k, k + 1 === open ? 'removed' : 'done')
      D.role(i, 'active')
      if (i + 1 === open) found = 1
      t.step('walk', `Door ${i + 1}: ${i + 1 === open ? 'open! Note it, and go on to the next.' : 'locked.'}`, { tried: i + 1, open: found })
    }
    D.clear()
    for (let k = 0; k < 5; k++) D.role(k, k + 1 === open ? 'removed' : 'done')
    t.step('report', open ? `“5 doors tried, 1 open: door ${open}.” A new room is tried from the first night on.` : '“5 doors tried, none open.” A new room is tried from the first night on.', { tried: 5, open: found })
  },
})

export const stories: Algorithm[] = [bicycle, entry, pens, bowl, doors]
