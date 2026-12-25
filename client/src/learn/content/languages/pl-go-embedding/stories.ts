import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'
import { oneOf } from '../own'

/* Embedding, before any code: a label on a book, a family on two floors, a taxi and its driver, a wrapped present. */

const THINGS = ['title', 'shelf', 'pages'] as const
const label = story({
  id: 'pl-go-em-story-label',
  title: 'The label on the book',
  blurb: 'Every thing in the library has the same kind of label. The rest is its own.',
  legend: { active: 'looking here', pick: 'found' },
  inputs: [{ name: 'ask', label: 'You ask for (title, shelf or pages)', type: 'string', default: 'title' }],
  random: () => ({ ask: THINGS[rint(0, 2)] }),
  plain: [
    ['start', 'a book, with a label stuck on it'],
    ['book', 'is it a thing of the book itself?'],
    ['label', 'no: look on the label'],
    ['found', 'here it is'],
    ['done', 'a song has the same kind of label'],
  ],
  play: (t, v) => {
    const ask = oneOf(v.ask, THINGS)
    const B = t.grid('book', [[412]], { label: 'the book', colLabels: ['pages'] })
    const L = t.grid('label', [['Dune', 'B4']], { label: 'the label on it', colLabels: ['title', 'shelf'] })
    t.step('start', `“What is the ${ask} of this book?”`)
    B.role(0, 0, ask === 'pages' ? 'pick' : 'active')
    if (ask === 'pages') t.step('book', 'The number of pages belongs to the book itself: 412. No need to look at the label.')
    else {
      t.step('book', `The book itself only has pages. No ${ask} here.`)
      B.clear()
      t.step('label', 'But there is a label on it. Look there.')
      L.role(0, ask === 'title' ? 0 : 1, 'pick')
      t.step('found', `${ask === 'title' ? 'Dune' : 'B4'}. You asked for the ${ask} of the book, and got it, without saying “label”.`)
    }
    B.clear()
    L.clear()
    t.step('done', 'A song gets the same kind of label. If labels ever change, they change for all.')
  },
})

const family = story({
  id: 'pl-go-em-story-family',
  title: 'Calling a name in the house',
  blurb: 'Whoever is nearest answers. Two who are equally near make it unclear.',
  legend: { active: 'listening', pick: 'answers', compare: 'both are meant', dim: 'too far away' },
  inputs: [{ name: 'who', label: 'You call (om, ali or ria)', type: 'string', default: 'ali' }],
  random: () => ({ who: ['om', 'ali', 'ria'][rint(0, 2)] }),
  plain: [
    ['call', 'you stand in the living room and call'],
    ['here', 'one in this room? that one answers'],
    ['up', 'nobody here? ask one floor up'],
    ['one', '    one there: that one answers'],
    ['two', '    two there: say which one'],
  ],
  play: (t, v) => {
    const who = oneOf(v.who, ['om', 'ali', 'ria'] as const)
    const up = ['ria', 'om', 'ali', 'ria']
    const G = t.grid('house', [['you', 'om', '', ''], up], { label: 'the house', rowLabels: ['here', 'upstairs'], dense: true })
    t.step('call', `“${who}!” Who should answer?`)
    if (who === 'om') {
      G.role(0, 1, 'pick')
      G.role(1, 1, 'dim')
      t.step('here', 'There is an om in the room, and that one answers. The other om, upstairs, is not meant.')
      return
    }
    G.role(0, 1, 'active')
    t.step('up', `Only om is here, and that is not ${who}. So the call goes one floor up.`)
    G.clear()
    if (who === 'ali') {
      G.role(1, 2, 'pick')
      t.step('one', 'There is one ali upstairs. No doubt who is meant.')
    } else {
      G.role(1, 0, 'compare')
      G.role(1, 3, 'compare')
      t.step('two', 'Two of them, on the same floor. Nobody guesses. Say it: “ria from the left room!”')
    }
  },
})

const taxi = story({
  id: 'pl-go-em-story-taxi',
  title: 'A taxi is not a person',
  blurb: 'The office wants a person. A taxi has one in it, but it is not one.',
  legend: { active: 'at the counter', removed: 'sent away', pick: 'accepted' },
  inputs: [num('seats', 'Seats in the taxi', 4, 2, 8)],
  random: () => ({ seats: String(rint(2, 8)) }),
  plain: [
    ['start', 'the office: “A person, please”'],
    ['taxi', 'send the taxi: sent away'],
    ['driver', 'send its driver: accepted'],
    ['seats', '“How many seats do you have?”'],
    ['can', 'ask what one can do, not what one is'],
  ],
  play: (t, v) => {
    const n = whole(v.seats, 2, 8, 'a number')
    t.grid('taxi', [[n, 'om']], { label: 'the taxi', colLabels: ['seats', 'driver'] })
    const C = t.array('counter', [], { label: 'at the counter', index: false, capacity: 1 })
    t.step('start', `A taxi with ${n} seats and a driver, om.`)
    C.push('taxi')
    C.role(0, 'removed')
    t.step('taxi', '“This is a car. We asked for a person.” That there is a person in it does not help.')
    C.clear()
    C.set(0, 'om')
    C.role(0, 'pick')
    t.step('driver', '“Good, a person.” You had to say that you mean the driver.')
    C.clear()
    C.role(0, 'active')
    t.step('seats', `“Seats? None, I am a person.” om does not speak for the taxi, though it has ${n}.`)
    C.clear()
    t.step('can', 'Another office asks: “Who can bring me to the station?” There, the taxi is right.')
  },
})

const present = story({
  id: 'pl-go-em-story-present',
  title: 'What does the present cost?',
  blurb: 'Each layer asks the one inside, adds its own price, and passes it on.',
  legend: { active: 'asked now', write: 'has answered' },
  inputs: [num('pen', 'Price of the pen', 90, 1, 500)],
  random: () => ({ pen: String(rint(2, 40) * 10) }),
  plain: [
    ['start', 'a pen, in paper, with a ribbon'],
    ['ask', 'ask the outer layer. It asks further in'],
    ['core', 'the thing itself knows its price'],
    ['add', 'on the way out, each layer adds its own'],
    ['done', 'you talked to the ribbon only'],
  ],
  play: (t, v) => {
    const pen = whole(v.pen, 1, 500, 'a price')
    const layers: [string, number][] = [['ribbon', 5], ['paper', 10], ['pen', pen]]
    const G = t.grid('present', [layers.map(() => '')], { label: 'from outside to inside', colLabels: layers.map(([n]) => n) })
    t.step('start', 'Which price does the whole present have? Only the ribbon can be seen.')
    layers.slice(0, 2).forEach(([n], i) => {
      G.clear()
      G.set(0, i, '?')
      G.role(0, i, 'active')
      t.step('ask', `The ${n}: “Wait, I’ll ask the one inside me.”`)
    })
    G.clear()
    G.set(0, 2, pen)
    G.role(0, 2, 'write')
    t.step('core', `The pen has nothing inside. It says ${pen}.`)
    let sum = pen
    for (const i of [1, 0]) {
      sum += layers[i][1]
      G.clear()
      G.set(0, i, sum)
      G.role(0, i, 'write')
      t.step('add', `The ${layers[i][0]} costs ${layers[i][1]}. It passes on ${sum}.`)
    }
    G.clear()
    t.step('done', `${sum}. With a third layer around it, you would ask in the same way.`)
  },
})

export const stories: Algorithm[] = [label, family, taxi, present]
