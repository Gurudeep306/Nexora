import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Virtual functions, before any code: the everyday problem of each page, played out. */

/** One sign for all. */
const conductor = story({
  id: 'pl-cpp-vir-story-conductor',
  title: 'One sign for the whole orchestra',
  blurb: 'Explain to each player what to do, or lift one hand?',
  legend: { active: 'talked to now', done: 'plays' },
  inputs: [num('players', 'Players', 3, 1, 4)],
  random: () => ({ players: String(rint(2, 4)) }),
  plain: [
    ['start', 'every player has an instrument'],
    ['ask', 'way 1: “what do you have? then do this”'],
    ['newer', '    a new instrument: learn it first'],
    ['sign', 'way 2: lift one hand'],
    ['play', '    each player does what fits'],
    ['join', '    a new player: the same sign'],
  ],
  play: (t, v) => {
    const n = whole(v.players, 1, 4, 'a number of players')
    const who = ['Om', 'Zoe', 'Ali', 'Mia'].slice(0, n)
    const does = ['hits', 'bows', 'blows', 'plucks'].slice(0, n)
    const has = ['a drum', 'a violin', 'a flute', 'a harp'].slice(0, n)
    const P = t.array('players', who, { label: 'the players', capacity: 5, index: false })
    t.step('start', `${n} player${n === 1 ? '' : 's'}: ${who.map((x, i) => `${x} with ${has[i]}`).join(', ')}.`)
    who.forEach((x, i) => {
      P.clear()
      P.role(i, 'active')
      t.step('ask', `The conductor asks ${x}: what do you have? ${has[i][0].toUpperCase() + has[i].slice(1)}? Then ${['hit it', 'draw the bow', 'blow', 'pluck the strings'][i]}.`)
    })
    P.clear()
    t.step('newer', `${n} question${n === 1 ? '' : 's'} for one note. And when someone comes with a tuba, the conductor has to learn about tubas first.`)
    P.clear()
    t.step('sign', 'The other way. The conductor lifts one hand. It means: play!')
    who.forEach((_, i) => P.role(i, 'done'))
    t.step('play', `${who.map((x, i) => `${x} ${does[i]}`).join(', ')}. One sign, and each does what fits the instrument.`)
    P.clear()
    P.push('Raj')
    P.role(n, 'done')
    t.step('join', 'Raj comes with a tuba. The same sign works, and the conductor learned nothing new.')
  },
})

/** The same number, another card. */
const card = story({
  id: 'pl-cpp-vir-story-card',
  title: 'The card beside the phone',
  blurb: 'In every building, 1 is the caretaker and 2 the kitchen. Who answers depends on the building.',
  legend: { active: 'this building’s card', pick: 'who answers', dim: 'other buildings' },
  inputs: [num('building', 'Which building', 2, 1, 3), num('press', 'Press', 1, 1, 2)],
  random: () => ({ building: String(rint(1, 3)), press: String(rint(1, 2)) }),
  plain: [
    ['cards', 'each building has a card of its own'],
    ['here', 'which building are you in?'],
    ['card', 'look at the card that hangs here'],
    ['press', 'press the number'],
    ['answer', 'the right person answers'],
  ],
  play: (t, v) => {
    const b = whole(v.building, 1, 3, 'a building') - 1
    const k = whole(v.press, 1, 2, 'a number') - 1
    const cards = [['Om', 'Mia'], ['Zoe', 'Raj'], ['Ali', 'Eva']]
    const G = t.grid('cards', cards, { label: 'the cards', rowLabels: ['building 1', 'building 2', 'building 3'], colLabels: ['1 caretaker', '2 kitchen'] })
    t.step('cards', 'Three buildings, three cards. The numbers mean the same on all of them. The people don’t.')
    t.step('here', `All you were told is: press ${k + 1} for the ${k ? 'kitchen' : 'caretaker'}. You happen to be in building ${b + 1}.`)
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) if (r !== b) G.role(r, c, 'dim')
    t.step('card', 'First look: the card on the wall here. The cards of the other buildings don’t matter.')
    G.role(b, k, 'active')
    t.step('press', `Second look: line ${k + 1} on that card.`)
    G.role(b, k, 'pick')
    t.step('answer', `${cards[b][k]} answers. You never had to know the name, only the number.`)
  },
})

