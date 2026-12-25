import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { story } from '../../dsa/story'
import { typed } from '../own'

/* Files, before any code: papers on piles, a list on the fridge, a list read over the phone, a table written as a line. */

const piles = story({
  id: 'pl-py-fil-story-piles',
  title: 'Photos here, letters there',
  blurb: 'Nobody opens the papers. What stands on them is enough.',
  legend: { active: 'in your hand', write: 'grows by one', dim: 'sorted' },
  inputs: [{ name: 'f', label: 'Names', type: 'string', default: 'goa.jpg rent.pdf om.jpg', hint: '2 to 4, like goa.jpg' }],
  random: () => ({ f: ['goa.jpg rent.pdf om.jpg', 'cv.pdf sea.png hill.png', 'a.txt b.txt c.csv d.txt'][rint(0, 2)] }),
  plain: [
    ['start', 'a box of papers'],
    ['cut', 'look behind the last point'],
    ['pile', 'put it on the pile with this name'],
    ['done', 'the box is empty'],
  ],
  play: (t, v) => {
    const f = typed(v.f, /^[a-z]{1,4}\.[a-z]{3}(\s+[a-z]{1,4}\.[a-z]{3}){1,3}$/, 'Type 2 to 4 names like goa.jpg, with spaces.').split(/\s+/)
    const B = t.array('box', f, { label: 'the box', index: false, dense: true })
    const P = t.map('piles', { label: 'papers on each pile' })
    t.step('start', `${f.length} papers. Each has a name, a point, and what kind it is.`)
    f.forEach((x, i) => {
      const [stem, end] = x.split('.')
      P.clear()
      B.clear()
      for (let k = 0; k < i; k++) B.role(k, 'dim')
      B.role(i, 'active')
      t.step('cut', `${x}: its name is “${stem}”, and it is a “${end}”.`)
      B.role(i, 'dim')
      P.add(end).mark(end, 'write')
      t.step('pile', `On the pile “${end}”. ${P.get(end) === 1 ? 'It is the first one there.' : `${P.get(end)} papers now.`}`)
    })
    P.clear()
    t.step('done', `${P.size} pile${P.size === 1 ? '' : 's'}. Not one paper was opened: the name told us everything.`)
  },
})

const fridge = story({
  id: 'pl-py-fil-story-fridge',
  title: 'The list on the fridge',
  blurb: 'Each time you think of something, you go to the fridge. New sheet, or the same one?',
  legend: { write: 'written now', removed: 'thrown away' },
  inputs: [{ name: 'm', label: 'Each time: same or new', type: 'string', default: 'same same new', hint: 'same or new, 1 to 4 times' }],
  random: () => ({ m: Array.from({ length: rint(3, 4) }, () => ['same', 'same', 'new'][rint(0, 2)]).join(' ') }),
  plain: [
    ['start', 'an empty sheet on the fridge'],
    ['throw', 'a new sheet: the old one goes into the bin'],
    ['add', 'write below what is there'],
    ['done', 'what will you buy?'],
  ],
  play: (t, v) => {
    const m = typed(v.m, /^(same|new)(\s+(same|new)){0,3}$/, 'Type same or new, 1 to 4 times, with spaces.').split(/\s+/)
    const WORDS = ['milk', 'rice', 'tea', 'eggs']
    const S = t.array('sheet', [], { label: 'on the sheet', index: false, capacity: 4 })
    t.step('start', 'The sheet is empty.')
    m.forEach((x, i) => {
      S.clear()
      if (x === 'new' && S.length) {
        const gone = S.values().join(', ')
        S.role(0, 'removed')
        t.step('throw', `You take a new sheet. What stood on the old one is lost: ${gone}.`)
        while (S.length) S.remove(0)
        S.clear()
      }
      S.push(WORDS[i])
      S.role(S.length - 1, 'write')
      t.step('add', `You write “${WORDS[i]}”${S.length > 1 ? ' below the last line' : ''}.`)
    })
    S.clear()
    t.step('done', `You buy ${S.values().join(', ')}. You thought of ${m.length} thing${m.length === 1 ? '' : 's'}${S.length < m.length ? `, and ${m.length - S.length} got lost with a sheet` : ', and nothing got lost'}.`)
  },
})

