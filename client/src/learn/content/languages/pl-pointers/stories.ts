import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Pointers, before any code: the everyday problem, played out. */

const COLOURS = ['white', 'yellow', 'blue', 'grey']
/** address: a painter, and a slip with an address. */
const painter = story({
  id: 'pl-ptr-story-painter',
  title: 'The painter and the slip',
  blurb: 'Nobody carries a house to the paint shop. A slip of paper is enough.',
  legend: { active: 'the slip leads here', write: 'painted' },
  inputs: [num('house', 'House number on the slip', 2, 0, 3), num('then', 'And on the second slip', 0, 0, 3)],
  random: () => ({ house: String(rint(0, 3)), then: String(rint(0, 3)) }),
  plain: [
    ['start', 'four houses in a street'],
    ['slip', 'write a house number on the slip'],
    ['go', 'follow the slip and look at the house'],
    ['paint', 'paint the house that is there'],
    ['done', 'compare the slip with the houses'],
  ],
  play: (t, v) => {
    const one = whole(v.house, 0, 3, 'a house')
    const two = whole(v.then, 0, 3, 'a house')
    const H = t.array('street', [...COLOURS], { label: 'the houses, 0 to 3' })
    const S = t.array('slip', ['empty'], { label: 'the slip', index: false })
    t.step('start', 'Four houses, each with a number. The painter waits in the shop, far away.')
    const seen: number[] = []
    for (const k of [one, two]) {
      H.clear()
      S.clear()
      S.set(0, `house ${k}`)
      S.role(0, 'write')
      t.step('slip', seen.length ? `The slip is rubbed out, and now says: house ${k}. No house changed by that.` : `You write on the slip: house ${k}. The house itself stays where it is.`)
      S.clear()
      H.role(k, 'active')
      t.step('go', `The painter follows the slip and finds a ${H.get(k)} house.`)
      H.clear()
      H.set(k, seen.length ? 'green' : 'red')
      H.role(k, 'write')
      t.step('paint', `Now house ${k} is ${seen.length ? 'green' : 'red'}. The painter never heard whose it is.`)
      seen.push(k)
    }
    H.clear()
    t.step('done', one === two ? 'The same house twice. Two slips can lead to one door.' : 'Writing on the slip chooses the house. Following it changes the house. Two different things.')
  },
})

/** arithmetic: two streets with houses of another width. */
const streets = story({
  id: 'pl-ptr-story-streets',
  title: '“Three houses further”',
  blurb: 'One street has narrow houses, the other wide ones. The same words work in both.',
  legend: { active: 'you stand here', done: 'walked past' },
  inputs: [num('k', 'Houses to go on', 3, 1, 4)],
  random: () => ({ k: String(rint(1, 4)) }),
  plain: [
    ['start', 'two streets, you stand at the first door'],
    ['narrow', 'narrow street: one house further'],
    ['wide', 'wide street: one house further'],
    ['done', 'compare the metres'],
  ],
  play: (t, v) => {
    const k = whole(v.k, 1, 4, 'a number of houses')
    const doors = ['A', 'B', 'C', 'D', 'E']
    const N = t.array('narrow', doors, { label: 'narrow houses, 5 metres each', index: false, dense: true, address: { base: 0, size: 5 } })
    const W = t.array('wide', doors, { label: 'wide houses, 20 metres each', index: false, dense: true, address: { base: 0, size: 20 } })
    N.ptr('you', 0)
    W.ptr('you', 0)
    t.step('start', `The number above each house says at which metre it begins. The way: ${k} ${k === 1 ? 'house' : 'houses'} further.`)
    const walk = (S: typeof N, id: string, m: number) => {
      for (let i = 1; i <= k; i++) {
        S.clear()
        for (let q = 0; q < i; q++) S.role(q, 'done')
        S.role(i, 'active').ptr('you', i)
        t.step(id, `One house further is ${m} metres here. You are at door ${doors[i]}, metre ${i * m}.`)
      }
    }
    walk(N, 'narrow', 5)
    N.clear()
    walk(W, 'wide', 20)
    W.clear()
    t.step('done', `Door ${doors[k]} both times, but ${k * 5} metres in one street and ${k * 20} in the other. Say it in houses, and the street does the sum.`)
  },
})

