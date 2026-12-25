import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story } from '../story'

/*
 * Backtracking: everyday pictures that come before an algorithm. Their "code"
 * is a plain-words procedure on purpose: the learner has not met recursion trees yet.
 */

/* ───────────── Walking a maze ───────────── */

const MAZE = ['S.#..', '#...#', '.#.#.', '..#..', '#...E']
const WAYS: [number, number, string][] = [
  [0, 1, 'right'],
  [1, 0, 'down'],
  [0, -1, 'left'],
  [-1, 0, 'up'],
]

export const bkMaze: Algorithm = {
  id: 'bk-maze',
  title: 'Finding the way out of a maze',
  blurb: 'Walk on while you can; at a dead end, step back to the last fork.',
  story: true,
  legend: { active: 'you are here', window: 'your trail', dim: 'tried, leads nowhere' },
  inputs: [{ name: 'maze', label: 'Maze (S start, E exit, # wall)', type: 'string', default: MAZE.join(' '), maxLen: 60 }],
  code: {
    pseudo: `
stand at the start S                         // @start
until you reach the exit E                   // @exit
  if some open square next to you is untried
    step onto it                             // @walk
  else
    step back one square                     // @back
if you are back at S with nothing left, there is no way out   // @none`,
  },
  run: ({ maze }) =>
    trace((t) => {
      const rows = String(maze).trim().toUpperCase().split(/\s+/)
      const C = rows[0].length
      if (rows.length > 7 || C > 9 || rows.some((r) => r.length !== C || /[^SE.#]/.test(r))) throw new Error('Use up to 7 rows of equal length (at most 9), made of S, E, . and #.')
      const all = rows.join('')
      if (all.split('S').length !== 2 || all.split('E').length !== 2) throw new Error('The maze needs exactly one S and one E.')
      const at = all.indexOf('S')
      const g = t.grid('maze', rows.map((r) => [...r].map((c) => (c === '.' ? '' : c))), { label: 'maze (# is a wall)' })
      const tried = new Set<string>()
      const trail: [number, number][] = [[Math.floor(at / C), at % C]]
      const paint = () => {
        g.clear()
        for (const k of tried) {
          const [r, c] = k.split(',').map(Number)
          g.role(r, c, 'dim')
        }
        for (const [r, c] of trail) g.role(r, c, 'window')
        const [r, c] = trail[trail.length - 1]
        g.role(r, c, 'active')
      }
      const open = (r: number, c: number) => WAYS.filter(([dr, dc]) => {
        const ch = rows[r + dr]?.[c + dc]
        return ch !== undefined && ch !== '#' && !tried.has(`${r + dr},${c + dc}`)
      })
      tried.add(trail[0].join(','))
      paint()
      t.step('start', 'We stand at S and want to reach E. We cannot see the maze from above, only the squares next to us.', { steps: 0 })
      for (;;) {
        const [r, c] = trail[trail.length - 1]
        if (rows[r][c] === 'E') {
          paint()
          t.step('exit', `Out! The trail that is left is the way from S to E: ${trail.length - 1} steps.`, { steps: trail.length - 1 })
          return
        }
        const ways = open(r, c)
        if (ways.length) {
          const [dr, dc, name] = ways[0]
          trail.push([r + dr, c + dc])
          tried.add(`${r + dr},${c + dc}`)
          paint()
          const more = ways.length > 1 ? ` This was a fork: ${ways.length - 1} other way${ways.length > 2 ? 's' : ''} can wait.` : ''
          t.step('walk', `Step ${name}.${more}`, { steps: trail.length - 1 })
        } else if (trail.length > 1) {
          trail.pop()
          paint()
          t.step('back', 'Dead end: nothing untried here. Step back one square and look again.', { steps: trail.length - 1 })
        } else {
          paint()
          t.step('none', 'We are back at S and every way has been tried. This maze has no way out.', { steps: 0 })
          return
        }
      }
    }),
}

/* ───────────── What one queen takes away ───────────── */

export const bkQueenReach: Algorithm = {
  id: 'bk-queen-reach',
  title: 'What one queen takes away',
  blurb: 'The squares a queen attacks: her row, her column and her two diagonals.',
  story: true,
  legend: { active: 'the queen', dim: 'attacked' },
  inputs: [
    { name: 'n', label: 'Board size', type: 'number', default: '4', min: 3, max: 8 },
    { name: 'row', label: 'Row (from 0)', type: 'number', default: '0', min: 0, max: 7 },
    { name: 'col', label: 'Column (from 0)', type: 'number', default: '1', min: 0, max: 7 },
  ],
  random: () => {
    const n = rint(4, 7)
    return { n: String(n), row: String(rint(0, n - 1)), col: String(rint(0, n - 1)) }
  },
  code: {
    pseudo: `
put a queen on a square              // @place
cross out her row                    // @row
cross out her column                 // @col
cross out both diagonals             // @diag
the next queen must use what is left // @left`,
  },
  run: ({ n, row, col }) =>
    trace((t) => {
      const N = Number(n)
      const R = Number(row)
      const C = Number(col)
      if (R >= N || C >= N) throw new Error(`Row and column must be from 0 to ${N - 1}.`)
      const g = t.grid('board', Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => (r === R && c === C ? 'Q' : ''))), { label: 'board' })
      const gone = new Set<string>()
      const cross = (hit: (r: number, c: number) => boolean) => {
        let k = 0
        for (let r = 0; r < N; r++)
          for (let c = 0; c < N; c++)
            if ((r !== R || c !== C) && hit(r, c) && !gone.has(`${r},${c}`)) {
              gone.add(`${r},${c}`)
              g.set(r, c, '×')
              g.role(r, c, 'dim')
              k++
            }
        return k
      }
      const left = () => N * N - 1 - gone.size
      g.role(R, C, 'active')
      t.step('place', `One queen stands on row ${R}, column ${C}. Which squares can no other queen use?`, { left: left() })
      let k = cross((r) => r === R)
      t.step('row', `She attacks along her row: ${k} squares are gone.`, { left: left() })
      k = cross((_, c) => c === C)
      t.step('col', `She attacks along her column: ${k} more are gone.`, { left: left() })
      k = cross((r, c) => Math.abs(r - R) === Math.abs(c - C))
      t.step('diag', `She attacks along both diagonals: ${k} more are gone.`, { left: left() })
      t.step('left', `Only ${left()} of ${N * N} squares are left for the other queens. Each queen shrinks the board for the rest.`, { left: left() })
    }),
}

/* ───────────── A pizza menu that doubles ───────────── */

const TOPPINGS = ['onion', 'corn', 'olive']

export const bkPizzaMenu = story({
  id: 'bk-pizza-menu',
  title: 'The menu doubles with every topping',
  blurb: 'Write the menu for no toppings, then copy the whole menu once for each new topping.',
  legend: { window: 'new pizzas, copied from the ones above' },
  inputs: [num('n', 'Toppings', 3, 1, 3)],
  plain: [
    ['start', 'write the plain pizza'],
    ['copy', 'for each topping: copy every pizza so far and add the topping'],
    ['done', 'count the menu'],
  ],
  play: (t, { n }) => {
    const N = Number(n)
    const total = 2 ** N
    const g = t.grid('menu', Array.from({ length: total }, () => Array(N).fill('')), { label: 'the menu', rowLabels: Array.from({ length: total }, (_, i) => String(i + 1)), colLabels: TOPPINGS.slice(0, N) })
    const write = (m: number) => {
      for (let i = 0; i < N; i++) g.set(m, i, m & (1 << i) ? 'yes' : '–')
    }
    write(0)
    t.step('start', 'With no toppings there is one pizza: plain.', { pizzas: 1 })
    for (let i = 0; i < N; i++) {
      const old = 2 ** i
      g.clear()
      for (let m = old; m < 2 * old; m++) {
        write(m)
        g.role(m, i, 'window')
      }
      t.step('copy', `Now ${TOPPINGS[i]}. Every pizza so far can stay as it is, or get ${TOPPINGS[i]} too. So copy ${old === 1 ? 'the 1 pizza' : `all ${old} pizzas`}: ${old} × 2 = ${2 * old}.`, { pizzas: 2 * old })
    }
    g.clear()
    t.step('done', `${total} pizzas, none missed and none twice. One yes-or-no question per topping doubles the menu each time.`, { pizzas: total })
  },
})

/* ───────────── A photo line that grows ───────────── */

export const bkPhotoLine = story({
  id: 'bk-photo-line',
  title: 'Where can the next friend stand?',
  blurb: 'Start with Asha alone. Each new friend may step into any gap of every line made so far.',
  legend: { window: 'the friend who just stepped in' },
  inputs: [],
  plain: [
    ['one', 'Asha stands alone'],
    ['two', 'Ravi steps in on either side'],
    ['three', 'Meena steps into every gap of a line'],
    ['done', 'count the lines'],
  ],
  play: (t) => {
    const g = t.grid('lines', Array.from({ length: 6 }, () => ['', '', '']), { label: 'A = Asha, R = Ravi, M = Meena', rowLabels: ['1', '2', '3', '4', '5', '6'], colLabels: ['1st', '2nd', '3rd'] })
    g.set(0, 0, 'A')
    t.step('one', 'One friend, one line.', { lines: 1 })
    const two = ['AR', 'RA']
    two.forEach((l, r) => [...l].forEach((c, i) => {
      g.set(r, i, c)
      if (c === 'R') g.role(r, i, 'window')
    }))
    t.step('two', 'Ravi can stand after Asha or before her: 2 gaps, so 2 lines.', { lines: 2 })
    const three = two.flatMap((l) => [2, 1, 0].map((k) => l.slice(0, k) + 'M' + l.slice(k)))
    for (let k = 0; k < 2; k++) {
      g.clear()
      if (!k) for (let c = 0; c < 3; c++) g.set(1, c, '')
      for (let r = 3 * k; r < 3 * k + 3; r++)
        [...three[r]].forEach((c, i) => {
          g.set(r, i, c)
          if (c === 'M') g.role(r, i, 'window')
        })
      t.step('three', `Take the line ${two[k]}. It has 3 gaps for Meena, so it becomes 3 lines.`, { lines: k ? 6 : 4 })
    }
    g.clear()
    t.step('done', '1 × 2 × 3 = 6 lines. A fourth friend would find 4 gaps in each of them: 24 lines.', { lines: 6 })
  },
})

/* ───────────── The same team, written twice ───────────── */

export const bkTeamTwice = story({
  id: 'bk-team-twice',
  title: 'The same pair, written twice',
  blurb: 'Every first pick against every second pick. Half of the table says the same thing again.',
  legend: { window: 'a new pair', dim: 'already written, the other way round' },
  inputs: [num('n', 'Players', 4, 3, 6)],
  random: () => ({ n: String(rint(3, 6)) }),
  plain: [
    ['start', 'draw a table: first pick by second pick'],
    ['row', 'for each first pick, write every second pick'],
    ['done', 'count the pairs that are really different'],
  ],
  play: (t, { n }) => {
    const N = Number(n)
    const names = Array.from({ length: N }, (_, i) => String(i + 1))
    const g = t.grid('pairs', names.map(() => names.map(() => '')), { label: 'rows: first pick, columns: second pick', rowLabels: names, colLabels: names })
    let kept = 0
    let twice = 0
    t.step('start', `Pick 2 of ${N} players. The first pick chooses a row, the second a column.`, { different: kept, repeats: twice })
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (c === r) continue
        g.set(r, c, `${r + 1}${c + 1}`)
        g.role(r, c, c > r ? 'window' : 'dim')
        if (c > r) kept++
        else twice++
      }
      const back = r ? ` ${Array.from({ length: r }, (_, i) => `${r + 1}${i + 1}`).join(', ')} ${r > 1 ? 'are' : 'is'} old news: we have ${r > 1 ? 'them' : 'it'} the other way round.` : ''
      t.step('row', `First pick ${r + 1}: ${N - 1 - r ? `${N - 1 - r} new pair${N - 1 - r > 1 ? 's' : ''}.` : 'no new pair.'}${back}`, { different: kept, repeats: twice })
    }
    t.step('done', `${kept + twice} entries, but only ${kept} different pairs. In every new pair the second number is larger than the first. If we only ever pick a larger number, no repeat is written at all.`, { different: kept, repeats: twice })
  },
})

