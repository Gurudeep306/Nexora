import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/* Undefined behaviour, before any code: the everyday problem, played out. */

const s = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

/** open: a contract with a case left out, and two painters. */
const contract = story({
  id: 'pl-c-und-story-contract',
  title: 'What the contract doesn’t say',
  blurb: 'Two painters, the same contract. As long as everything is in it, they do the same.',
  legend: { active: 'happens now', found: 'the same', removed: 'different' },
  inputs: [num('case', '0 a dry wall, 1 a wet wall, 2 a wall that fell down', 2, 0, 2)],
  random: () => ({ case: String(rint(0, 2)) }),
  plain: [
    ['read', 'the contract: what it says for each wall'],
    ['find', 'the painters come, and find this wall'],
    ['one', 'what the first painter does'],
    ['two', 'what the second painter does'],
    ['judge', 'who broke the contract?'],
  ],
  play: (t, v) => {
    const k = whole(v.case, 0, 2, 'a case')
    const walls = ['dry wall', 'wet wall', 'fallen wall']
    const says = ['paint it', 'wait a day', 'nothing']
    const G = t.grid('g', walls.map((w, i) => [w, says[i]]), { colLabels: ['what they find', 'the contract says'] })
    const P = t.array('p', ['', ''], { label: 'what the two painters do', index: false })
    t.step('read', 'Two cases are in the contract. For a wall that has fallen down, there is not a word.')
    G.role(k, 0, 'active')
    t.step('find', `This time they find a ${walls[k]}.`)
    G.clear()
    const does = k < 2 ? [says[k], says[k]] : ['paint stones', 'go home']
    P.set(0, does[0])
    P.role(0, 'active')
    t.step('one', k < 2 ? `The first one looks into the contract: ${says[k]}.` : 'The first one finds nothing about it, and paints the stones on the ground.')
    P.clear()
    P.set(1, does[1])
    P.role(1, 'active')
    t.step('two', k < 2 ? 'The second one reads the same line, and does the same.' : 'The second one finds nothing either, and goes home.')
    P.clear()
    t.step('judge', k < 2 ? 'Neither. Whoever you hire, you know beforehand what you get.' : 'Neither! Both kept to every line. If you want to know what you get, don’t let the wall fall down.')
  },
})

/** numbers: look for room before you pour. */
const glass = story({
  id: 'pl-c-und-story-glass',
  title: 'Is there room in the glass?',
  blurb: 'Once you pour first and look afterwards. Once you look first.',
  legend: { active: 'in the glass', removed: 'on the table', found: 'room that is left' },
  inputs: [num('now', 'Spoons in the glass already', 6, 0, 8), num('pour', 'Spoons to pour', 4, 1, 6)],
  random: () => ({ now: String(rint(3, 8)), pour: String(rint(1, 5)) }),
  plain: [
    ['start', 'a glass that holds 8 spoons'],
    ['pour', 'first way: pour, then look'],
    ['wet', 'look at the table'],
    ['room', 'second way: how much room is left?'],
    ['ask', 'pour only if it is not more than that'],
  ],
  play: (t, v) => {
    const now = whole(v.now, 0, 8, 'spoons')
    const pour = whole(v.pour, 1, 6, 'spoons')
    const over = Math.max(0, now + pour - 8)
    const G = t.grid('g', [[now, 0]], { colLabels: ['in the glass', 'on the table'] })
    const R = t.array('room', [''], { label: 'room left in the glass', index: false })
    t.step('start', `The glass holds 8 spoons, and ${now} are in it. You want to pour ${pour} more.`)
    G.set(0, 0, now + pour - over)
    G.set(0, 1, over)
    G.role(0, 0, 'active')
    t.step('pour', `The first way: just pour all ${pour}.`)
    G.clear()
    if (over) G.role(0, 1, 'removed')
    t.step('wet', over ? `Now look. ${s(over, 'spoon')} on the table, and looking does not bring them back.` : 'Now look. The table is dry. This time you were lucky.')
    G.clear()
    G.set(0, 0, now)
    G.set(0, 1, 0)
    R.set(0, 8 - now)
    R.role(0, 'found')
    t.step('room', `The second way, from the start. Pour nothing yet. 8 take away ${now} leaves room for ${8 - now}.`)
    R.clear()
    if (!over) {
      G.set(0, 0, now + pour)
      G.role(0, 0, 'active')
    }
    t.step('ask', over ? `${pour} is more than ${8 - now}. So don’t pour. The table stays dry, and you know why.` : `${pour} is not more than ${8 - now}. Pour, and be sure of it.`)
  },
})