/** null: an empty slip, and a house that is gone. */
const friend = story({
  id: 'pl-ptr-story-friend',
  title: 'Two bad answers',
  blurb: 'You ask three people for the address of a friend. Look at the slip before you go.',
  legend: { active: 'looked at now', found: 'your friend', removed: 'somebody else' },
  inputs: [num('who', '0 good slip, 1 empty slip, 2 old address', 2, 0, 2)],
  random: () => ({ who: String(rint(0, 2)) }),
  plain: [
    ['ask', 'you are given a slip'],
    ['empty', 'nothing on it: stay here, ask someone else'],
    ['go', 'an address on it: go there'],
    ['meet', 'see who lives there now'],
  ],
  play: (t, v) => {
    const k = whole(v.who, 0, 2, 'a slip')
    const S = t.array('slip', [['house 7', 'empty', 'house 4'][k]], { label: 'the slip', index: false })
    const H = t.array('houses', ['a bank', 'your friend'], { label: 'who lives in house 4 and in house 7', index: false })
    S.role(0, 'active')
    t.step('ask', k === 1 ? 'You get a slip, and there is nothing on it.' : `You get a slip. It says ${['house 7', '', 'house 4'][k]}, in good clear writing.`)
    if (k === 1) {
      t.step('empty', 'That is honest: there is no address. One look, and you know not to go.')
      return
    }
    S.clear()
    H.role(k ? 0 : 1, 'active')
    t.step('go', `There is an address on it, so you go to ${k ? 'house 4' : 'house 7'}.`)
    H.clear()
    H.role(k ? 0 : 1, k ? 'removed' : 'found')
    t.step('meet', k ? 'Your friend did live here, until last year. Now it is a bank. The slip looked just as good as a right one.' : 'Your friend opens the door. But nothing on the slip could have promised that.')
  },
})

const PEOPLE = ['Asha', 'Ravi', 'Meena', 'Om']
/** structs: ask upwards until somebody has no boss. */
const boss = story({
  id: 'pl-ptr-story-boss',
  title: '“Ask my boss”',
  blurb: 'Everybody knows just one thing about the others: who is their own boss.',
  legend: { active: 'you ask here', done: 'asked before', found: 'at the top' },
  inputs: [num('from', '0 start with Asha, 1 Ravi, 2 Meena, 3 Om', 0, 0, 3)],
  random: () => ({ from: String(rint(0, 2)) }),
  plain: [
    ['start', 'go to the first person'],
    ['ask', '“who is your boss?” Go there'],
    ['top', '“I have none”: this is the top'],
  ],
  play: (t, v) => {
    const from = whole(v.from, 0, 3, 'a person')
    const G = t.grid('g', PEOPLE.map((p, i) => [p, PEOPLE[i + 1] ?? 'nobody']), { colLabels: ['person', 'boss'] })
    G.role(from, 0, 'active')
    t.step('start', `You begin with ${PEOPLE[from]}. Who is at the very top, you don’t know.`)
    for (let i = from; i < 3; i++) {
      G.clear()
      for (let k = from; k < i; k++) G.role(k, 0, 'done')
      G.role(i, 1, 'active')
      t.step('ask', `${PEOPLE[i]} says: “My boss is ${PEOPLE[i + 1]}.” So you go to ${PEOPLE[i + 1]}.`)
    }
    G.clear()
    for (let k = from; k < 3; k++) G.role(k, 0, 'done')
    G.role(3, 0, 'found')
    t.step('top', `${PEOPLE[3]} says: “I have none.” ${from === 3 ? 'You were at the top from the start.' : 'That is the top. Each one knew only the next step, and that was enough.'}`)
  },
})

/** const: visitors walk, the guard paints. */
const museum = story({
  id: 'pl-ptr-story-museum',
  title: 'The visitor and the guard',
  blurb: 'One may walk but not paint. The other may paint but not walk.',
  legend: { active: 'the visitor', write: 'the guard writes', removed: 'not allowed' },
  inputs: [{ name: 'n', label: 'Numbers on the labels (3 to 5 numbers)', type: 'array', default: '11 12 13', maxLen: 5 }],
  random: () => ({ n: rarr(rint(3, 5), 10, 60).join(' ') }),
  plain: [
    ['start', 'the visitor at the first picture, the guard at the last'],
    ['walk', 'the visitor goes on to the next one'],
    ['no', 'the visitor takes out a pen: stopped'],
    ['label', 'the guard writes a new label'],
    ['stay', 'the guard wants to go: stopped'],
  ],
  play: (t, v) => {
    const n = wholes(v.n, 0, 99, 3, 5)
    const last = n.length - 1
    const L = t.array('labels', n, { label: 'the labels beside the pictures', index: false })
    L.ptr('visitor', 0).ptr('guard', last)
    t.step('start', 'Two people, and two rules that have nothing to do with each other.')
    L.ptr('visitor', 1).role(1, 'active')
    t.step('walk', 'The visitor walks on and reads the next label. That is what visitors are for.')
    L.clear().role(1, 'removed')
    t.step('no', 'The visitor takes out a pen. “Stop!” The label stays as it is.')
    L.clear().set(last, 99)
    L.role(last, 'write')
    t.step('label', 'The guard writes 99 on the label at the last picture. That is allowed.')
    L.clear().role(last, 'removed')
    t.step('stay', 'The guard wants to go to another picture. “You stay here!” So always ask both: who may walk, and who may write?')
  },
})

export const stories: Algorithm[] = [painter, streets, friend, boss, museum]