/* ───────────── Crossing out digits ───────────── */

export const bkCrossOut = story({
  id: 'bk-cross-out',
  title: 'Which digits can go in this square?',
  blurb: 'A 4 × 4 sudoku. Look along the row, down the column and around the box, and cross out what you see.',
  legend: { active: 'the square we are filling', window: 'the squares we look at', dim: 'crossed out' },
  inputs: [],
  plain: [
    ['start', 'choose an empty square: digits 1 to 4 are possible'],
    ['row', 'cross out the digits of its row'],
    ['col', 'cross out the digits of its column'],
    ['box', 'cross out the digits of its 2 × 2 box'],
    ['one', 'one digit left: write it'],
    ['two', 'more than one left: try one, and remember to come back'],
  ],
  play: (t) => {
    const b = [['', 2, '', ''], ['', 1, '', ''], [4, '', '', ''], ['', '', '', '']]
    const g = t.grid('board', b, { label: 'sudoku with digits 1 to 4' })
    const d = t.array('digits', [1, 2, 3, 4], { label: 'digits that are still possible' })
    const look = (r: number, c: number, step: 'row' | 'col' | 'box', what: string) => {
      const cells: [number, number][] = []
      for (let k = 0; k < 4; k++) cells.push(step === 'row' ? [r, k] : step === 'col' ? [k, c] : [(r & 2) + (k >> 1), (c & 2) + (k & 1)])
      g.clear()
      const seen = cells.filter(([x, y]) => x !== r || y !== c).map(([x, y]) => {
        g.role(x, y, 'window')
        return Number(b[x][y])
      }).filter(Boolean)
      g.role(r, c, 'active')
      seen.forEach((v) => d.role(v - 1, 'dim'))
      t.step(step, `${what} holds ${seen.length ? seen.sort().join(' and ') : 'nothing yet'}.${seen.length ? ' Cross out.' : ''}`)
    }
    g.role(0, 0, 'active')
    t.step('start', 'The corner is empty. Before looking around, 1, 2, 3 and 4 are all possible.')
    look(0, 0, 'row', 'The row')
    look(0, 0, 'col', 'The column')
    look(0, 0, 'box', 'The box')
    b[0][0] = 3
    g.clear().set(0, 0, 3)
    g.role(0, 0, 'active')
    t.step('one', 'Only 3 is left. Write it. This was no guess: nothing else is allowed.')
    d.clear()
    g.clear().role(0, 2, 'active')
    t.step('start', 'Next square in the same row. Again all four digits are possible at first.')
    look(0, 2, 'row', 'The row')
    look(0, 2, 'col', 'The column')
    t.step('two', '1 and 4 are both allowed. We try 1 and go on. If a later square runs out of digits, we come back here and try 4.')
  },
})

