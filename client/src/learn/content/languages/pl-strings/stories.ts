import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/*
 * Strings, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const pick = <T,>(xs: T[]) => xs[rint(0, xs.length - 1)]
const letters = (v: unknown, what: string, lo: number, hi: number) => {
  const s = [...String(v ?? '')]
  if (s.length < lo || s.length > hi) throw new Error(`Use ${lo} to ${hi} characters for ${what}.`)
  return s
}
const seen = (c: string) => (c === ' ' ? '␣' : c)

/** A finger along a line: does the word begin here? */
const finger = story({
  id: 'pl-str-story-finger',
  title: 'A finger along the line',
  blurb: 'One question at every letter: does the word begin here?',
  legend: { window: 'held against the word', found: 'here it is' },
  inputs: [
    { name: 'line', label: 'The line (up to 11 characters)', type: 'string', default: 'the cat sat' },
    { name: 'word', label: 'Look for (up to 3)', type: 'string', default: 'at' },
  ],
  random: () => pick([{ line: 'the cat sat', word: 'at' }, { line: 'red bus', word: 'bus' }, { line: 'a big dog', word: 'pig' }]),
  plain: [
    ['start', 'put the finger under the first letter'],
    ['no', 'does the word begin here? no: one letter on'],
    ['yes', 'does the word begin here? yes: stop'],
    ['none', 'too few letters are left: it isn’t there'],
  ],
  play: (t, v) => {
    const line = letters(v.line, 'the line', 1, 11)
    const word = letters(v.word, 'the word', 1, 3)
    const L = t.array('line', line.map(seen), { label: 'the line', dense: true })
    const said = `“${word.join('')}”`
    t.step('start', `Look for ${said}. The finger stands under the first letter.`)
    const last = line.length - word.length
    for (let i = 0; i <= last; i++) {
      const fits = word.every((c, k) => line[i + k] === c)
      L.clear()
      for (let k = 0; k < word.length; k++) L.role(i + k, fits ? 'found' : 'window')
      if (fits) {
        t.step('yes', `Here stands ${said}. ${i} letter${i === 1 ? '' : 's'} came before it, so its place is ${i}. You don’t read on.`, { passed: i })
        return
      }
      t.step('no', `“${line.slice(i, i + word.length).join('')}” is not ${said}. One letter on.`, { passed: i + 1 })
    }
    L.clear()
    t.step('none', last < 0 ? 'The word is longer than the line. It can’t be in there.' : 'Too few letters are left for the word to begin. So it isn’t there, and that is an answer too.', { passed: line.length })
  },
})

/** Two cuts in a copy of the date. */
const stamp = story({
  id: 'pl-str-story-date',
  title: 'Only the month, please',
  blurb: 'Two cuts, each just in front of a letter. The piece is what lies between them.',
  legend: { window: 'the piece' },
  inputs: [num('from', 'One cut in front of', 5, 0, 10), num('to', 'The other cut in front of', 7, 0, 10)],
  random: () => pick([{ from: '5', to: '7' }, { from: '0', to: '4' }, { from: '8', to: '10' }, { from: '2', to: '4' }]),
  plain: [
    ['start', 'the date on the form'],
    ['first', 'make the first cut'],
    ['second', 'make the second cut'],
    ['label', 'put a copy of the piece on the label'],
  ],
  play: (t, v) => {
    // Whichever cut is typed first, the left one is made first.
    const [from, to] = [whole(v.from, 0, 10, 'a cut'), whole(v.to, 0, 10, 'a cut')].sort((a, b) => a - b)
    const date = [...'2026-12-11']
    const F = t.array('form', date, { label: 'on the form', dense: true })
    const P = t.array('label', [], { label: 'on the label', dense: true })
    const where = (n: number) => (n === 10 ? 'behind the last character' : `in front of number ${n}, the “${date[n]}”`)
    t.step('start', 'Ten characters, with the numbers 0 to 9 under them.')
    t.step('first', `The first cut is ${where(from)}.`, { from })
    for (let k = from; k < to; k++) F.role(k, 'window')
    t.step('second', `The second cut is ${where(to)}. ${to === from ? 'That is the same place.' : `Between the cuts: ${to} − ${from} = ${to - from}.`}`, { from, to })
    for (let k = from; k < to; k++) P.push(date[k])
    t.step('label', to === from ? 'Nothing lies between two cuts at the same place. The label stays empty.' : `The label says “${date.slice(from, to).join('')}”. The form still has its whole date.`, { from, to })
  },
})

