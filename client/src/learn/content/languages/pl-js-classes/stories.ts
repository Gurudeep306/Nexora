import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf, typed } from '../own'

/*
 * Classes, before any code: a form and its sheets, a flat on a house, one
 * order for many animals, and a cash box behind the counter.
 */

const PUPILS = ['Ila', 'Om', 'Eva']

/** One form, and a sheet of its own for each pupil. */
const forms = story({
  id: 'pl-js-cls-story-forms',
  title: 'A sheet for each pupil',
  blurb: 'The empty form exists once. What is on a new sheet, and who fills in the rest?',
  legend: { active: 'filled in now', done: 'there already' },
  inputs: [num('who', 'Pupil who gets a mark', 2, 1, 3), num('mark', 'The mark', 9, 1, 10)],
  random: () => ({ who: String(rint(1, 3)), mark: String(rint(5, 10)) }),
  plain: [
    ['form', 'design the form, once'],
    ['sheet', 'a new sheet: write the name on it'],
    ['mark', 'one pupil gets a mark'],
    ['done', 'look at the other sheets'],
  ],
  play: (t, v) => {
    const who = whole(v.who, 1, 3, 'a pupil') - 1
    const mark = whole(v.mark, 1, 10, 'a mark')
    const G = t.grid('g', PUPILS.map(() => ['', '']), { rowLabels: ['sheet 1', 'sheet 2', 'sheet 3'], colLabels: ['name', 'marks'], dense: true })
    t.step('form', 'Two lines: name, and marks. Every sheet will have just these two.')
    PUPILS.forEach((x, i) => {
      G.clear()
      G.set(i, 0, x)
      G.set(i, 1, 'none')
      G.role(i, 0, 'active').role(i, 1, 'done')
      t.step('sheet', `A sheet for ${x}. “None” is printed on it already, only the name is new.`)
    })
    G.clear()
    G.set(who, 1, mark)
    G.role(who, 1, 'active')
    t.step('mark', `${PUPILS[who]} gets ${mark}. It is written on that one sheet.`)
    G.clear()
    PUPILS.forEach((_, i) => i !== who && G.role(i, 1, 'done'))
    t.step('done', 'The other two still say “none”. They share the form, not the paper.')
  },
})

/** What stands below must be there first. */
const house = story({
  id: 'pl-js-cls-story-house',
  title: 'A flat on the roof',
  blurb: 'The flat uses the stairs and the water of the house. In which order do you build?',
  legend: { active: 'built now', compare: 'has nothing to stand on', done: 'there already' },
  inputs: [{ name: 'first', label: 'Begin with', type: 'string', default: 'house', hint: 'house or flat' }],
  random: () => ({ first: ['house', 'flat'][rint(0, 1)] }),
  plain: [
    ['plan', 'the plan: a house, and a flat on top'],
    ['flat', 'build the flat'],
    ['fall', '    nothing below: it can’t be done'],
    ['house', 'build the house, with its stairs'],
    ['done', 'go up to the flat'],
  ],
  play: (t, v) => {
    const wrong = oneOf(v.first, ['house', 'flat']) === 'flat'
    const G = t.grid('g', [['', ''], ['', '']], { rowLabels: ['on top', 'below'], colLabels: ['part', 'gives'], dense: true })
    t.step('plan', 'The plan of the flat is short. It says: as the house, plus a terrace.')
    if (wrong) {
      G.set(0, 0, 'flat?')
      G.role(0, 0, 'compare')
      t.step('fall', 'The flat first? There is no roof to put it on. Stop, and begin below.')
      G.set(0, 0, '')
      G.clear()
    }
    G.set(1, 0, 'house')
    G.set(1, 1, 'stairs')
    G.role(1, 0, 'active').role(1, 1, 'active')
    t.step('house', 'The house stands, with its stairs. It was built by its own plan.')
    G.clear()
    G.role(1, 0, 'done').role(1, 1, 'done')
    G.set(0, 0, 'flat')
    G.set(0, 1, 'terrace')
    G.role(0, 0, 'active').role(0, 1, 'active')
    t.step('flat', 'Now the flat goes on top. Only the terrace had to be built for it.')
    G.clear()
    t.step('done', 'You go up the stairs of the house and stand on the terrace of the flat. Nobody built a second staircase.')
  },
})

