import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { story, whole, wholes } from '../../dsa/story'

/*
 * Maps and sets, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const pick = <T,>(xs: T[]) => xs[rint(0, xs.length - 1)]
const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)

const PUPILS = ['asha', 'amit', 'bina', 'dev', 'esha', 'eli']
/** A wall of boxes: the name itself says which box. */
const office = story({
  id: 'pl-map-story-office',
  title: 'Which box is it in?',
  blurb: 'The first letter of a name leads to the box. The other boxes stay shut.',
  legend: { window: 'the open box', compare: 'someone else', pick: 'this is the one', dim: 'never opened' },
  inputs: [{ name: 'who', label: 'Whose letter? (a name from a to e)', type: 'string', default: 'amit' }],
  random: () => ({ who: pick([...PUPILS, 'bob', 'carl']) }),
  plain: [
    ['start', 'a box for each first letter'],
    ['box', 'the first letter says which box'],
    ['other', 'compare the name: not this one'],
    ['found', 'compare the name: this is it'],
    ['none', 'no more in the box: none'],
  ],
  play: (t, v) => {
    const who = String(v.who ?? '').trim().toLowerCase()
    if (!/^[a-e][a-z]{1,5}$/.test(who)) throw new Error('Use a name of 2 to 6 letters that begins with a, b, c, d or e.')
    const boxes = [...'abcde'].map((l) => PUPILS.filter((p) => p[0] === l))
    const G = t.grid('wall', [0, 1].map((k) => boxes.map((b) => b[k] ?? '')), { label: 'the wall of boxes', colLabels: [...'abcde'], dense: true })
    t.step('start', `Six letters lie in five boxes. Someone asks: is there one for ${who}?`)
    const b = who.charCodeAt(0) - 97
    for (let k = 0; k < 2; k++) for (let box = 0; box < 5; box++) G.role(k, box, box === b ? 'window' : 'dim')
    t.step('box', `${who} begins with ${who[0]}. So open box ${who[0]}, and no other.`)
    for (let c = 0; c < boxes[b].length; c++) {
      const here = boxes[b][c]
      G.role(c, b, here === who ? 'pick' : 'compare')
      if (here === who) {
        t.step('found', `${here}: this is the one. ${c ? 'Two names shared the box, so you compared two' : 'You compared one name'}, not six.`)
        return
      }
      t.step('other', `${here} begins with ${who[0]} too, but isn’t ${who}.`)
      G.role(c, b, 'window')
    }
    t.step('none', `Nothing ${boxes[b].length ? 'more ' : ''}in box ${who[0]}. If there were a letter for ${who}, it could only be here. So there is none.`)
  },
})

/** A sheet with every house number once: a stamp means "was here". */
const guests = story({
  id: 'pl-set-story-guests',
  title: 'How many different houses?',
  blurb: 'One place for each house. Look there first, then stamp it.',
  legend: { active: 'the visitor now', new: 'the first from this house', found: 'stamped already' },
  inputs: [{ name: 'visitors', label: 'House numbers of the visitors (2 to 7, from 1 to 6)', type: 'array', default: '3 1 3 2 1', maxLen: 7 }],
  random: () => ({ visitors: rarr(rint(4, 7), 1, 6).join(' ') }),
  plain: [
    ['start', 'a sheet: a place for each house'],
    ['new', 'no stamp: stamp it, one more'],
    ['again', 'a stamp: it was here before'],
    ['done', 'how many have a stamp?'],
  ],
  play: (t, v) => {
    const xs = wholes(v.visitors, 1, 6, 2, 7)
    const V = t.array('visitors', xs, { label: 'the visitors', index: false, dense: true })
    const S = t.grid('sheet', [[1, 2, 3, 4, 5, 6], ['', '', '', '', '', '']], { label: 'houses, and a stamp under each', dense: true })
    let houses = 0
    t.step('start', `${xs.length} visitors, and no stamp yet.`)
    xs.forEach((x, k) => {
      V.clear()
      S.clear()
      V.role(k, 'active')
      const was = S.rows[1][x - 1] !== ''
      if (!was) {
        S.set(1, x - 1, '✓')
        houses++
      }
      S.role(1, x - 1, was ? 'found' : 'new')
      t.step(was ? 'again' : 'new', was ? `House ${x}: there is a stamp already. The number of houses stays ${houses}.` : `House ${x}: no stamp yet, so this is the first from there. Stamp it.`)
    })
    V.clear()
    S.clear()
    t.step('done', `${xs.length} visitors, ${houses} different house${houses === 1 ? '' : 's'}. For each visitor you looked at one place, never back through the list.`)
  },
})

