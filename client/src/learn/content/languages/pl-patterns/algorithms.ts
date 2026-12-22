import { trace, type Tracer } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Nested loops: shapes that print themselves, cell by cell in the order the
 * program prints, while the two counters turn above them. A printed space is
 * drawn as a dot, so it can be seen. The code beside each one is in
 * in/<language>.ts.
 */

const num = (v: unknown, d: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const s = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const DOT = '·'

/** The two counters and the paper they print on. Everything printed goes through it. */
function press(t: Tracer, rows: number, cols: number) {
  const hands = t.grid('hands', [['', '']], { label: 'The two counters', colLabels: ['row r', 'column c'] })
  const paper = t.grid('paper', Array.from({ length: rows }, () => Array<string>(cols).fill('')), { label: 'The screen' })
  // What isn't printed yet is a ghost, so the shape is what stands out.
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) paper.role(r, c, 'dim')
  let line = ''
  return {
    /** The outer counter moves; the inner one has not started. */
    row(r: number) {
      hands.clear().set(0, 0, r)
      hands.set(0, 1, '')
      hands.role(0, 0, 'active')
      line = ''
    },
    /** The inner loop starts again at 1. */
    again() {
      hands.clear().set(0, 1, 1)
      hands.role(0, 1, 'active')
    },
    /** One print. `at` is where it lands on the paper; `c` is what the inner counter shows. */
    put(r: number, at: number, c: number, text: string, shown = text) {
      hands.clear().set(0, 1, c)
      paper.keep('dim')
      paper.set(r - 1, at - 1, shown)
      paper.role(r - 1, at - 1, 'active')
      line += text
    },
    /** The line ends, and the whole row is on the screen. */
    end() {
      hands.clear()
      paper.keep('dim')
      t.print(line)
    },
    finish() {
      hands.clear()
    },
  }
}

/* ───────────── Rows and columns ───────────── */

export const rect: Algorithm = {
  id: 'pl-pat-rect',
  title: 'Two counters, one rectangle',
  blurb: 'The inner counter goes all the way round for every single step of the outer one, like the hands of a clock.',
  legend: { active: 'now', dim: 'not printed' },
  inputs: [
    { name: 'rows', label: 'rows', type: 'number', default: '3', min: 1, max: 4 },
    { name: 'cols', label: 'cols', type: 'number', default: '4', min: 1, max: 6 },
  ],
  random: () => ({ rows: String(rint(1, 4)), cols: String(rint(1, 6)) }),
  code: {},
  run: (inp) => {
    const rows = num(inp.rows, 3, 1, 4)
    const cols = num(inp.cols, 4, 1, 6)
    return trace((t) => {
      const p = press(t, rows, cols)
      t.step('start', `${s(rows, 'row')} of ${s(cols, 'star')}. One loop counts rows, the loop inside it counts columns.`, {})
      for (let r = 1; r <= rows; r++) {
        p.row(r)
        t.step('row', `Row ${r}. The outer counter waits here until the row is finished.`, { r })
        if (r === 2) t.ask({ q: 'Row 2 begins. Which column comes first?', answer: '1', wrong: [String(cols + 1), String(cols)], why: 'The inner loop starts from the beginning every time the outer one takes a step.' })
        p.again()
        t.step('again', r === 1 ? 'The inner counter starts at 1.' : 'The inner counter starts at 1 again, not where it stopped.', { r, c: 1 })
        for (let c = 1; c <= cols; c++) {
          p.put(r, c, c, '*')
          t.step('cell', c === cols ? `Column ${c}: the last star of this row.` : `Row ${r}, column ${c}: one star.`, { r, c })
        }
        if (rows === 1) t.ask({ q: 'The star loop is over. What happens now?', answer: 'The line ends', wrong: ['One more star', 'The line has ended already'], why: 'The line ends once, after the inner loop, not after each star.' })
        p.end()
        t.step('line', 'The inner loop is over. Now, and only now, the line ends.', { r })
      }
      p.finish()
      t.step('done', `${rows} times ${cols}: the star line ran ${s(rows * cols, 'time')}.`, {})
    })
  },
}