const SOUND: Record<string, string> = { dog: 'wuff', cat: 'miau', duck: 'quack', fish: '…' }
/** One order, and each obeys in its own way. */
const hello = story({
  id: 'pl-js-cls-story-hello',
  title: '“Say hello!”',
  blurb: 'You give the same order to each. Do you have to know who it is?',
  legend: { active: 'hears the order', pick: 'its answer' },
  inputs: [{ name: 'row', label: 'In the row', type: 'string', default: 'dog cat duck', hint: '1 to 4 of: dog, cat, duck, fish' }],
  random: () => ({ row: Array.from({ length: rint(2, 4) }, () => Object.keys(SOUND)[rint(0, 3)]).join(' ') }),
  plain: [
    ['start', 'animals in a row'],
    ['own', 'say hello: it has a way of its own'],
    ['usual', 'say hello: nothing special, as usual'],
    ['done', 'the order was the same each time'],
  ],
  play: (t, v) => {
    const row = typed(v.row, /^\S+( \S+){0,3}$/, 'Type 1 to 4 animals: dog cat duck.').split(' ').map((x) => oneOf(x, Object.keys(SOUND)))
    const G = t.grid('g', [row, row.map(() => '')], { rowLabels: ['animal', 'answer'], colLabels: row.map((_, i) => String(i + 1)), dense: true })
    t.step('start', 'You go along the row with your eyes shut. You say the same to each: “Say hello!”')
    row.forEach((x, i) => {
      G.clear()
      G.set(1, i, SOUND[x])
      G.role(0, i, 'active').role(1, i, 'pick')
      t.step(x === 'fish' ? 'usual' : 'own', x === 'fish' ? 'Number ' + (i + 1) + ' has no way of its own. So it does what any animal does: it looks at you.' : `Number ${i + 1} answers: ${SOUND[x]}. That is how a ${x} does it, and you did not ask what it is.`)
    })
    G.clear()
    t.step('done', `${row.length === 1 ? 'One animal' : `${row.length} animals`}, one order. If a cow joins the row tomorrow, you say nothing new.`)
  },
})

/** Every change goes over the counter, or anybody reaches in. */
const cash = story({
  id: 'pl-js-cls-story-cash',
  title: 'The cash box',
  blurb: 'Three people come. One of them wants to take out more than there is.',
  legend: { active: 'just now', compare: 'can’t be right', done: 'refused' },
  inputs: [
    { name: 'box', label: 'The box stands', type: 'string', default: 'open', hint: 'open, or behind (the counter)' },
    num('take', 'The last one takes', 90, 1, 99),
  ],
  random: () => ({ box: ['open', 'behind'][rint(0, 1)], take: String(rint(1, 9) * 10) }),
  plain: [
    ['start', 'the box is empty'],
    ['pay', 'somebody pays'],
    ['reach', '    open: anybody reaches in'],
    ['counter', '    behind: the shopkeeper checks'],
    ['done', 'evening: is the sum possible?'],
  ],
  play: (t, v) => {
    const open = oneOf(v.box, ['open', 'behind']) === 'open'
    const take = whole(v.take, 1, 99, 'a sum')
    const G = t.grid('g', [['', '', ''], [0, '', '']], { rowLabels: ['wish', 'in the box'], colLabels: ['1st', '2nd', '3rd'], dense: true })
    G.set(1, 0, '')
    let sum = 0
    t.step('start', `Nothing is in it. The box stands ${open ? 'open on the table' : 'behind the counter'}.`)
    ;[20, 30].forEach((x, i) => {
      G.clear()
      sum += x
      G.set(0, i, `+${x}`)
      G.set(1, i, sum)
      G.role(1, i, 'active')
      t.step('pay', `Somebody pays ${x}. In the box: ${sum}.`)
    })
    G.clear()
    G.set(0, 2, `-${take}`)
    const bad = take > sum
    if (open) {
      G.set(1, 2, sum - take)
      G.role(1, 2, bad ? 'compare' : 'active')
      t.step('reach', `The third one simply writes: ${take} less. Nobody looks, so the book says ${sum - take}.`)
    } else {
      G.set(1, 2, bad ? sum : sum - take)
      G.role(1, 2, bad ? 'done' : 'active')
      t.step('counter', bad ? `“${take}, please.” The shopkeeper looks: only ${sum} are there. The answer is no.` : `“${take}, please.” The shopkeeper looks: ${sum} are there, so that is fine.`)
    }
    G.clear()
    t.step('done', open && bad ? `${sum - take} in a cash box: that can’t be. And nobody knows who did it.` : open ? `${sum - take} is possible. This time it went well, but nothing made sure of it.` : `${bad ? sum : sum - take}, and it is right. There is only one place where the sum can change.`)
  },
})

export const stories: Algorithm[] = [forms, house, hello, cash]