/** A message in signs, and a sheet with marks. */
const signs = story({
  id: 'pl-map-story-signs',
  title: 'Marks beside the signs',
  blurb: 'Nobody told you which signs there are. The sheet grows by itself.',
  legend: { active: 'the sign now', new: 'a new place on the sheet', write: 'one mark more', pick: 'comes most often' },
  inputs: [{ name: 'message', label: 'The message (3 to 9 signs: letters stand for the figures)', type: 'string', default: 'kmkpkm' }],
  random: () => ({ message: pick(['kmkpkm', 'zzxyzx', 'abcab', 'ttt']) }),
  plain: [
    ['start', 'an empty sheet'],
    ['new', 'a new sign: new place, one mark'],
    ['more', 'a known sign: one mark more'],
    ['done', 'which has the most marks?'],
  ],
  play: (t, v) => {
    const xs = [...String(v.message ?? '').trim().toLowerCase()]
    if (xs.length < 3 || xs.length > 9 || xs.some((c) => !/[a-z]/.test(c)) || new Set(xs).size > 6) throw new Error('Use 3 to 9 letters, at most 6 different ones.')
    const M = t.array('message', xs, { label: 'the message', index: false, dense: true })
    const S = t.grid('sheet', [0, 1].map(() => ['', '', '', '', '', '']), { label: 'your sheet: a sign, and its marks', dense: true })
    const marks = new Map<string, number>()
    t.step('start', `${xs.length} signs. You don’t know yet how many different ones.`)
    xs.forEach((c, k) => {
      M.clear()
      S.clear()
      M.role(k, 'active')
      const known = marks.has(c)
      marks.set(c, (marks.get(c) ?? 0) + 1)
      const at = [...marks.keys()].indexOf(c)
      S.set(0, at, c)
      S.set(1, at, marks.get(c)!)
      S.role(1, at, known ? 'write' : 'new')
      t.step(known ? 'more' : 'new', known ? `${c} again. Go to its place: that makes ${marks.get(c)}.` : `${c} is new. Begin a place for it, with one mark.`)
    })
    M.clear()
    S.clear()
    const most = Math.max(...marks.values())
    const winners = [...marks.keys()].filter((c) => marks.get(c) === most)
    const even = winners.length > 1
    if (!even) S.role(1, [...marks.keys()].indexOf(winners[0]), 'pick')
    t.step('done', even ? `One walk through the message, and all the counts are there. More than one sign came ${times(most)}.` : `One walk through the message. ${winners[0]} came most often: ${times(most)}. In English, that may well be an e.`)
  },
})

/** The list on the classroom door. */
const door = story({
  id: 'pl-map-story-door',
  title: 'The list on the door',
  blurb: 'The sheets lie as they came. On the door, the names must go from a to z.',
  legend: { active: 'the first in the alphabet', done: 'on the door' },
  inputs: [{ name: 'names', label: 'Names, as they came (2 to 5)', type: 'string', default: 'ravi asha meena' }],
  random: () => ({ names: pick(['ravi asha meena', 'zoya dev amit tom', 'esha bina']) }),
  plain: [
    ['start', 'the sheets, as they came'],
    ['take', 'hang up the first from a to z'],
    ['done', 'done: anyone can find a name'],
  ],
  play: (t, v) => {
    const names = [...new Set(String(v.names ?? '').toLowerCase().split(/[\s,]+/).filter(Boolean))]
    if (names.length < 2 || names.length > 5 || names.some((w) => !/^[a-z]{1,6}$/.test(w))) throw new Error('Use 2 to 5 different names of up to 6 letters.')
    names.forEach((w, k) => (names[k] = w[0].toUpperCase() + w.slice(1)))
    const T = t.array('table', names, { label: 'on the table', index: false })
    const D = t.array('door', [], { label: 'on the door', index: false })
    t.step('start', `${names.join(', ')}. Where would you look for ${names[names.length - 1]}? You would have to read them all.`)
    const left = [...names]
    while (left.length) {
      const next = [...left].sort()[0]
      const i = left.indexOf(next)
      left.splice(i, 1)
      T.clear()
      T.remove(i)
      D.clear()
      D.push(next)
      for (let k = 0; k < D.length - 1; k++) D.role(k, 'done')
      D.role(D.length - 1, 'active')
      t.step('take', left.length ? `${next} comes before ${left.join(' and ')}. It goes up next.` : `Only ${next} is left. It goes up last.`)
    }
    D.clear()
    t.step('done', 'The door is in order. The sheets came in any order at all: sorting made the difference, not luck.')
  },
})

