import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Channels, before any code: a plate from hand to hand, a shelf in the kitchen, a belt with an end, a pile of letters. */

const plates = story({
  id: 'pl-go-ch-story-plates',
  title: 'From hand to hand',
  blurb: 'One washes, one dries. There is no table between them.',
  legend: { active: 'waits', write: 'has it now' },
  inputs: [num('early', 'Who is early? Washes 1, dries 0', 1, 0, 1)],
  random: () => ({ early: String(rint(0, 1)) }),
  plain: [
    ['start', 'one washes, one dries'],
    ['hold', 'plate is clean: hold it out'],
    ['open', 'hand is free: hold it out'],
    ['give', 'both are there: hand it over'],
    ['done', 'both go on with their work'],
  ],
  play: (t, v) => {
    const early = whole(v.early, 0, 1, 'a number')
    const H = t.grid('hands', [['', '']], { label: 'in the hands', rowLabels: [''], colLabels: ['washes', 'dries'] })
    t.step('start', 'A clean plate has to get from one to the other. They cannot put it down.')
    if (early) {
      H.set(0, 0, 'plate')
      H.role(0, 0, 'active')
      t.step('hold', 'The plate is clean, but the other hands are still busy. So the one who washes holds it out, and waits.')
    } else {
      H.role(0, 1, 'active')
      t.step('open', 'The one who dries is free, but no plate is clean yet. So there is an open hand, and it waits.')
    }
    H.clear()
    H.set(0, 0, '')
    H.set(0, 1, 'plate')
    H.role(0, 1, 'write')
    t.step('give', early ? 'Now the other hand is there. The plate goes over at once.' : 'Now a plate is clean. A hand is there already, so it goes over at once.')
    H.clear()
    t.step('done', 'Now both know that the plate has changed hands. Each goes on with their own work.')
  },
})

const shelf = story({
  id: 'pl-go-ch-story-shelf',
  title: 'A shelf in the kitchen',
  blurb: 'The cook puts plates on a shelf, and the waiter takes them from there.',
  legend: { active: 'the cook waits with it', write: 'just put there' },
  inputs: [num('places', 'Places on the shelf', 2, 1, 3)],
  random: () => ({ places: String(rint(1, 3)) }),
  plain: [
    ['start', 'an empty shelf, 4 plates to cook'],
    ['put', 'a place is free: put it there'],
    ['full', 'no place is free: the cook waits'],
    ['take', 'the waiter takes the oldest one'],
    ['done', 'all are at the tables'],
  ],
  play: (t, v) => {
    const cap = whole(v.places, 1, 3, 'places')
    const C = t.array('cook', [''], { label: 'the cook holds', index: false, inline: true })
    const S = t.array('shelf', [], { label: 'the shelf', index: false, inline: true, capacity: cap })
    const T = t.array('tables', [], { label: 'at the tables', index: false, inline: true, capacity: 4 })
    t.step('start', `The cook makes plates 1, 2, 3 and 4. The shelf has room for ${cap}. The waiter is still busy.`)
    let next = 1
    for (; next <= cap; next++) {
      S.clear()
      S.push(next)
      S.role(S.length - 1, 'write')
      t.step('put', `Plate ${next} goes on the shelf. The cook goes on at once.`)
    }
    S.clear()
    C.set(0, next)
    C.role(0, 'active')
    t.step('full', `Plate ${next} is ready, but the shelf is full. The cook stands there with it.`)
    while (S.length) {
      S.clear()
      C.clear()
      const p = S.get(0)
      S.remove(0)
      T.push(p)
      let say = `The waiter takes plate ${p}.`
      if (next <= 4) {
        S.push(next)
        S.role(S.length - 1, 'write')
        say += ` Plate ${next} moves in${next < 4 ? ', and the cook has the next one' : ''}.`
        next++
        C.set(0, next <= 4 ? next : '')
        if (next <= 4) C.role(0, 'active')
      }
      t.step('take', say)
    }
    t.step('done', `All 4 are served, in the order they were cooked. ${cap} of them could be put down without waiting for the waiter.`)
  },
})

