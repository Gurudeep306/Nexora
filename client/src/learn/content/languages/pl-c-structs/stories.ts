import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { num, story, whole, wholes } from '../../dsa/story'

/* Structs in memory, before any code: the everyday problem, played out. */

/** layout: boxes on a shelf, packed twice. */
const shelf = story({
  id: 'pl-c-str-story-shelf',
  title: 'The same boxes, packed twice',
  blurb: 'A large box is 4 hands wide and must begin on a mark. A tin is 1 hand wide and goes anywhere.',
  legend: { active: 'put down now', dim: 'empty, nothing fits' },
  inputs: [{ name: 'w', label: 'Widths in this order, 1 or 4 (2 to 4 numbers)', type: 'array', default: '1 4 1', maxLen: 4 }],
  random: () => ({ w: [['1', '4', '1'], ['1', '4', '1', '4'], ['4', '1', '1'], ['1', '1', '4']][rint(0, 3)].join(' ') }),
  plain: [
    ['start', 'an empty shelf, a mark every 4 hands'],
    ['tin', 'a tin: put it in the next free place'],
    ['box', 'a large box: go on to the next mark'],
    ['count', 'count the marked parts you need'],
    ['again', 'take all off, and begin with the large ones'],
  ],
  play: (t, v) => {
    const w = wholes(v.w, 1, 4, 2, 4)
    if (w.some((x) => x !== 1 && x !== 4)) throw new Error('Use only the widths 1 and 4.')
    const G = t.grid('shelf', Array.from({ length: 4 }, () => ['', '', '', '']), { label: 'the shelf, 4 hands from mark to mark', rowLabels: ['mark 1', 'mark 2', 'mark 3', 'mark 4'] })
    const pack = (list: number[]) => {
      let at = 0
      for (const x of list) {
        const from = x === 4 ? Math.ceil(at / 4) * 4 : at
        G.clear()
        for (let k = at; k < from; k++) {
          G.set(k >> 2, k & 3, '·')
          G.role(k >> 2, k & 3, 'dim')
        }
        for (let k = from; k < from + x; k++) {
          G.set(k >> 2, k & 3, x === 4 ? 'box' : 'tin')
          G.role(k >> 2, k & 3, 'active')
        }
        const hole = from - at
        t.step(x === 4 ? 'box' : 'tin', x === 1 ? 'A tin fits into the next free hand.' : hole ? `The large box must begin on a mark. ${hole === 1 ? 'One hand stays' : `${hole} hands stay`} empty before it.` : 'The large box begins on a mark, right here. No gap.')
        at = from + x
      }
      G.clear()
      return Math.ceil(at / 4)
    }
    t.step('start', `${w.length} things to put on the shelf, in the order you got them.`)
    const first = pack(w)
    t.step('count', `This order takes ${first === 1 ? 'one part' : `${first} parts`} of the shelf.`)
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) G.set(r, c, '')
    t.step('again', 'Take everything off. The same things once more, but the large ones first.')
    const second = pack([...w].sort((a, b) => b - a))
    t.step('count', second < first ? `Only ${second === 1 ? 'one part' : `${second} parts`} now. Nothing was thrown away except the gaps.` : `${second === 1 ? 'One part' : `${second} parts`} again. This time the first order was just as good.`)
  },
})

const WHO = ['Asha', 'Ravi', 'Meena', 'Om']
/** array: names on one pile, marks on another. */
const piles = story({
  id: 'pl-c-str-story-piles',
  title: 'Two piles that belong together',
  blurb: 'Names on one pile, marks on another. Then somebody sorts only the marks.',
  legend: { done: 'still right', removed: 'wrong person' },
  inputs: [{ name: 'm', label: 'Marks of Asha, Ravi, Meena … (2 to 4 numbers)', type: 'array', default: '64 91 78', maxLen: 4 }],
  random: () => ({ m: rarr(rint(3, 4), 30, 99).join(' ') }),
  plain: [
    ['start', 'two piles, in the same order'],
    ['sort', 'sort the marks, forget the names'],
    ['check', 'look who has whose marks'],
    ['staple', 'staple each name to its marks'],
    ['done', 'sort the stapled sheets'],
  ],
  play: (t, v) => {
    const m = wholes(v.m, 0, 100, 2, 4)
    const who = WHO.slice(0, m.length)
    const G = t.grid('g', m.map((x, i) => [who[i], x]), { colLabels: ['name', 'marks'], label: 'the two piles, side by side' })
    t.step('start', 'Sheet number 2 of one pile belongs to sheet number 2 of the other. Only the order says so.')
    const high = [...m].sort((a, b) => b - a)
    high.forEach((x, i) => G.set(i, 1, x))
    t.step('sort', 'Someone wants the best marks on top, and sorts that pile. Nobody touches the names.')
    let wrong = 0
    m.forEach((x, i) => {
      const ok = high[i] === x
      if (!ok) wrong++
      G.role(i, 1, ok ? 'done' : 'removed')
    })
    t.step('check', wrong ? `${wrong} students now have the marks of somebody else. Nothing on the sheets shows it.` : 'Good luck: the marks were in that order already. Next month they may not be.')
    G.clear()
    m.forEach((x, i) => G.set(i, 1, x))
    t.step('staple', 'Once more from the start. This time each name is stapled to its marks: one sheet for one student.')
    m.map((x, i) => [who[i], x] as const).sort((a, b) => b[1] - a[1]).forEach(([n, x], i) => {
      G.set(i, 0, n)
      G.set(i, 1, x)
    })
    t.step('done', 'Now sort. Whatever moves, moves as a whole, and nobody can lose their marks.')
  },
})