/** A line that goes into the boxes of a form, one of them empty. */
const form = story({
  id: 'pl-str-story-form',
  title: 'From one line into four boxes',
  blurb: 'Every comma means: on to the next box. An empty place is a box too.',
  legend: { write: 'filled in now', removed: 'in the wrong box' },
  inputs: [
    { name: 'line', label: 'The line, with three commas', type: 'string', default: 'ravi,19,,Pune' },
    num('empty', 'An empty place: 1 = keep it, 0 = leave it out', 1, 0, 1),
  ],
  random: () => ({ line: pick(['ravi,19,,Pune', 'asha,,98450,Goa', ',20,98451,Agra']), empty: String(rint(0, 1)) }),
  plain: [
    ['start', 'four boxes: name, age, phone, town'],
    ['fill', 'write the next piece into the next box'],
    ['gap', 'an empty piece: that box stays empty'],
    ['drop', 'an empty piece, left out: no box is used up'],
    ['done', 'read what the form says'],
  ],
  play: (t, v) => {
    const pieces = String(v.line ?? '').split(',').map((s) => s.trim())
    if (pieces.length !== 4 || pieces.some((s) => s.length > 6)) throw new Error('Use three commas, and at most 6 characters between them.')
    const keep = whole(v.empty, 0, 1, 'a choice') === 1
    const names = ['name', 'age', 'phone', 'town']
    const G = t.grid('form', [names, ['', '', '', '']], { label: 'the form', rowLabels: ['box', 'says'] })
    t.step('start', `The line is ${pieces.join(',')}. Three commas, so four pieces.`)
    let box = 0
    for (const piece of pieces) {
      G.clear()
      if (piece) {
        G.set(1, box, piece)
        G.role(1, box, 'write')
        t.step('fill', `“${piece}” goes into the box for the ${names[box]}.`)
        box++
      } else if (keep) {
        t.step('gap', `Nothing between two commas: the ${names[box]} is not known. The box stays empty.`)
        box++
      } else t.step('drop', 'Nothing between two commas. You leave it out, and take the next piece for the same box.')
    }
    G.clear()
    const hole = pieces.indexOf('')
    const wrong = !keep && hole >= 0 && pieces.slice(hole).some(Boolean)
    if (wrong) for (let c = hole; c < box; c++) if (G.rows[1][c] !== '') { G.role(1, c, 'removed'); break }
    const at = wrong ? G.rows[1].findIndex((x, c) => c >= hole && x !== '') : -1
    t.step('done', wrong ? `The form now says that the ${names[at]} is “${G.rows[1][at]}”. Leaving out the empty piece moved all the others.` : 'Every piece is in its own box. The place in the line says what it means.')
  },
})

/** Work that begins again for every new piece: 0 + 1 + 2 + … */
const again = (s: { id: string; title: string; blurb: string; what: string; label: string; most: string[]; all: string; next: string; first: string; step: (k: number) => string; end: (sum: number, n: number) => string }) =>
  story({
    id: s.id,
    title: s.title,
    blurb: s.blurb,
    legend: { window: 'gone over again', new: 'new' },
    inputs: [num('pieces', s.what, 5, 1, 6)],
    random: () => ({ pieces: String(rint(3, 6)) }),
    plain: [
      ['start', 'nothing is there yet'],
      ['again', s.all],
      ['next', s.next],
      ['done', 'how much was done again and again?'],
    ],
    play: (t, v) => {
      const n = whole(v.pieces, 1, 6)
      const A = t.array('row', [], { label: s.label, index: false })
      let sum = 0
      t.step('start', s.first, { again: 0 })
      for (let k = 0; k < n; k++) {
        A.clear()
        if (k) {
          for (let i = 0; i < k; i++) A.role(i, 'window')
          sum += k
          t.step('again', s.step(k), { again: sum })
          A.clear()
        }
        A.push(s.most[k])
        A.role(k, 'new')
        t.step('next', k ? `Only now comes the new one, number ${k + 1}.` : 'The first one is easy.', { again: sum })
      }
      A.clear()
      t.step('done', s.end(sum, n), { again: sum })
    },
  })