/* ───────────── A triangle ───────────── */

export const triangle: Algorithm = {
  id: 'pl-pat-triangle',
  title: 'The row decides how far the column goes',
  blurb: 'The inner loop stops at the row number, so every row is one star longer.',
  legend: { active: 'now', dim: 'not printed' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '4', min: 1, max: 5 }],
  random: () => ({ n: String(rint(1, 5)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 4, 1, 5)
    return trace((t) => {
      const p = press(t, n, n)
      t.step('start', 'The same two loops. Only the place where the inner one stops has changed.', { n })
      let total = 0
      for (let r = 1; r <= n; r++) {
        p.row(r)
        t.step('row', `Row ${r}.`, { n, r })
        if (r === Math.min(2, n)) t.ask({ q: `How many stars will row ${r} get?`, answer: String(r), wrong: [n, r + 1, r - 1].filter((x) => x !== r).slice(0, 2).map(String), why: 'The inner loop stops when c reaches r.' })
        p.again()
        t.step('again', `r is ${r}, so c goes from 1 to ${r}: ${s(r, 'star')}.`, { n, r, c: 1 })
        for (let c = 1; c <= r; c++) {
          p.put(r, c, c, '*')
          total++
          t.step('cell', c === r ? `c has reached r. This row is full.` : `Star ${c} of ${r}.`, { n, r, c })
        }
        p.end()
        t.step('line', 'End the line.', { n, r })
      }
      p.finish()
      t.step('done', n > 1 ? `${Array.from({ length: n }, (_, i) => i + 1).join(' + ')} = ${total} stars.` : 'One row, one star.', { n })
    })
  },
}

/* ───────────── Spaces, then stars ───────────── */

export const pyramid: Algorithm = {
  id: 'pl-pat-pyramid',
  title: 'Spaces push, stars fill',
  blurb: 'Two inner loops, one after the other: first the spaces, then the stars. A dot is a printed space.',
  legend: { active: 'now', dim: 'not printed' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '3', min: 1, max: 4 }],
  random: () => ({ n: String(rint(1, 4)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 3, 1, 4)
    return trace((t) => {
      const p = press(t, n, 2 * n - 1)
      t.step('start', 'The screen fills from the left only. To start in the middle, print spaces first.', { n })
      for (let r = 1; r <= n; r++) {
        const gap = n - r
        const stars = 2 * r - 1
        const need = (a: number, b: number) => `${s(a, 'space')}, ${s(b, 'star')}`
        if (r === Math.min(2, n)) t.ask({ q: `What will row ${r} need?`, answer: need(gap, stars), wrong: [need(gap + 1, stars), need(gap, stars + 1)], why: `n - r spaces push the stars in, and row ${r} has 2 * ${r} - 1 stars.` })
        p.row(r)
        t.step('row', `Row ${r}: ${gap ? s(gap, 'space') : 'no space'}, then ${s(stars, 'star')}.`, { n, r })
        for (let c = 1; c <= gap; c++) {
          p.put(r, c, c, ' ', DOT)
          t.step('space', `Space ${c} of ${gap}. You would not see it; here it is a dot.`, { n, r, c })
        }
        for (let c = 1; c <= stars; c++) {
          p.put(r, gap + c, c, '*')
          t.step('star', c === 1 ? 'The second inner loop has its own count, from 1.' : `Star ${c} of ${stars}.`, { n, r, c })
        }
        p.end()
        t.step('line', 'End the line. Nothing has to be printed after the last star.', { n, r })
      }
      p.finish()
      t.step('done', n > 1 ? 'Each row: one space less, two stars more.' : 'One row: no space, one star.', { n })
    })
  },
}

/* ───────────── Numbers in columns ───────────── */

