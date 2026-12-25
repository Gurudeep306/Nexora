import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf, typed } from '../own'

/*
 * Files that share things, before any code: a score board behind a window, a
 * pot looked for floor by floor, old and new plugs, and a house from below.
 */

/** The window shows what is there now, the slip what was there then. */
const board = story({
  id: 'pl-js-mod-story-board',
  title: 'The score next door',
  blurb: 'Om notes the score on a slip. Eva looks through the window. Then goals fall.',
  legend: { active: 'changes now', compare: 'no longer true' },
  inputs: [num('start', 'Score at first', 1, 0, 9), num('goals', 'Goals after that', 2, 1, 4)],
  random: () => ({ start: String(rint(0, 5)), goals: String(rint(1, 4)) }),
  plain: [
    ['start', 'the board hangs in the next room'],
    ['slip', 'Om writes the number on a slip'],
    ['goal', 'a goal: they change the board'],
    ['done', 'ask both for the score'],
  ],
  play: (t, v) => {
    const start = whole(v.start, 0, 9, 'a score')
    const goals = whole(v.goals, 1, 4, 'a number of goals')
    const G = t.grid('g', [[start], [start], ['']], { rowLabels: ['board', 'Eva’s window', 'Om’s slip'], colLabels: ['score'], dense: true })
    t.step('start', `The board shows ${start}. Eva sees it through the window.`)
    G.set(2, 0, start)
    G.role(2, 0, 'active')
    t.step('slip', `Om writes ${start} on a slip and goes away with it.`)
    t.ask({ q: `${goals === 1 ? 'One goal falls' : `${goals} goals fall`}. What does Om’s slip say then?`, answer: String(start), wrong: [String(start + goals), 'Nothing'], why: 'The slip has nothing to do with the board any more. It says what was true when Om wrote it.' })
    for (let i = 1; i <= goals; i++) {
      G.clear()
      G.set(0, 0, start + i)
      G.set(1, 0, start + i)
      G.role(0, 0, 'active')
      G.role(2, 0, 'compare')
      t.step('goal', `Goal! In the next room they hang up ${start + i}. The window shows it at once, the slip does not.`)
    }
    G.clear()
    t.step('done', `Eva says ${start + goals}, Om says ${start}. Eva did nothing for it: a window is never out of date.`)
  },
})

const FLOORS = ['mine', 'parents', 'grandma']
/** Begin at home and go up until there is one. */
const pot = story({
  id: 'pl-js-mod-story-pot',
  title: 'Who has a big pot?',
  blurb: 'You live on the ground floor. Above you your parents, and on top grandma.',
  legend: { active: 'looked at now', done: 'has none', pick: 'found' },
  inputs: [{ name: 'has', label: 'Who has one', type: 'string', default: 'grandma', hint: 'mine, parents, grandma (also two of them), or nobody' }],
  random: () => ({ has: ['mine', 'parents', 'grandma', 'parents grandma', 'nobody'][rint(0, 4)] }),
  plain: [
    ['start', 'you need a big pot'],
    ['none', 'not here: go one floor up'],
    ['found', 'here is one: take it and stop'],
    ['top', 'there is no floor above'],
  ],
  play: (t, v) => {
    const words = typed(v.has, /^\S+( +\S+){0,2}$/, 'Type who has one: parents grandma.').split(/ +/).map((x) => oneOf(x, [...FLOORS, 'nobody']))
    const names = ['your kitchen', 'your parents’ kitchen', 'grandma’s kitchen']
    const G = t.grid('g', [['', '', '']], { rowLabels: ['pot?'], colLabels: FLOORS, dense: true })
    t.step('start', 'You need the big pot. You begin where you are.')
    const at = FLOORS.findIndex((x) => words.includes(x))
    for (let i = 0; i < 3; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(0, k, 'done')
      const hit = i === at
      G.set(0, i, hit ? 'yes' : 'no')
      G.role(0, i, hit ? 'pick' : 'active')
      const above = words.some((x) => FLOORS.indexOf(x) > i)
      t.step(hit ? 'found' : 'none', hit ? `There is one in ${names[i]}. You take it and stop searching.${above ? ' You never hear that there is another one further up.' : ''}` : `Nothing in ${names[i]}.${i < 2 ? ' One floor up, then.' : ''}`)
      if (hit) return
    }
    G.clear()
    t.step('top', 'There is no floor above grandma. So you say it clearly: nobody in this house has a big pot.')
  },
})