const letter = again({
  id: 'pl-str-story-letter',
  title: 'A fresh sheet for every word',
  blurb: 'For each new word, you copy the whole letter onto a fresh sheet.',
  what: 'Words in the letter',
  label: 'the letter so far',
  most: ['Dear', 'Ravi', 'come', 'home', 'soon', 'Asha'],
  all: 'take a fresh sheet, copy all words so far',
  next: 'write the next word behind them',
  first: 'An empty sheet, and a pencil.',
  step: (k) => `A fresh sheet. First copy ${k === 1 ? 'the word' : `the ${k} words`} you had already.`,
  end: (sum, n) => `${n} word${n === 1 ? '' : 's'} written, and ${sum} copied again. ${n < 3 ? 'With more words, the copying takes over.' : 'On one single sheet you would have copied none.'}`,
})

const road = again({
  id: 'pl-str-story-road',
  title: 'The paint can at the start of the road',
  blurb: 'For every stroke, you walk back to the can and out again.',
  what: 'Strokes to paint',
  label: 'the line on the road',
  most: ['—', '—', '—', '—', '—', '—'],
  all: 'walk past all the strokes, from the can to the end',
  next: 'paint the next stroke there',
  first: 'The can stands at the start of the road.',
  step: (k) => `Back at the can. Walk past ${k === 1 ? 'the first stroke' : `all ${k} strokes`} to find the end.`,
  end: (sum, n) => `${n} stroke${n === 1 ? '' : 's'} painted, and ${sum} walked past. ${n < 3 ? 'With more strokes, the walking takes over.' : 'Carry the can along, and you walk past none.'}`,
})

/** Hearing a price digit by digit. */
const price = story({
  id: 'pl-str-story-price',
  title: 'A price, read out digit by digit',
  blurb: 'You never know whether another digit comes. So what you have must always be right so far.',
  legend: { active: 'heard now', dim: 'not heard yet' },
  inputs: [num('price', 'The price on the tag', 407, 1, 9999)],
  random: () => ({ price: String(pick([407, 25, 1300, 860, 7])) }),
  plain: [
    ['start', 'nothing heard yet: 0'],
    ['ten', 'another digit: what you had is worth ten times as much'],
    ['add', 'add the new digit'],
    ['done', 'silence: that was the price'],
  ],
  play: (t, v) => {
    const digits = [...String(whole(v.price, 1, 9999, 'a price'))].map(Number)
    const D = t.array('tag', digits, { label: 'on the tag', index: false })
    const H = t.array('head', [0], { label: 'in your head', index: false })
    digits.forEach((_, k) => D.role(k, 'dim'))
    let n = 0
    t.step('start', 'You can’t see the tag. In your head there is 0.', { price: n })
    digits.forEach((d, k) => {
      if (k) D.role(k - 1, null)
      D.role(k, 'active')
      const was = n
      n *= 10
      H.set(0, n)
      t.step('ten', was ? `Another digit: “${d}”. So ${was} was not the end. It moves one place left and becomes ${n}.` : `“${d}”. ${k ? 'Ten times nothing is still nothing.' : 'It is the first, so there is nothing to move yet.'}`, { price: n })
      n += d
      H.set(0, n)
      t.step('add', `Add the ${d}: ${n}. If it ended here, that would be the price.`, { price: n })
    })
    D.clear()
    t.step('done', `No more digits. The price is ${n}, and now you can calculate with it.`, { price: n })
  },
})

export const stories: Algorithm[] = [finger, stamp, form, letter, road, price]
