import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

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

export const algorithmsIntro = [bkMaze, bkQueenReach]