/** Read the tag; without a tag, the house decides. */
const plug = story({
  id: 'pl-js-mod-story-plug',
  title: 'Which plug is it?',
  blurb: 'Some lamps have a tag. Those without one have the plug that is usual in this house.',
  legend: { active: 'looked at now', done: 'burns' },
  inputs: [
    { name: 'tags', label: 'Tags', type: 'string', default: 'new old none', hint: '2 to 4 of: old, new, none' },
    { name: 'usual', label: 'Usual here', type: 'string', default: 'new', hint: 'old or new' },
  ],
  random: () => ({ tags: Array.from({ length: rint(2, 4) }, () => ['old', 'new', 'none'][rint(0, 2)]).join(' '), usual: ['old', 'new'][rint(0, 1)] }),
  plain: [
    ['start', 'some lamps, and sockets of the new kind'],
    ['tag', 'there is a tag: believe it'],
    ['usual', 'no tag: it is what is usual here'],
    ['new', '    new plug: put it in'],
    ['old', '    old plug: take an adapter'],
    ['done', 'all lamps burn'],
  ],
  play: (t, v) => {
    const tags = typed(v.tags, /^\S+( +\S+){1,3}$/, 'Type 2 to 4 tags: new old none.').split(/ +/).map((x) => oneOf(x, ['old', 'new', 'none']))
    const usual = oneOf(v.usual, ['old', 'new'])
    const G = t.grid('g', [tags.map((x) => (x === 'none' ? '' : x)), tags.map(() => ''), tags.map(() => '')], { rowLabels: ['tag', 'plug', 'how'], colLabels: tags.map((_, i) => `lamp ${i + 1}`), dense: true })
    t.step('start', `${tags.length} lamps. The sockets are new. In this house, ${usual} plugs are usual.`)
    tags.forEach((x, i) => {
      const kind = x === 'none' ? usual : x
      G.clear()
      for (let k = 0; k < i; k++) G.role(2, k, 'done')
      G.set(1, i, kind)
      G.role(1, i, 'active')
      t.step(x === 'none' ? 'usual' : 'tag', x === 'none' ? `Lamp ${i + 1} has no tag. So it has what is usual here: the ${usual} plug.` : `Lamp ${i + 1} has a tag: ${x}. ${x === usual ? 'That is also what is usual here.' : 'What is usual here does not matter then.'}`)
      G.clear()
      for (let k = 0; k < i; k++) G.role(2, k, 'done')
      G.set(2, i, kind === 'new' ? 'fits' : 'adapter')
      G.role(2, i, 'active')
      t.step(kind, kind === 'new' ? 'The new plug fits as it is.' : 'The old plug needs an adapter. With it, the lamp burns just as well.')
    })
    G.clear()
    t.step('done', 'All of them burn. The light is the same, whatever the plug.')
  },
})

const PARTS = ['floor', 'walls', 'roof', 'garden']
/** The question goes down, the work comes up. */
const build = story({
  id: 'pl-js-mod-story-house',
  title: 'First of all, the floor',
  blurb: 'The roof rests on the walls, the walls rest on the floor. What do you ask for?',
  legend: { active: 'built now', compare: 'has to wait', done: 'stands' },
  inputs: [
    { name: 'want', label: 'You ask for', type: 'string', default: 'roof', hint: 'floor, walls or roof' },
    { name: 'later', label: 'Later, the garden house?', type: 'string', default: 'yes', hint: 'yes or no' },
  ],
  random: () => ({ want: PARTS[rint(0, 2)], later: ['yes', 'no'][rint(0, 1)] }),
  plain: [
    ['start', 'you ask for one part'],
    ['ask', 'it rests on something: that comes first'],
    ['build', 'all below it stands: build it'],
    ['move', 'move in'],
    ['later', 'the garden house, when you ask for it'],
  ],
  play: (t, v) => {
    const want = PARTS.indexOf(oneOf(v.want, PARTS.slice(0, 3)))
    const later = oneOf(v.later, ['yes', 'no']) === 'yes'
    const G = t.grid('g', [['', 'floor', 'walls', ''], ['', '', '', '']], { rowLabels: ['rests on', 'state'], colLabels: PARTS, dense: true })
    t.step('start', `You say: “I would like the ${PARTS[want]}.” Nothing has been built up to now.`)
    for (let i = want; i > 0; i--) {
      G.clear()
      G.set(1, i, 'waits')
      G.role(1, i, 'compare')
      t.step('ask', `The ${PARTS[i]} ${PARTS[i] === 'walls' ? 'rest' : 'rests'} on the ${PARTS[i - 1]}, and there ${PARTS[i - 1] === 'walls' ? 'are none' : 'is none'} yet. So ask for the ${PARTS[i - 1]} first.`)
    }
    for (let i = 0; i <= want; i++) {
      G.clear()
      for (let k = 0; k < i; k++) G.role(1, k, 'done')
      G.set(1, i, `${i + 1}.`)
      G.role(1, i, 'active')
      t.step('build', i === 0 ? 'The floor needs nothing else. It is built first.' : `Below it, everything stands. Now the ${PARTS[i]}.`)
    }
    G.clear()
    for (let k = 0; k <= want; k++) G.role(1, k, 'done')
    t.step('move', `${want === 2 ? 'The house is ready, and you move in.' : `The ${PARTS[want]} you asked for ${want === 1 ? 'stand' : 'is there'}. Nobody asked for more.`} The garden house was not built, so you did not have to wait for it.`)
    if (later) {
      G.set(1, 3, `${want + 2}.`)
      G.role(1, 3, 'active')
      t.step('later', 'Weeks later you say: “Now I would like the garden house.” Only now somebody comes and builds it.')
    }
  },
})

export const stories: Algorithm[] = [board, pot, plug, build]