const belt = story({
  id: 'pl-go-ch-story-belt',
  title: 'Is there more to come?',
  blurb: 'An empty belt says nothing. A bell says that it is over.',
  legend: { active: 'opened now', write: 'just packed' },
  inputs: [{ name: 'boxes', label: 'In the boxes (1 to 4 numbers)', type: 'array', default: '3 0 2', maxLen: 4 }],
  random: () => ({ boxes: rarr(rint(1, 4), 0, 9).join(' ') }),
  plain: [
    ['start', 'boxes come on a belt'],
    ['pack', 'take the next box and pack it'],
    ['empty', 'the belt is empty: more to come?'],
    ['bell', 'the bell: nothing more'],
    ['done', 'go home'],
  ],
  play: (t, v) => {
    const a = wholes(v.boxes, 0, 9, 1, 4)
    const B = t.array('belt', a, { label: 'on the belt', index: false, inline: true, capacity: a.length })
    const P = t.array('packed', [], { label: 'packed', index: false, inline: true, capacity: a.length })
    t.step('start', 'The number says how many apples are in a box. You pack whatever comes.')
    for (const x of a) {
      P.clear()
      B.remove(0)
      P.push(x)
      P.role(P.length - 1, 'write')
      t.step('pack', x ? `A box with ${x}. You pack it.` : 'A box with 0 apples. It is a real box all the same, so you pack it.')
    }
    P.clear()
    t.step('empty', 'The belt is empty. Is the next box only late, or was that all? You can’t see it.')
    t.step('bell', 'The bell rings. Whoever loads the belt says: that was the last one.')
    t.step('done', `${a.length === 1 ? 'One box is' : `${a.length} boxes are`} packed. Now you can go home, and nobody forgets a box.`)
  },
})

const stamps = story({
  id: 'pl-go-ch-story-stamps',
  title: 'Three stamps, one pile',
  blurb: 'Whoever is done takes the next letter from the pile.',
  legend: { active: 'works on it', write: 'just taken' },
  inputs: [{ name: 'min', label: 'Minutes per letter (3 to 7 letters)', type: 'array', default: '2 6 3 1 2 2', maxLen: 7 }],
  random: () => ({ min: rarr(rint(4, 7), 1, 9).join(' ') }),
  plain: [
    ['start', 'one pile, three people'],
    ['first', 'everyone takes one letter'],
    ['next', 'done: take the next letter'],
    ['home', 'done, and the pile is empty'],
    ['done', 'all letters are stamped'],
  ],
  play: (t, v) => {
    const a = wholes(v.min, 1, 9, 3, 7)
    const who = ['Mia', 'Ben', 'Lea']
    const P = t.array('pile', a, { label: 'the pile, in minutes', index: false, capacity: a.length, dense: true })
    const G = t.grid('people', [['', '', ''], [0, 0, 0]], { rowLabels: ['now', 'letters'], colLabels: who })
    t.step('start', `${a.length} letters. The number says how long each one takes.`)
    const free = [0, 0, 0]
    const count = [0, 0, 0]
    const take = (i: number) => {
      const m = Number(P.get(0))
      P.remove(0)
      free[i] += m
      G.set(0, i, m)
      G.set(1, i, ++count[i])
      return m
    }
    for (let i = 0; i < 3; i++) {
      take(i)
      G.role(0, i, 'active')
    }
    t.step('first', 'Mia, Ben and Lea each take one from the pile.')
    const busy = new Set([0, 1, 2])
    let last = 0
    while (busy.size) {
      const i = [...busy].sort((x, y) => free[x] - free[y] || x - y)[0]
      for (const x of busy) G.role(0, x, 'active')
      const at = free[i]
      last = at
      if (P.length) {
        const m = take(i)
        G.role(0, i, 'write')
        t.step('next', `Minute ${at}: ${who[i]} is done, and takes the next one: ${m} minute${m === 1 ? '' : 's'}.`)
      } else {
        busy.delete(i)
        G.set(0, i, '')
        G.role(0, i, null)
        t.step('home', `Minute ${at}: ${who[i]} is done, and the pile is empty.`)
      }
    }
    G.clear()
    t.step('done', `All are stamped after ${last} minutes. Letters: ${who.map((w, i) => `${w} ${count[i]}`).join(', ')}. Nobody had to plan that.`)
  },
})

export const stories: Algorithm[] = [plates, shelf, belt, stamps]