/* ───────────── Where can a word begin? ───────────── */

export const bkWordStarts = story({
  id: 'bk-word-starts',
  title: 'How many paths are worth walking?',
  blurb: 'Count every path of three squares in a small grid, then count only those that spell the word as they go.',
  legend: { active: 'starting square', dim: 'wrong first letter' },
  inputs: [],
  plain: [
    ['start', 'we look for CAT, without reading the letters first'],
    ['from', 'from each square, count all paths of 3 squares'],
    ['first', 'now read the first letter before walking'],
    ['next', 'and read every next letter before stepping'],
  ],
  play: (t) => {
    const rows = ['CAS', 'ATO']
    const g = t.grid('letters', rows.map((r) => [...r]), { label: 'find CAT' })
    const c = t.grid('paths', rows.map((r) => [...r].map(() => '')), { label: 'paths of 3 squares from here' })
    const near = (r: number, k: number) => [[r, k + 1], [r + 1, k], [r, k - 1], [r - 1, k]].filter(([x, y]) => rows[x]?.[y])
    const count = (r: number, k: number) => near(r, k).reduce((n, [x, y]) => n + near(x, y).filter(([u, v]) => u !== r || v !== k).length, 0)
    let all = 0
    t.step('start', 'The word has 3 letters. Suppose we walk every path of 3 squares and read it at the end.', { paths: 0 })
    for (let r = 0; r < 2; r++)
      for (let k = 0; k < 3; k++) {
        const n = count(r, k)
        all += n
        g.clear().role(r, k, 'active')
        c.set(r, k, n)
        t.step('from', `Starting on ${rows[r][k]}: ${n} different paths.`, { paths: all })
      }
    g.clear()
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) if (rows[r][k] !== 'C') g.role(r, k, 'dim')
    g.role(0, 0, 'active')
    t.step('first', `${all} paths. But the word begins with C, and there is only one C. ${all - count(0, 0)} paths were hopeless from their first square.`, { paths: count(0, 0) })
    g.clear().role(0, 0, 'active')
    const good = near(0, 0).filter(([x, y]) => rows[x][y] === 'A').flatMap(([x, y]) => near(x, y).filter(([u, v]) => rows[u][v] === 'T')).length
    t.step('next', `From C, step only onto an A, and from there only onto a T. That leaves ${good} paths, and both spell CAT. Read before you step.`, { paths: good })
  },
})

