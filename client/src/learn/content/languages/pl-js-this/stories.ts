import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { story } from '../../dsa/story'
import { oneOf, typed } from '../own'

/*
 * this, before any code: a card that everybody can read, a number without a
 * name, the address of a child, and letters with a gap for the name.
 */

const NAMES = ['Ila', 'Om', 'Eva']

/** “My” means whoever is reading. */
const card = story({
  id: 'pl-js-this-story-card',
  title: '“My name is …”',
  blurb: 'One card goes from hand to hand. Whose name is it?',
  legend: { active: 'has the card', pick: '“my”' },
  inputs: [{ name: 'who', label: 'They read', type: 'string', default: 'Ila Om', hint: '1 to 3 of: Ila, Om, Eva' }],
  random: () => ({ who: Array.from({ length: rint(1, 3) }, () => NAMES[rint(0, 2)]).join(' ') }),
  plain: [
    ['write', 'the card is written once'],
    ['take', 'somebody takes the card'],
    ['say', '“my” is the one who has it now'],
    ['done', 'the card is the same as before'],
  ],
  play: (t, v) => {
    const who = typed(v.who, /^\S+( \S+){0,2}$/, 'Type 1 to 3 names: Ila Om.').split(' ').map((x) => oneOf(x, NAMES))
    const P = t.array('p', NAMES, { label: 'three people', index: false })
    const C = t.array('c', ['my', 'name', 'is', '…'], { label: 'the card', index: false, dense: true })
    t.step('write', 'Whoever wrote the card did not know who would read it.')
    for (const x of who) {
      P.clear()
      C.clear()
      P.role(NAMES.indexOf(x), 'active')
      t.step('take', `${x} takes the card.`)
      C.role(0, 'pick')
      t.step('say', `${x} reads. “My” means ${x} now, so everybody hears: my name is ${x}.`)
    }
    P.clear()
    C.clear()
    t.step('done', `One card, read ${who.length === 1 ? 'once' : who.length === 2 ? 'twice' : 'three times'}. Not a letter on it has changed.`)
  },
})

/** A number on a slip, and the name that stayed behind. */
const slip = story({
  id: 'pl-js-this-story-slip',
  title: 'A number on a slip of paper',
  blurb: 'You know whom it belongs to. Does the one who calls know it as well?',
  legend: { active: 'now', compare: 'not known', pick: 'known' },
  inputs: [{ name: 'slip', label: 'On the slip', type: 'string', default: 'number', hint: 'number, or both (name and number)' }],
  random: () => ({ slip: ['number', 'both'][rint(0, 1)] }),
  plain: [
    ['know', 'you know the name and the number'],
    ['write', 'write the slip and give it away'],
    ['call', 'later, your friend calls'],
    ['ask', '“Whom do you want to speak to?”'],
  ],
  play: (t, v) => {
    const both = oneOf(v.slip, ['number', 'both']) === 'both'
    const G = t.grid('g', [['Asha', '4711'], ['', '']], { rowLabels: ['your head', 'the slip'], colLabels: ['name', 'number'], dense: true })
    t.step('know', 'Asha’s number is 4711. For you, the two belong together.')
    G.set(1, 1, '4711')
    if (both) G.set(1, 0, 'Asha')
    G.role(1, 1, 'active')
    if (both) G.role(1, 0, 'active')
    t.step('write', both ? 'You write down both, and give the slip to your friend.' : 'You write down the number, and give the slip to your friend.')
    G.clear()
    G.role(1, 1, 'active')
    t.step('call', 'The next day. You are not there. Your friend has only the slip, and calls 4711.')
    G.clear()
    G.role(1, 0, both ? 'pick' : 'compare')
    t.step('ask', both ? '“Asha, please.” What was needed later was on the slip.' : '“I don’t know.” The number is right. The name was never on the slip.')
  },
})

const TOWNS = ['Goa', 'Pune', 'Agra']
/** The guest answers from where they are, the child from where it belongs. */
const address = story({
  id: 'pl-js-this-story-address',
  title: 'Where do you live?',
  blurb: 'The same question in three towns. Who gives the same answer each time?',
  legend: { active: 'asked here', pick: 'the answer' },
  inputs: [{ name: 'who', label: 'Ask', type: 'string', default: 'guest', hint: 'guest, or child (its parents live in Delhi)' }],
  random: () => ({ who: ['guest', 'child'][rint(0, 1)] }),
  plain: [
    ['start', 'one of them travels on, day by day'],
    ['guest', '    a guest: “here, in this hotel”'],
    ['child', '    a child: “with my parents”'],
    ['done', 'compare the three answers'],
  ],
  play: (t, v) => {
    const guest = oneOf(v.who, ['guest', 'child']) === 'guest'
    const G = t.grid('g', [TOWNS, ['', '', '']], { rowLabels: ['asked in', 'answer'], colLabels: ['Mon', 'Tue', 'Wed'], dense: true })
    t.step('start', guest ? 'A guest sleeps in another hotel each night.' : 'A child travels with its aunt. Its parents live in Delhi.')
    TOWNS.forEach((x, i) => {
      G.clear()
      G.role(0, i, 'active')
      G.set(1, i, guest ? x : 'Delhi')
      G.role(1, i, 'pick')
      t.step(guest ? 'guest' : 'child', guest ? `Asked in ${x}: “In ${x}.” The place where the question is asked decides.` : `Asked in ${x}: “In Delhi.” It has no address of its own, so it gives the one of its parents.`)
    })
    G.clear()
    t.step('done', guest ? 'Three places, three answers. To know the answer, you must know where the question is asked.' : 'Three places, one answer. To know the answer, you must know where the child belongs.')
  },
})

/** Say the name while reading, or print it on the sheet. */
const letters = story({
  id: 'pl-js-this-story-letters',
  title: 'Dear …, your order is ready',
  blurb: 'A name is called out for each letter. Does the letter listen?',
  legend: { active: 'called out', pick: 'in the letter' },
  inputs: [{ name: 'way', label: 'Way', type: 'string', default: 'say', hint: 'say, or print (Ila is on every sheet)' }],
  random: () => ({ way: ['say', 'print'][rint(0, 1)] }),
  plain: [
    ['gap', 'a letter with a gap for the name'],
    ['print', '    print sheets with a name on them'],
    ['say', 'a name is called out, and it is read'],
    ['done', 'the letter with the gap is still there'],
  ],
  play: (t, v) => {
    const print = oneOf(v.way, ['say', 'print']) === 'print'
    const G = t.grid('g', [['', '', ''], ['', '', '']], { rowLabels: ['called', 'Dear'], colLabels: ['1st', '2nd', '3rd'], dense: true })
    t.step('gap', '“Dear …, your order is ready.” Without a name, nobody can use it.')
    if (print) {
      NAMES.forEach((_, i) => G.set(1, i, 'Ila'))
      t.step('print', 'Three new sheets, and Ila stands on all of them.')
    }
    NAMES.forEach((x, i) => {
      G.clear()
      G.set(0, i, x)
      G.role(0, i, 'active')
      if (!print) G.set(1, i, x)
      G.role(1, i, 'pick')
      t.step('say', print ? (x === 'Ila' ? 'Ila is called out, and Ila stands there. Nobody notices a difference.' : `${x} is called out, but Ila stands on the sheet. It is read: dear Ila.`) : `${x} is called out, so it is read: dear ${x}. That holds for this one time.`)
    })
    G.clear()
    t.step('done', print ? 'What is printed stays. You can give such a sheet to anybody, and the name can’t get lost.' : 'Each time another name. Whoever reads must know one.')
  },
})

export const stories: Algorithm[] = [card, slip, address, letters]