export const numbers: Algorithm = {
  id: 'pl-pat-numbers',
  title: 'The counters are the data',
  blurb: 'Print r times c, and the two counters write a multiplication table. Each number gets 4 places; a dot is a printed space.',
  legend: { active: 'now', dim: 'not printed' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '4', min: 1, max: 5 }],
  random: () => ({ n: String(rint(2, 5)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 4, 1, 5)
    return trace((t) => {
      const p = press(t, n, n)
      t.step('start', 'No stars now: each cell prints its row times its column.', { n })
      let asked = false
      for (let r = 1; r <= n; r++) {
        p.row(r)
        t.step('row', `Row ${r}: the ${r} times table.`, { n, r })
        for (let c = 1; c <= n; c++) {
          const text = String(r * c).padStart(4)
          p.put(r, c, c, text, text.replace(/ /g, DOT))
          const gap = 4 - String(r * c).length
          // Stop at the first number with two digits, or at the last one if there is none.
          if (!asked && (r * c > 9 || (r === n && c === n))) {
            asked = true
            t.ask({ q: `${r * c} comes next. How many spaces go in front of it?`, answer: String(gap), wrong: [String(gap === 3 ? 2 : 3), '4'], why: `Each number gets 4 places in all, and ${r * c} takes ${4 - gap} of them.` })
          }
          t.step('cell', `${r} times ${c} is ${r * c}: ${s(gap, 'space')} and ${s(4 - gap, 'digit')}.`, { n, r, c })
        }
        p.end()
        t.step('line', 'End the line.', { n, r })
      }
      p.finish()
      t.step('done', 'Every number took 4 places, so the columns stand straight.', { n })
    })
  },
}

/* ───────────── Only the edges ───────────── */

export const frame: Algorithm = {
  id: 'pl-pat-frame',
  title: 'Every cell gets asked',
  blurb: 'The loops visit the whole square. An if decides for each cell: a star on the edge, a space inside.',
  legend: { active: 'now', dim: 'not printed' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '4', min: 1, max: 5 }],
  random: () => ({ n: String(rint(1, 5)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 4, 1, 5)
    return trace((t) => {
      const p = press(t, n, n)
      t.step('start', 'Two loops walk over every cell. An if picks what to print.', { n })
      let asked = false
      let inside = false
      for (let r = 1; r <= n; r++) {
        p.row(r)
        for (let c = 1; c <= n; c++) {
          const edge = [r === 1 && 'the top row', r === n && 'the bottom row', c === 1 && 'the left column', c === n && 'the right column'].filter(Boolean) as string[]
          const first = n > 2 ? r === 2 && c === 2 : r === 1 && c === 1
          if (first) t.ask({ q: `Row ${r}, column ${c} comes next. What is printed there?`, answer: edge.length ? 'a star' : 'a space', wrong: [edge.length ? 'a space' : 'a star', 'nothing at all'], why: edge.length ? 'It lies on an edge.' : 'It is on no edge, but something has to be printed, or the next star would slide in here.' })
          // The question is shown on its own twice: once for a yes, once for a no.
          if (!asked || (!edge.length && !inside)) {
            if (c === 1) p.again()
            t.step('ask', `Row ${r}, column ${c}: is it on an edge? ${edge.length ? `Yes, ${edge[0]}.` : 'Not one of the four.'}`, { n, r, c })
            asked = true
            if (!edge.length) inside = true
          }
          p.put(r, c, c, edge.length ? '*' : ' ', edge.length ? '*' : DOT)
          t.step(edge.length ? 'star' : 'space', edge.length ? `In ${edge[0]}${edge.length > 1 ? ', and one yes is enough' : ''}: a star.` : `Row ${r}, column ${c} is inside, so a space.`, { n, r, c })
        }
        p.end()
        t.step('line', 'End the line.', { n, r })
      }
      p.finish()
      t.step('done', n > 2 ? `All ${n * n} cells were visited. The inside is printed too, as spaces.` : 'Too small to have an inside: all of it is edge.', { n })
    })
  },
}

export const algorithms: Algorithm[] = [rect, triangle, pyramid, numbers, frame]
