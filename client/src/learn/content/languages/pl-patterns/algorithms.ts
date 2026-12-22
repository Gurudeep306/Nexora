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

/**
 * The two counters and the paper they print on. Everything printed goes
 * through it. `inner` names the inner counter where the program gives it no
 * name (Rust's `for _ in`).
 */
function press(t: Tracer, rows: number, cols: number, inner = 'column c', outer = 'row r') {
  const hands = t.grid('hands', [['', '']], { label: 'The two counters', colLabels: [outer, inner] })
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
    /** Several prints shown as one step: `texts` go in from `at` on, and the counter ends at `c`. */
    run(r: number, at: number, c: number, texts: string[], shown = texts) {
      hands.clear().set(0, 1, c)
      paper.keep('dim')
      texts.forEach((x, i) => {
        paper.set(r - 1, at - 1 + i, shown[i])
        paper.role(r - 1, at - 1 + i, 'active')
        line += x
      })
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
  run: (inp, lang = 'python') => {
    const rows = num(inp.rows, 3, 1, 4)
    const cols = num(inp.cols, 4, 1, 6)
    const named = lang !== 'rust'
    const at = (r: number, c?: number): Record<string, number> => (named ? (c === undefined ? { r } : { r, c }) : {})
    return trace((t) => {
      const p = named ? press(t, rows, cols) : press(t, rows, cols, 'star', 'row')
      const stars = (n: number) => Array<string>(n).fill('*')
      t.step('start', `${s(rows, 'row')} of ${s(cols, 'star')}. One loop counts rows, the loop inside it counts columns.`, {})
      for (let r = 1; r <= rows; r++) {
        p.row(r)
        if (r > 2) {
          // By now the reader knows the way: a whole row is one step.
          p.run(r, 1, cols, stars(cols))
          p.end()
          t.step('line', `Row ${r} goes the same way: ${s(cols, 'star')}, then the line ends.`, at(r))
          continue
        }
        t.step('row', `Row ${r}. The outer counter waits here until the row is finished.`, at(r))
        if (r === 2) t.ask({ q: 'Row 2 begins. Which column comes first?', answer: '1', wrong: [String(cols + 1), String(cols)], why: 'The inner loop starts from the beginning every time the outer one takes a step.' })
        p.again()
        t.step('again', r === 1 ? 'The inner counter starts at 1.' : 'The inner counter starts at 1 again, not where it stopped.', at(r, 1))
        if (r === 1)
          for (let c = 1; c <= cols; c++) {
            p.put(r, c, c, '*')
            t.step('cell', c === cols ? `Column ${c}: the last star of this row.` : `Row ${r}, column ${c}: one star.`, at(r, c))
          }
        else {
          p.run(r, 1, cols, stars(cols))
          t.step('cell', `And it goes all the way to ${cols} once more.`, at(r, cols))
        }
        if (rows === 1) t.ask({ q: 'The star loop is over. What happens now?', answer: 'The line ends', wrong: ['One more star', 'The line has ended already'], why: 'The line ends once, after the inner loop, not after each star.' })
        p.end()
        t.step('line', 'The inner loop is over. Now, and only now, the line ends.', at(r))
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
  run: (inp, lang = 'python') => {
    const n = num(inp.n, 4, 1, 5)
    const named = lang !== 'rust'
    const at = (r: number, c?: number): Record<string, number> => (named && c !== undefined ? { n, r, c } : { n, r })
    return trace((t) => {
      const p = press(t, n, n, named ? undefined : 'star')
      t.step('start', 'The same two loops. Only the place where the inner one stops has changed.', { n })
      for (let r = 1; r <= n; r++) {
        p.row(r)
        if (r > 2) {
          p.run(r, 1, r, Array<string>(r).fill('*'))
          p.end()
          t.step('line', `r is ${r}: ${s(r, 'star')}, and the line ends.`, at(r))
          continue
        }
        t.step('row', `Row ${r}.`, at(r))
        if (r === Math.min(2, n)) t.ask({ q: `How many stars will row ${r} get?`, answer: String(r), wrong: [n, r + 1, r - 1].filter((x) => x !== r).slice(0, 2).map(String), why: 'The inner loop stops at the row number.' })
        p.again()
        t.step('again', `r is ${r}, so the inner loop goes from 1 to ${r}: ${s(r, 'star')}.`, at(r, 1))
        for (let c = 1; c <= r; c++) {
          p.put(r, c, c, '*')
          t.step('cell', c === r ? `That was star ${c}, and r is ${r}. This row is full.` : `Star ${c} of ${r}.`, at(r, c))
        }
        p.end()
        t.step('line', 'End the line.', at(r))
      }
      p.finish()
      t.step('done', n > 1 ? `${Array.from({ length: n }, (_, i) => i + 1).join(' + ')} = ${(n * (n + 1)) / 2} stars.` : 'One row, one star.', { n })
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
  run: (inp, lang = 'python') => {
    const n = num(inp.n, 3, 1, 4)
    const named = lang !== 'rust'
    const at = (r: number, c?: number): Record<string, number> => (named && c !== undefined ? { n, r, c } : { n, r })
    return trace((t) => {
      const p = press(t, n, 2 * n - 1, named ? undefined : 'print')
      t.step('start', 'The screen fills from the left only. To start in the middle, print spaces first.', { n })
      for (let r = 1; r <= n; r++) {
        const gap = n - r
        const stars = 2 * r - 1
        const spaces = Array<string>(gap).fill(' ')
        const need = (a: number, b: number) => `${s(a, 'space')}, ${s(b, 'star')}`
        if (r > 2) {
          p.row(r)
          if (gap) p.run(r, 1, gap, spaces, spaces.map(() => DOT))
          p.run(r, gap + 1, stars, Array<string>(stars).fill('*'))
          p.end()
          t.step('line', `Row ${r}: ${gap ? s(gap, 'space') : 'no space'}, ${s(stars, 'star')}, and the line ends.`, at(r))
          continue
        }
        if (r === Math.min(2, n)) t.ask({ q: `What will row ${r} need?`, answer: need(gap, stars), wrong: [need(gap + 1, stars), need(gap, stars + 1)], why: `n - r spaces push the stars in, and row ${r} has 2 * ${r} - 1 stars.` })
        p.row(r)
        t.step('row', `Row ${r}: ${gap ? s(gap, 'space') : 'no space'}, then ${s(stars, 'star')}.`, at(r))
        for (let c = 1; c <= gap; c++) {
          p.put(r, c, c, ' ', DOT)
          t.step('space', `Space ${c} of ${gap}. You would not see it; here it is a dot.`, at(r, c))
        }
        for (let c = 1; c <= stars; c++) {
          p.put(r, gap + c, c, '*')
          t.step('star', c === 1 ? 'The second inner loop has its own count, from 1.' : `Star ${c} of ${stars}.`, at(r, c))
        }
        p.end()
        t.step('line', 'End the line. Nothing has to be printed after the last star.', at(r))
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
      // The question waits at the first number with two digits, or at the last number when there is none.
      const all = Array.from({ length: n * n }, (_, i) => [Math.floor(i / n) + 1, (i % n) + 1])
      const [ar, ac] = all.find(([r, c]) => r * c > 9) ?? [n, n]
      const wide = (x: number) => String(x).padStart(4)
      const dots = (x: string) => x.replace(/ /g, DOT)
      for (let r = 1; r <= n; r++) {
        const row = Array.from({ length: n }, (_, i) => wide(r * (i + 1)))
        p.row(r)
        if (r > 1 && r !== ar) {
          p.run(r, 1, n, row, row.map(dots))
          p.end()
          t.step('line', `Row ${r}: the ${r} times table, and the line ends.`, { n, r })
          continue
        }
        t.step('row', `Row ${r}: the ${r} times table.`, { n, r })
        for (let c = 1; c <= n; c++) {
          // In a later row, what stands before the asked number is one step.
          if (r > 1 && c < ac) {
            p.run(r, 1, ac - 1, row.slice(0, ac - 1), row.slice(0, ac - 1).map(dots))
            c = ac - 1
            t.step('cell', `${r} times 1 to ${c}: one digit each, so 3 spaces each.`, { n, r, c })
            continue
          }
          const gap = 4 - String(r * c).length
          if (r === ar && c === ac) t.ask({ q: `${r * c} comes next. How many spaces go in front of it?`, answer: String(gap), wrong: [String(gap === 3 ? 2 : 3), '4'], why: `Each number gets 4 places in all, and ${r * c} takes ${4 - gap} of them.` })
          p.put(r, c, c, row[c - 1], dots(row[c - 1]))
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
      const edges = (r: number, c: number) => [r === 1 && 'the top row', r === n && 'the bottom row', c === 1 && 'the left column', c === n && 'the right column'].filter(Boolean) as string[]
      const guess = (r: number, c: number) => {
        const edge = edges(r, c).length > 0
        t.ask({ q: `Row ${r}, column ${c} comes next. What is printed there?`, answer: edge ? 'a star' : 'a space', wrong: [edge ? 'a space' : 'a star', 'nothing at all'], why: edge ? 'It lies on an edge.' : 'It is on no edge, but something has to be printed, or the next star would slide in here.' })
      }
      for (let r = 1; r <= n; r++) {
        const row = Array.from({ length: n }, (_, i) => (edges(r, i + 1).length ? '*' : ' '))
        const shown = row.map((x) => (x === ' ' ? DOT : x))
        p.row(r)
        if (r > 2) {
          p.run(r, 1, n, row, shown)
          p.end()
          t.step('line', r === n ? `Row ${r} is the bottom row: all stars.` : `Row ${r} goes like row 2.`, { n, r })
          continue
        }
        for (let c = 1; c <= n; c++) {
          const e = edges(r, c)
          // The question is shown on its own twice: once for a yes, once for a no.
          if (c === 1 && r === 1) {
            if (n < 3) guess(r, c)
            p.again()
            t.step('ask', `Row ${r}, column ${c}: is it on an edge? Yes, ${e[0]}.`, { n, r, c })
          }
          if (c === 2 && r === 2 && !e.length) {
            guess(r, c)
            t.step('ask', `Row ${r}, column ${c}: is it on an edge? Not one of the four.`, { n, r, c })
          }
          if (r === 1 && c === 2) {
            // The rest of the top row.
            p.run(r, 2, n, row.slice(1))
            t.step('star', n > 2 ? 'The whole top row is edge: all stars.' : 'Also in the top row: a star.', { n, r, c: n })
            break
          }
          p.put(r, c, c, row[c - 1], shown[c - 1])
          t.step(e.length ? 'star' : 'space', e.length ? `In ${e[0]}${e.length > 1 ? ', and one yes is enough' : ''}: a star.` : `Row ${r}, column ${c} is inside, so a space.`, { n, r, c })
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