/** Labels made of one sum, or of both numbers. */
const board = story({
  id: 'pl-map-story-board',
  title: 'What stands on the label?',
  blurb: 'One piece on a board, and a label that says where. Can someone else read it?',
  legend: { pick: 'the piece', window: 'also fits the label', active: 'the place someone asks about' },
  inputs: [
    { name: 'piece', label: 'Row and column of the piece (0 to 2)', type: 'string', default: '0 1' },
    { name: 'asked', label: 'Row and column someone asks about (0 to 2)', type: 'string', default: '1 0' },
  ],
  random: () => ({ piece: `${rint(0, 2)} ${rint(0, 2)}`, asked: `${rint(0, 2)} ${rint(0, 2)}` }),
  plain: [
    ['start', 'a board, and one piece on it'],
    ['sum', 'the label says row + column'],
    ['wrong', 'someone asks: does it fit?'],
    ['both', 'the label says row and column'],
    ['right', 'someone asks again'],
  ],
  play: (t, v) => {
    const place = (x: unknown, what: string) => {
      const p = String(x ?? '').split(/[\s,]+/).filter(Boolean)
      if (p.length !== 2) throw new Error(`Use two numbers for ${what}: a row and a column.`)
      return p.map((n) => whole(n, 0, 2, 'a row or column'))
    }
    const [r, c] = place(v.piece, 'the piece')
    const [r2, c2] = place(v.asked, 'the question')
    const same = r === r2 && c === c2
    const G = t.grid('board', [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === r && j === c ? 'X' : ''))), { label: 'the board', rowLabels: ['0', '1', '2'], colLabels: ['0', '1', '2'], dense: true })
    const L = t.array('label', ['?'], { label: 'the label', index: false })
    G.role(r, c, 'pick')
    t.step('start', `The X stands in row ${r}, column ${c}. Write a label, so that others know where.`)
    L.set(0, r + c)
    let fits = 0
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i + j === r + c) {
      fits++
      if (i !== r || j !== c) G.role(i, j, 'window')
    }
    t.step('sum', `A label with the sum: ${r} + ${c} = ${r + c}. ${fits === 1 ? 'Only one place has this sum, by luck.' : `But ${fits} places have this sum.`}`)
    G.clear()
    G.role(r2, c2, 'active')
    const fooled = !same && r2 + c2 === r + c
    t.step('wrong', `Is the X in row ${r2}, column ${c2}? ${r2} + ${c2} = ${r2 + c2}. ${fooled ? 'The label says yes, and that is wrong.' : same ? 'The label says yes. This time it is true.' : 'The label says no. It was lucky this time.'}`)
    G.clear()
    G.role(r, c, 'pick')
    L.set(0, `${r}, ${c}`)
    t.step('both', `A label with both numbers: ${r}, ${c}. Exactly one place on the board fits it.`)
    G.clear()
    G.role(r2, c2, same ? 'pick' : 'active')
    t.step('right', same ? `Row ${r2}, column ${c2}? Both numbers agree. Yes.` : `Row ${r2}, column ${c2}? ${r2 !== r && c2 !== c ? 'Neither number agrees' : `The ${r2 !== r ? 'row' : 'column'} doesn’t agree`}. No, and that is always right.`)
  },
})

export const stories: Algorithm[] = [office, guests, signs, door, board]