const call = story({
  id: 'pl-py-fil-story-call',
  title: 'A form both sides know',
  blurb: 'You have a card. Your friend far away needs the same card. Only words can travel.',
  legend: { active: 'read out now', write: 'written down now' },
  inputs: [{ name: 'n', label: 'Name', type: 'string', default: 'Asha', hint: 'up to 6 letters' }, { name: 'c', label: 'City', type: 'string', default: 'Pune', hint: 'up to 6 letters' }],
  random: () => ({ n: ['Asha', 'Om', 'Ravi', 'Zoya'][rint(0, 3)], c: ['Pune', 'Goa', 'Delhi'][rint(0, 2)] }),
  plain: [
    ['agree', 'agree first: “label: value”, line by line'],
    ['say', 'turn one entry into a line of text'],
    ['write', 'turn the line back into an entry'],
    ['done', 'both cards say the same'],
  ],
  play: (t, v) => {
    const w = (x: unknown) => typed(x, /^[a-z]{1,6}$/i, 'Type 1 to 6 English letters.')
    const card: [string, string | number][] = [['name', w(v.n)], ['age', 19], ['city', w(v.c)]]
    const A = t.map('yours', { label: 'your card' })
    for (const [k, x] of card) A.set(k, x)
    const W = t.array('line', [''], { label: 'on the way', index: false })
    const B = t.map('theirs', { label: 'your friend’s card' })
    t.step('agree', 'The card itself can’t go through the phone. So you agree on how to say it: the label, a colon, the value.')
    for (const [k, x] of card) {
      A.clear().mark(k, 'active')
      B.clear()
      W.set(0, `${k}: ${x}`)
      t.step('say', `You say “${k}: ${x}”. That is only text now.`)
      A.clear()
      B.set(k, x).mark(k, 'write')
      t.step('write', `Your friend knows the form, and writes ${x} beside “${k}”.`)
    }
    W.set(0, '')
    B.clear()
    t.step('done', 'Two cards that say the same, and only text has travelled. It worked because both knew the form.')
  },
})

const line = story({
  id: 'pl-py-fil-story-line',
  title: 'One row, written as one line',
  blurb: 'Your friend cuts the line at every comma. What if a cell has a comma of its own?',
  legend: { active: 'filled in now', removed: 'in the wrong column' },
  inputs: [{ name: 'c', label: 'City', type: 'string', default: 'Pune, MH', hint: 'with or without a comma' }],
  random: () => ({ c: ['Pune, MH', 'Goa', 'Leh, LA'][rint(0, 2)] }),
  plain: [
    ['say', 'the row as a line, with commas'],
    ['cut', 'cut at each comma, fill the columns'],
    ['wrong', '    one piece too many'],
    ['quote', 'put quotes around the city'],
    ['again', 'cut only outside of the quotes'],
    ['done', 'every value is in its column'],
  ],
  play: (t, v) => {
    const city = typed(v.c, /^[a-z]{1,5}(, ?[a-z]{1,4})?$/i, 'Type a city, or a city and a state like Pune, MH.')
    const G = t.grid('table', [['', '', '', '']], { label: 'your friend’s table', colLabels: ['name', 'city', 'mark', '?'] })
    t.step('say', `The line is: Om,${city},9`)
    const p = ['Om', ...city.split(',').map((x) => x.trim()), '9']
    p.forEach((x, i) => {
      G.set(0, i, x)
      G.clear()
      G.role(0, i, 'active')
      t.step('cut', `Piece ${i + 1} is “${x}”. It goes into column ${i + 1}.`)
    })
    G.clear()
    if (p.length === 3) {
      t.step('done', 'Three pieces for three columns. With this city, cutting at each comma is enough.')
      return
    }
    G.role(0, 2, 'removed')
    t.step('wrong', `${p.length} pieces for 3 columns. The mark is now “${p[2]}”. The comma inside the city was taken for a border.`)
    G.clear()
    for (let i = 0; i < 4; i++) G.set(0, i, '')
    t.step('quote', `So mark what belongs together: Om,"${city}",9`)
    ;['Om', city, '9'].forEach((x, i) => G.set(0, i, x))
    G.role(0, 1, 'active')
    t.step('again', 'Inside the quotes, a comma is just a comma. The city stays in one piece.')
    G.clear()
    t.step('done', 'Three pieces, three columns. The quotes themselves belong to no cell.')
  },
})

export const stories: Algorithm[] = [piles, fridge, call, line]