/** order: two cooks and one pot. */
const soup = story({
  id: 'pl-c-und-story-soup',
  title: 'Taste the soup and add salt',
  blurb: 'One tastes, one adds. You did not say who goes first.',
  legend: { active: 'happens now' },
  inputs: [num('salt', 'Salt in the soup, in pinches', 3, 0, 6), num('add', 'Pinches to add', 2, 1, 3)],
  random: () => ({ salt: String(rint(0, 6)), add: String(rint(1, 3)) }),
  plain: [
    ['call', 'you call: taste, and add salt!'],
    ['a', 'one kitchen: first taste, then add'],
    ['b', 'another kitchen: first add, then taste'],
    ['same', 'compare the soup, and what was tasted'],
    ['say', 'next time, say two sentences'],
  ],
  play: (t, v) => {
    const salt = whole(v.salt, 0, 6, 'pinches of salt')
    const add = whole(v.add, 1, 3, 'pinches to add')
    const G = t.grid('g', [[salt, ''], [salt, '']], { rowLabels: ['kitchen A', 'kitchen B'], colLabels: ['in the soup', 'tasted'] })
    t.step('call', `Two kitchens, the same soup with ${salt} pinches of salt, the same call: “Taste it and add ${add}!”`)
    G.set(0, 1, salt)
    G.role(0, 1, 'active')
    t.step('a', `In kitchen A somebody tastes first, and says ${salt}.`)
    G.clear()
    G.set(0, 0, salt + add)
    G.role(0, 0, 'active')
    t.step('a', `Then the salt goes in: ${salt + add}.`)
    G.clear()
    G.set(1, 0, salt + add)
    G.role(1, 0, 'active')
    t.step('b', `In kitchen B the salt is quicker: ${salt + add} already.`)
    G.clear()
    G.set(1, 1, salt + add)
    G.role(1, 1, 'active')
    t.step('b', `Then somebody tastes, and says ${salt + add}.`)
    G.clear()
    t.step('same', `The soups are the same. But one says ${salt} and the other ${salt + add}, and both did what you called.`)
    t.step('say', '“Taste it. Then add salt.” Two sentences, and every kitchen gives the same answer.')
  },
})

/** catching: a lock before or after the thief. */
const lock = story({
  id: 'pl-c-und-story-lock',
  title: 'The lock after the thief',
  blurb: 'The same three things are done. Only their order is different.',
  legend: { active: 'happens now', removed: 'gone', done: 'safe' },
  inputs: [num('first', '0 lock up afterwards, 1 lock up first', 0, 0, 1)],
  random: () => ({ first: String(rint(0, 1)) }),
  plain: [
    ['start', 'a house with a watch in it, door open'],
    ['lock', 'lock the door'],
    ['thief', 'the thief tries the door'],
    ['morning', 'look at the house in the morning'],
  ],
  play: (t, v) => {
    const first = whole(v.first, 0, 1, 'an order')
    const D = t.array('door', ['open'], { label: 'the door', index: false })
    const W = t.array('watch', ['watch'], { label: 'in the house', index: false })
    t.step('start', 'The door is open, and a gold watch lies on the table.')
    const lockUp = () => {
      W.clear()
      D.set(0, 'locked')
      D.role(0, 'active')
      t.step('lock', first ? 'You lock the door before you go to bed.' : 'Now you lock the door. A very good lock.')
      D.clear()
    }
    const thief = () => {
      D.clear()
      if (first) D.role(0, 'done')
      else {
        W.set(0, 'nothing')
        W.role(0, 'removed')
      }
      t.step('thief', first ? 'At night a thief tries the door, and goes away again.' : 'A thief walks in, and the watch is gone.')
    }
    if (first) {
      lockUp()
      thief()
    } else {
      thief()
      lockUp()
    }
    D.clear()
    W.clear()
    t.step('morning', first ? 'The watch is there. The same lock, a little earlier.' : 'A locked door, and no watch. Someone who sees the empty table says: this lock is no use, take it off.')
  },
})

export const stories: Algorithm[] = [contract, glass, soup, lock]