/** copy: two letters, one red folder. */
const letter = story({
  id: 'pl-c-str-story-letter',
  title: 'Two letters and one red folder',
  blurb: 'A photocopy copies what stands on the paper. The folder stays where it is.',
  legend: { active: 'copied now', write: 'changed now' },
  inputs: [num('photos', 'Photos in the folder', 3, 1, 9)],
  random: () => ({ photos: String(rint(1, 9)) }),
  plain: [
    ['start', 'a letter that names a folder'],
    ['copy', 'photocopy the letter'],
    ['write', 'write on the copy'],
    ['folder', 'take a photo out of the folder'],
    ['own', 'fill a second folder for the copy'],
  ],
  play: (t, v) => {
    const n = whole(v.photos, 1, 9, 'a number of photos')
    const S = t.calls('s')
    S.object('a', 'the letter', { date: '1 May', photos: '' }).object('red', 'red folder', [`${n} photos`]).far('red').aim('a', 'photos', 'red', null)
    t.step('start', `The date stands in the letter. For the photos it only says where to look: in the red folder.`)
    S.object('b', 'the copy', { date: '1 May', photos: '' }).aim('b', 'photos', 'red', 'active')
    t.step('copy', 'The copy has the same words. So it leads to the same folder.')
    S.clear().put('b', 'date', '2 May')
    t.step('write', 'Change the date on the copy. The first letter still says 1 May.')
    const left = n - 1 === 1 ? '1 photo' : `${n - 1} photos`
    S.clear().put('red', 0, left)
    t.step('folder', `Now somebody with the copy takes a photo out. Whoever reads the first letter finds only ${left} as well.`)
    S.clear().object('blue', 'blue folder', [left]).far('blue').aim('b', 'photos', 'blue')
    t.step('own', 'To be free of each other, the copy needs a folder of its own, and must name that one.')
  },
})

/** pass: a photocopy of the form, or the way to the form. */
const form = story({
  id: 'pl-c-str-story-form',
  title: 'Sign the form, or a copy of it',
  blurb: 'The office needs your signature on the form in its drawer.',
  legend: { active: 'in your hand', write: 'signed', removed: 'still not signed' },
  inputs: [num('way', '0 they send a copy, 1 they send the address', 0, 0, 1)],
  random: () => ({ way: String(rint(0, 1)) }),
  plain: [
    ['start', 'the form lies in the drawer'],
    ['copy', 'they send you a photocopy'],
    ['go', 'or: they tell you where it lies'],
    ['sign', 'you sign what is in front of you'],
    ['look', 'the office opens the drawer'],
  ],
  play: (t, v) => {
    const way = whole(v.way, 0, 1, 'a way')
    const D = t.array('drawer', ['not signed'], { label: 'the form, in the drawer', index: false })
    const Y = t.array('you', [''], { label: 'what they sent you', index: false })
    t.step('start', 'The form lies in the office, and it is not signed.')
    if (!way) {
      Y.set(0, 'not signed')
      Y.role(0, 'active')
      t.step('copy', 'They send you a photocopy. It looks just like the form.')
      Y.clear()
      Y.set(0, 'signed')
      Y.role(0, 'write')
      t.step('sign', 'You sign the sheet in front of you. A fine signature, on the copy.')
      Y.clear()
      D.role(0, 'removed')
      t.step('look', 'The office opens the drawer. The form there is not signed, and never will be this way.')
    } else {
      Y.set(0, 'drawer 12')
      Y.role(0, 'active')
      t.step('go', 'They send you a slip: “It is in drawer 12.” No form, just the place.')
      Y.clear()
      D.set(0, 'signed')
      D.role(0, 'write')
      t.step('sign', 'You go there, and sign the form itself.')
      D.clear()
      t.step('look', 'The office opens the drawer, and the form is signed. A small slip did what a full copy could not.')
    }
  },
})

/** bits: how many switches are enough? */
const switches = story({
  id: 'pl-c-str-story-switches',
  title: 'How many switches are enough?',
  blurb: 'Each switch is on or off. With several of them you can show many different signs.',
  legend: { active: 'added now', done: 'there already' },
  inputs: [num('n', 'Things to tell apart', 12, 2, 40)],
  random: () => ({ n: String([4, 7, 12, 24, 31][rint(0, 4)]) }),
  plain: [
    ['one', 'one switch: on or off, two signs'],
    ['more', 'too few signs: add a switch, twice as many'],
    ['done', 'enough signs: that many switches it takes'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 2, 40, 'a number of things')
    const S = t.array('signs', [2], { label: 'signs you can show with 1, 2, 3 … switches', index: false })
    let k = 1
    let signs = 2
    S.role(0, 'active')
    t.step('one', `You want ${n} different signs. One switch gives two: on, and off.`, { switches: k })
    while (signs < n) {
      signs *= 2
      k++
      S.push(signs)
      S.clear()
      for (let i = 0; i < k - 1; i++) S.role(i, 'done')
      S.role(k - 1, 'active')
      t.step('more', `${signs / 2} is less than ${n}. One more switch: every old sign now comes in two kinds, so ${signs}.`, { switches: k })
    }
    S.clear()
    t.step('done', `${signs} is enough for ${n}. ${k === 1 ? 'One switch does' : `${k} switches do`} it${signs > n ? `, and ${signs - n === 1 ? 'one sign is' : `${signs - n} signs are`} never used` : ', and not one sign is left over'}.`, { switches: k })
  },
})

export const stories: Algorithm[] = [shelf, piles, letter, form, switches]
