import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/*
 * Patterns, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const blank = (rows: number, cols: number) => Array.from({ length: rows }, () => Array<string | number>(cols).fill(''))

const floor = story({
  id: 'pl-pat-story-floor',
  title: 'Laying a floor',
  blurb: 'Tile beside tile until the row is full. Then down, and back to the left wall.',
  legend: { write: 'just laid', done: 'laid before' },
  inputs: [num('rows', 'Rows', 3, 1, 4), num('tiles', 'Tiles in a row', 4, 1, 6)],
  random: () => ({ rows: String(rint(2, 4)), tiles: String(rint(2, 6)) }),
  plain: [
    ['start', 'kneel at the left wall, in row 1'],
    ['tile', 'lay a tile beside the last one'],
    ['row', 'the next row: the same work again'],
    ['down', 'the row is full: move down, go left'],
    ['done', 'no row left: the floor is finished'],
  ],
  play: (t, v) => {
    const rows = whole(v.rows, 1, 4, 'a number of rows')
    const tiles = whole(v.tiles, 1, 6, 'a number of tiles')
    const G = t.grid('floor', blank(rows, tiles), { label: 'the floor', rowLabels: Array.from({ length: rows }, (_, i) => `row ${i + 1}`), dense: true })
    t.step('start', `The floor takes ${rows} row${rows === 1 ? '' : 's'} of ${tiles}. You kneel at the left wall.`)
    for (let r = 0; r < rows; r++) {
      const before = () => {
        G.clear()
        for (let y = 0; y < r; y++) for (let x = 0; x < tiles; x++) G.role(y, x, 'done')
      }
      if (!r)
        for (let c = 0; c < tiles; c++) {
          G.set(0, c, '■')
          G.clear().role(0, c, 'write')
          t.step('tile', `Tile ${c + 1} of row 1.${c === tiles - 1 ? ' Now the row is full.' : ''}`)
        }
      else {
        before()
        for (let c = 0; c < tiles; c++) {
          G.set(r, c, '■')
          G.role(r, c, 'write')
        }
        t.step('row', `Row ${r + 1}: again ${tiles} tile${tiles === 1 ? '' : 's'}, from the left wall. Exactly the work of row 1.`)
      }
      if (r < rows - 1) t.step('down', `Only now move down, to row ${r + 2}, and count the tiles from 1 again.`)
    }
    G.clear()
    t.step('done', `${rows} × ${tiles} is ${rows * tiles} tiles. To tell someone else, you need two sentences: one about tiles, one about rows.`)
  },
})

const chairs = story({
  id: 'pl-pat-story-chairs',
  title: 'Chairs for a photo',
  blurb: 'The number of the row is all you have to know.',
  legend: { write: 'put there now', done: 'put there before' },
  inputs: [num('rows', 'Rows', 4, 1, 6)],
  random: () => ({ rows: String(rint(2, 6)) }),
  plain: [
    ['start', 'walk to the first row'],
    ['row', 'which row is this? put as many chairs'],
    ['done', 'one rule for every row'],
    ['far', 'and it answers for a row you can’t see'],
  ],
  play: (t, v) => {
    const rows = whole(v.rows, 1, 6, 'a number of rows')
    const G = t.grid('chairs', blank(rows, rows), { label: 'the chairs', rowLabels: Array.from({ length: rows }, (_, i) => `row ${i + 1}`), dense: true })
    t.step('start', 'The first row gets one chair, and each row behind it one more.')
    for (let r = 0; r < rows; r++) {
      G.clear()
      for (let y = 0; y < r; y++) for (let x = 0; x <= y; x++) G.role(y, x, 'done')
      for (let x = 0; x <= r; x++) {
        G.set(r, x, '■')
        G.role(r, x, 'write')
      }
      t.step('row', `This is row ${r + 1}, so ${r + 1} chair${r ? 's' : ''}. No need to look at the row before.`)
    }
    G.clear()
    t.step('done', `${rows} row${rows === 1 ? '' : 's'}, and one sentence for all of them: “as many chairs as the number of the row”.`)
    t.step('far', 'How many in row 20? Twenty. You know it without building the nineteen others.')
  },
})

const LINES = ['TEA', 'HOUSE', 'WELCOME', 'I']
const title = story({
  id: 'pl-pat-story-title',
  title: 'A title in the middle of the page',
  blurb: 'The typewriter always starts at the left edge. The space key takes it to the middle.',
  legend: { window: 'the space key', write: 'letters', done: 'typed before' },
  inputs: [num('width', 'Squares in a line', 9, 7, 11)],
  random: () => ({ width: String([7, 9, 11][rint(0, 2)]) }),
  plain: [
    ['start', 'the page is some squares wide'],
    ['space', 'free squares, halved: press space so often'],
    ['word', 'then type the word'],
    ['done', 'nothing has to be typed behind it'],
  ],
  play: (t, v) => {
    const width = whole(v.width, 7, 11, 'a width')
    if (width % 2 === 0) throw new Error('Use an odd width: 7, 9 or 11. Then every word has a middle.')
    const words = [LINES[3], LINES[0], LINES[1], LINES[2]]
    const G = t.grid('page', blank(4, width), { label: 'the page', dense: true })
    t.step('start', `A line has ${width} squares, and every new line begins at the left edge.`)
    words.forEach((w, r) => {
      const free = (width - w.length) / 2
      G.clear()
      for (let y = 0; y < r; y++) for (let x = 0; x < width; x++) if (/[A-Z]/.test(String(G.rows[y][x]))) G.role(y, x, 'done')
      for (let x = 0; x < free; x++) {
        G.set(r, x, '·')
        G.role(r, x, 'window')
      }
      t.step('space', free ? `“${w}” has ${w.length} letter${w.length === 1 ? '' : 's'}, so ${width - w.length} squares stay free. Half of them go in front: ${free}.` : `“${w}” fills the whole line. No space at all.`)
      for (let x = 0; x < free; x++) G.role(r, x, null)
      ;[...w].forEach((ch, k) => (G.set(r, free + k, ch), G.role(r, free + k, 'write')))
      t.step('word', `Now the word itself.${r ? ' Two letters more than above, so one space less.' : ''}`)
    })
    G.clear()
    t.step('done', 'Every line was two numbers: so many spaces, so many letters. The shape in the middle came by itself.')
  },
})

const table = story({
  id: 'pl-pat-story-table',
  title: 'A times table for the wall',
  blurb: 'Every square knows its row and its column. That is enough to know its number.',
  legend: { active: 'row and column', write: 'written now', done: 'written before' },
  inputs: [num('n', 'The table goes up to', 4, 2, 5)],
  random: () => ({ n: String(rint(3, 5)) }),
  plain: [
    ['start', 'an empty table, only its edges are named'],
    ['cell', 'one square: its row times its column'],
    ['row', 'the next row in the same way'],
    ['wide', 'the longest number decides the width'],
    ['done', 'no number was looked up'],
  ],
  play: (t, v) => {
    const n = whole(v.n, 2, 5, 'a number')
    const names = Array.from({ length: n }, (_, i) => String(i + 1))
    const G = t.grid('table', blank(n, n), { rowLabels: names, colLabels: names, dense: true })
    t.step('start', `${n} rows and ${n} columns, so ${n * n} empty squares.`)
    for (let c = 1; c <= n; c++) {
      G.set(0, c - 1, c)
      G.clear().role(0, c - 1, 'write')
      if (c <= 2) t.step('cell', `Row 1, column ${c}: 1 × ${c} is ${c}.`)
    }
    if (n > 2) {
      G.clear()
      for (let c = 2; c < n; c++) G.role(0, c, 'write')
      t.step('cell', 'Go on to the end of the row. The row stays 1, and only the column changes.')
    }
    for (let r = 2; r <= n; r++) {
      G.clear()
      for (let y = 0; y < r - 1; y++) for (let x = 0; x < n; x++) G.role(y, x, 'done')
      for (let c = 1; c <= n; c++) {
        G.set(r - 1, c - 1, r * c)
        G.role(r - 1, c - 1, 'write')
      }
      t.step('row', `Row ${r}: ${names.map((c) => r * Number(c)).join(', ')}. The columns begin at 1 again.`)
    }
    G.clear().role(n - 1, n - 1, 'active')
    t.step('wide', n > 3 ? `${n * n} is the longest number, with two digits. So every square is two digits wide, and the columns stand straight.` : `The longest number is ${n * n}, one digit. In a larger table it is longer, and every square has to be as wide as that.`)
    G.clear()
    t.step('done', 'Each number came from the place where it stands. There was no list to copy, so there was no slip.')
  },
})

const frame = story({
  id: 'pl-pat-story-frame',
  title: 'Wood around the edge',
  blurb: 'Walk over every square and ask the same question: am I on the edge?',
  legend: { active: 'you stand here', write: 'wood', done: 'done before' },
  inputs: [num('size', 'Squares on each side', 4, 2, 5)],
  random: () => ({ size: String(rint(3, 5)) }),
  plain: [
    ['start', 'begin at the top left'],
    ['top', 'the first row: all of it is edge'],
    ['side', 'first or last in the row: edge, so wood'],
    ['inside', 'neither: leave it empty, but step over it'],
    ['bottom', 'the last row: all of it is edge'],
    ['done', 'one question made the frame'],
  ],
  play: (t, v) => {
    const n = whole(v.size, 2, 5, 'a size')
    const G = t.grid('frame', blank(n, n), { label: 'the picture', dense: true })
    const old = () => {
      G.clear()
      G.rows.forEach((row, y) => row.forEach((x, c) => x === '■' && G.role(y, c, 'done')))
    }
    t.step('start', `${n} by ${n} squares. You will step on every one of them, also on those that stay empty.`)
    for (let r = 0; r < n; r++) {
      old()
      if (r === 0 || r === n - 1) {
        for (let c = 0; c < n; c++) {
          G.set(r, c, '■')
          G.role(r, c, 'write')
        }
        t.step(r ? 'bottom' : 'top', r ? 'The last row is edge all along: wood on every square.' : 'The first row is edge all along: wood on every square.')
        continue
      }
      if (r > 1) {
        G.set(r, 0, '■')
        G.set(r, n - 1, '■')
        G.role(r, 0, 'write').role(r, n - 1, 'write')
        t.step('side', `Row ${r + 1} goes the same way: wood at both ends, nothing between them.`)
        continue
      }
      for (let c = 0; c < n; c++) {
        old()
        if (c === 0 || c === n - 1) {
          G.set(r, c, '■')
          G.role(r, c, 'write')
          t.step('side', `Row 2, ${c ? 'last' : 'first'} square: on the edge? Yes. Wood.`)
        } else {
          G.role(r, c, 'active')
          t.step('inside', `Row 2, square ${c + 1}: on the edge? No. It stays empty, and you step on.`)
        }
      }
    }
    old()
    const wood = n * n - (n - 2) * (n - 2)
    t.step('done', `${wood} squares of wood, ${n * n - wood} empty. Ask another question on the same walk, and you get another shape.`)
  },
})

export const stories: Algorithm[] = [floor, chairs, title, table, frame]
