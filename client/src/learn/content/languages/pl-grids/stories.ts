import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../../dsa/story'

/*
 * Grids, before any code: the everyday problem of each page, played out.
 * One picture for every language, with the method in plain words beside it.
 */

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

/** A times table on the wall: first the row, then along. */
const wall = story({
  id: 'pl-grid-story-wall',
  title: 'Reading a times table',
  blurb: 'One number picks a whole row. The other picks one place in it.',
  legend: { window: 'the row', found: 'where the two meet' },
  inputs: [num('a', 'First number', 3, 1, 4), num('b', 'Second number', 2, 1, 5)],
  random: () => ({ a: String(rint(1, 4)), b: String(rint(1, 5)) }),
  plain: [
    ['start', 'the table: four rows, five columns'],
    ['row', 'go down to the row of the first number'],
    ['along', 'go along it to the second number'],
    ['turn', 'and the other way round?'],
  ],
  play: (t, v) => {
    const a = whole(v.a, 1, 4)
    const b = whole(v.b, 1, 5)
    const G = t.grid('wall', upTo(4).map((r) => upTo(5).map((c) => r * c)), { label: 'on the wall', rowLabels: upTo(4).map(String), colLabels: upTo(5).map(String) })
    t.step('start', `Twenty numbers. How much is ${a} times ${b}?`)
    for (let c = 0; c < 5; c++) G.role(a - 1, c, 'window')
    t.step('row', `${a} picks a whole row. The other fifteen numbers don’t matter any more.`, { row: a })
    G.role(a - 1, b - 1, 'found')
    t.step('along', `${b} picks one place in that row: ${a * b}.`, { row: a, column: b })
    if (a !== b && b <= 4) {
      G.clear()
      G.role(b - 1, a - 1, 'found')
      t.step('turn', `Row ${b}, column ${a} is another place. It has the same number only because this is a times table.`, { row: b, column: a })
    } else t.step('turn', a === b ? 'Both numbers are the same, so turning them round changes nothing.' : `There is no row ${b}: the table has four rows, but five columns. The order matters.`, { row: a, column: b })
  },
})

/** A sheet of stamps, cut into strips that are laid end to end. */
const stamps = story({
  id: 'pl-grid-story-stamps',
  title: 'A sheet of stamps in one long strip',
  blurb: 'Cut the sheet into rows and lay them end to end. Where is your stamp now?',
  legend: { window: 'the row being laid down', dim: 'skipped', found: 'your stamp' },
  inputs: [num('row', 'Which row? The first is 1', 3, 1, 3), num('place', 'Which stamp in that row? The first is 1', 2, 1, 4)],
  random: () => ({ row: String(rint(1, 3)), place: String(rint(1, 4)) }),
  plain: [
    ['start', 'a sheet: 3 rows of 4 stamps'],
    ['cut', 'cut off a row, lay it at the end of the strip'],
    ['rows', 'skip the full rows before yours'],
    ['more', 'skip the stamps before yours in its own row'],
  ],
  play: (t, v) => {
    const row = whole(v.row, 1, 3, 'a row') - 1
    const place = whole(v.place, 1, 4, 'a stamp') - 1
    const sheet = [0, 1, 2].map((r) => upTo(4).map((c) => r * 4 + c))
    const G = t.grid('sheet', sheet, { label: 'the sheet', dense: true })
    const S = t.array('strip', upTo(12).map(() => ''), { label: 'the strip', dense: true })
    t.step('start', `Your stamp is number ${place + 1} in row ${row + 1}: the one with ${sheet[row][place]} on it.`)
    sheet.forEach((stampsHere, r) => {
      G.clear()
      stampsHere.forEach((x, c) => {
        G.role(r, c, 'window')
        S.set(r * 4 + c, x)
      })
      t.step('cut', r ? `Row ${r + 1} follows right behind.` : 'Row 1 goes down first.')
    })
    G.clear()
    G.role(row, place, 'found')
    for (let k = 0; k < row * 4; k++) S.role(k, 'dim')
    t.step('rows', row ? `${row === 1 ? 'One full row comes' : 'Two full rows come'} before yours: skip ${row} × 4 = ${row * 4} stamps.` : 'Yours is the first row. No full row comes before it.', { skipped: row * 4 })
    const at = row * 4 + place
    for (let k = 0; k < at; k++) S.role(k, 'dim')
    S.role(at, 'found')
    t.step('more', `${place ? `Then skip ${place} more in its own row` : 'It is the first in its row, so skip no more'}. In all ${at} skipped, without searching.`, { skipped: at })
  },
})

/** Two shelves of books: finish one, or run between them? */
const shelves = story({
  id: 'pl-grid-story-shelves',
  title: 'Counting books on two shelves',
  blurb: 'Both ways count every book once. One of them makes you run.',
  legend: { active: 'counted now', done: 'counted' },
  inputs: [num('books', 'Books on each shelf', 4, 2, 5), num('way', 'Your way: 1 = finish a shelf first, 2 = one book here, one there', 2, 1, 2)],
  random: () => ({ books: String(rint(3, 5)), way: String(rint(1, 2)) }),
  plain: [
    ['start', 'two long shelves, far apart'],
    ['here', 'count a book on the shelf where you stand'],
    ['run', 'run to the other shelf, and count one there'],
    ['done', 'the total, and how often you ran'],
  ],
  play: (t, v) => {
    const n = whole(v.books, 2, 5, 'a number of books')
    const shelfFirst = whole(v.way, 1, 2, 'a way') === 1
    const G = t.grid('shelves', [0, 1].map(() => upTo(n).map(() => 'book')), { label: 'two shelves', rowLabels: ['first', 'second'] })
    t.step('start', shelfFirst ? 'You stand at the first shelf. You will finish it before you leave.' : 'You stand at the first shelf. You will take the first book of each, then the second of each.', { counted: 0, runs: 0 })
    const way = shelfFirst ? [0, 1].flatMap((r) => upTo(n).map((c) => [r, c - 1])) : upTo(n).flatMap((c) => [0, 1].map((r) => [r, c - 1]))
    let runs = 0
    way.forEach(([r, c], k) => {
      const ran = k > 0 && way[k - 1][0] !== r
      if (ran) runs++
      if (k) G.role(way[k - 1][0], way[k - 1][1], 'done')
      G.role(r, c, 'active')
      t.step(ran ? 'run' : 'here', ran ? `Run to the ${r ? 'second' : 'first'} shelf. Book number ${k + 1}.` : `Book number ${k + 1}, ${k ? 'right beside the last one' : 'right in front of you'}.`, { counted: k + 1, runs })
    })
    G.role(way[way.length - 1][0], way[way.length - 1][1], 'done')
    const other = shelfFirst ? 2 * n - 1 : 1
    t.step('done', `${2 * n} books, whichever way you go. You ran ${runs === 1 ? 'once' : `${runs} times`}. The other way it is ${other === 1 ? 'once' : `${other} times`}.`, { counted: 2 * n, runs })
  },
})

export const stories: Algorithm[] = [wall, stamps, shelves]