/* ───────────── Where to cut a tree ───────────── */

export const bkCutTree = story({
  id: 'bk-cut-tree',
  title: 'The same cut, high and low',
  blurb: 'A search tree with two choices per level. Remove one branch near the leaves, then one near the root.',
  legend: { active: 'the cut', dim: 'never built' },
  inputs: [],
  plain: [
    ['full', 'without cuts, every node is built'],
    ['cut', 'cut one branch and count what disappears'],
    ['done', 'compare'],
  ],
  play: (t) => {
    const T = t.tree('search', { label: 'every node is one partial answer' })
    const ids: string[] = []
    for (let i = 0; i < 15; i++) ids.push(T.node(i ? (i % 2 ? 'a' : 'b') : '·'))
    T.setRoot(ids[0])
    for (let i = 0; i < 7; i++) {
      T.setChild(ids[i], 0, ids[2 * i + 1])
      T.setChild(ids[i], 1, ids[2 * i + 2])
    }
    t.step('full', 'Three decisions, two options each. The search builds 15 nodes.', { built: 15 })
    const below = (i: number): number[] => (i > 14 ? [] : [i, ...below(2 * i + 1), ...below(2 * i + 2)])
    const cut = (i: number, where: string) => {
      const gone = below(i)
      T.clear()
      gone.slice(1).forEach((k) => T.role(ids[k], 'dim'))
      T.role(ids[i], 'active')
      t.step('cut', `Say no ${where}: ${gone.length} node${gone.length > 1 ? 's' : ''} saved, ${15 - gone.length} still built.`, { built: 15 - gone.length })
    }
    cut(14, 'at the last decision')
    cut(6, 'one decision earlier')
    cut(2, 'at the first decision')
    T.clear()
    t.step('done', 'The same “no” saved 1, 3 or 7 nodes. Each level higher doubles it and more. So ask the question that is most likely to say no as early as you can.')
  },
})

export const algorithmsIntro = [bkMaze, bkPizzaMenu, bkPhotoLine, bkTeamTwice, bkQueenReach, bkCrossOut, bkWordStarts, bkCutTree]