/** A promise, checked at the wall. */
const socket = story({
  id: 'pl-cpp-vir-story-socket',
  title: 'What the wall socket asks for',
  blurb: 'It asks for one thing only: a plug that fits.',
  legend: { active: 'tried now', done: 'has power', removed: 'has no plug' },
  inputs: [{ name: 'things', label: 'Things to plug in (fan, TV, mug), up to 4', type: 'string', default: 'fan mug TV' }],
  random: () => ({ things: Array.from({ length: 3 }, () => ['fan', 'TV', 'mug'][rint(0, 2)]).join(' ') }),
  plain: [
    ['rule', 'the socket: “bring a plug that fits”'],
    ['try', 'someone brings a thing'],
    ['power', '    it has the plug: power'],
    ['no', '    no plug: it can’t be connected at all'],
    ['end', 'the socket never asked what it is'],
  ],
  play: (t, v) => {
    const s = String(v.things ?? '').split(/[\s,]+/).filter(Boolean).map((x) => (/^tv$/i.test(x) ? 'TV' : x.toLowerCase()))
    if (!s.length || s.length > 4 || s.some((x) => !['fan', 'TV', 'mug'].includes(x))) throw new Error('Use one to four things: fan, TV or mug.')
    const A = t.array('things', s, { label: 'brought to the socket', index: false })
    t.step('rule', 'The socket doesn’t do anything by itself. It only says what must be there: a plug of this shape.')
    s.forEach((x, i) => {
      A.role(i, 'active')
      t.step('try', `Someone comes with a ${x}.`)
      const ok = x !== 'mug'
      A.role(i, ok ? 'done' : 'removed')
      t.step(ok ? 'power' : 'no', ok ? (x === 'fan' ? 'The plug fits. The fan turns.' : 'The plug fits. The TV shows a picture.') : 'A mug has no plug. You see that right here at the wall, not later when you want your tea hot.')
      if (!ok) A.role(i, 'dim')
    })
    t.step('end', 'A thing that is invented tomorrow will work too, if it brings the plug.')
  },
})

/** Somebody has to tell the band. */
const hall = story({
  id: 'pl-cpp-vir-story-hall',
  title: 'After the concert',
  blurb: 'The hall’s staff know about chairs. Who knows about the drums?',
  legend: { active: 'cleared now', pick: 'left on the stage' },
  inputs: [num('drums', 'Drums of the band', 2, 1, 3)],
  random: () => ({ drums: String(rint(1, 3)) }),
  plain: [
    ['after', 'chairs of the hall, drums of the band'],
    ['staff', 'way 1: call the hall’s staff'],
    ['left', '    they know only their chairs'],
    ['call', 'way 2: ask who is in the hall tonight'],
    ['band', '    the band packs its drums first'],
    ['last', '    then the staff clear the chairs'],
  ],
  play: (t, v) => {
    const n = whole(v.drums, 1, 3, 'a number of drums')
    const drums = Array.from({ length: n }, (_, i) => i + 1)
    const some = `${n} drum${n === 1 ? '' : 's'}`
    const C = t.array('chairs', [1, 2, 3], { label: 'chairs of the hall', capacity: 3, index: false })
    const D = t.array('drums', drums, { label: 'drums of the band', capacity: 3, index: false })
    t.step('after', `The concert is over. In the hall: 3 chairs that belong to it, and ${some} that the band brought.`)
    for (let i = 0; i < 3; i++) C.role(i, 'active')
    t.step('staff', 'Someone calls: “Clear the hall!” Only the hall’s own staff hear it. They take their chairs.')
    while (C.values().length) C.remove(0)
    C.clear()
    drums.forEach((_, i) => D.role(i, 'pick'))
    t.step('left', `The staff go home. The ${n === 1 ? 'drum is' : 'drums are'} still on the stage: nobody told the band.`)
    D.clear()
    for (const x of [1, 2, 3]) C.push(x)
    t.step('call', 'The same evening once more. This time the caller first asks: who is in the hall tonight? The band is.')
    drums.forEach((_, i) => D.role(i, 'active'))
    t.step('band', 'So the band packs up what it brought. It goes first, for it came last.')
    D.clear()
    while (D.values().length) D.remove(0)
    for (let i = 0; i < 3; i++) C.role(i, 'active')
    t.step('last', 'Then the staff clear the chairs, as they always do.')
    C.clear()
    while (C.values().length) C.remove(0)
    t.step('last', 'The hall is empty. Nothing is left behind.')
  },
})

export const stories: Algorithm[] = [conductor, card, socket, hall]
