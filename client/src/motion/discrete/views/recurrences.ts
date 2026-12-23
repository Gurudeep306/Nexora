/* Nexora Motion, discrete: the views of chapter 10. The drawings are in ../recurrences/. How to write one: docs/ui/discrete-figures.md. */
import { view, type Control, type Views } from '../../compiler/view.ts'
import { gapTask, type Gaps } from '../inclusion/tasks.ts'
import { calls, endings, fibonacciRows, hanoi, holding, least, loops, matched, reach, run, tiles } from '../recurrences/find.ts'
import { coefficient, convolve, moves, movesForm, over1, pieces, product, split, whole1 } from '../recurrences/series.ts'
import { digits, forced, fromRoots, growth, josephus, levels, roots, shift, steps, unroll } from '../recurrences/solve.ts'

interface Tries { tries: string[] }
const text = (tries: string[], label: string, max = 30): Control[] => [{ kind: 'text', key: 't', label, tries, max }]
const number = (label: string, min: number, max: number, value: number, key = 'n'): Control => ({ kind: 'number', key, label, min, max, value })

export const views: Views = {
  endings: view<{ n: number; bad: string; abc?: string }>({
    controls: (d) => (d.abc ? [number('n', 2, 3, d.n)] : [number('n', d.bad.length, 5, d.n), { kind: 'choice', key: 'bad', label: 'Forbidden', options: [['11', 'No 11'], ['00', 'No 00'], ...(d.bad.length > 2 ? [[d.bad, `No ${d.bad}`] as [string, string]] : [])], value: d.bad }]),
    make: (d, i) => endings(+i.n, i.bad ?? d.bad, d.abc ?? '01'),
  }),
  holding: view<{ n: number; k: number }>({ controls: (d) => [number('n', d.k, 5, d.n)], make: (d, i) => holding(+i.n, d.k) }),
  matched: view<Tries>({ controls: (d) => text(d.tries, 'Your own pattern of 2 to 4 bits', 4), make: (_, i) => matched(i.t) }),
  tiles: view<Tries>({ controls: (d) => text(d.tries, 'Your own, such as 4: 1 2', 12), make: (_, i) => tiles(i.t) }),
  run: view<Tries & { upto: number; from?: number; name?: string }>({ controls: (d) => text(d.tries, 'Your own, such as 1, 2; 1, 3 or 2a + 1; 1'), make: (d, i) => run(i.t, d.upto, d.from ?? 0, d.name) }),
  loops: view<{ start: number; op?: string; bound?: string }>({
    controls: (d) => [{ kind: 'choice', key: 'op', label: 'The loop', options: [['add', 'adds f(n − 1)'], ['times', 'multiplies']], value: d.op ?? 'add' }, { kind: 'choice', key: 'b', label: 'How often', options: [['n', 'n times'], ['2', '2 times']], value: d.bound ?? 'n' }],
    make: (d, i) => loops(i.op, i.b, d.start),
  }),
  calls: view<{ n: number; back: number[] }>({ controls: (d) => [number('n', 2, d.n, d.n)], make: (d, i) => calls(+i.n, d.back) }),
  hanoi: view({ controls: () => [number('Discs', 2, 3, 3)], make: (_, i) => hanoi(+i.n) }),
  fibonacciRows: view<{ by: number }>({ controls: (d) => [{ kind: 'choice', key: 'd', label: 'Divisible by', options: [['2', '2'], ['3', '3'], ['5', '5']], value: String(d.by) }], make: (_, i) => fibonacciRows(+i.d) }),
  least: view<{ back: number; op?: string }>({ controls: (d) => [number('Looks back', 2, 3, d.back), { kind: 'choice', key: 'op', label: 'Takes the', options: [['min', 'smallest'], ['max', 'largest']], value: d.op ?? 'min' }], make: (_, i) => least(+i.n, i.op) }),
  reach: view<Tries & { bases: number }>({ controls: (d) => [...text(d.tries, 'How far back the step looks, such as 1 2', 7), number('Base cases', 1, 4, d.bases)], make: (_, i) => reach(i.t, +i.n) }),
  unroll: view<Tries & { n: number; from?: number }>({ controls: (d) => text(d.tries, 'Your own, such as a + 2n; 1'), make: (d, i) => unroll(i.t, d.n, d.from ?? 0) }),
  steps: view<{ of: string; k: number }>({ controls: (d) => [number('Largest value', 2, 5, d.k)], make: (d, i) => steps(d.of, +i.n) }),
  shift: view<Tries & { from?: number }>({ controls: (d) => text(d.tries, 'Your own, such as 3a + 4; 1'), make: (d, i) => shift(i.t, d.from ?? 0) }),
  levels: view<{ c: number; k: number; add: number }>({ controls: (d) => [number('Calls', 1, 4, d.c, 'c'), number('Halvings', 1, 5, d.k)], make: (d, i) => levels(+i.c, +i.n, d.add) }),
  roots: view<Tries>({ controls: (d) => text(d.tries, 'Your own, such as 5, −6; 1, 2'), make: (_, i) => roots(i.t) }),
  fromRoots: view<Tries>({ controls: (d) => text(d.tries, 'Your own roots, such as 2, −1', 12), make: (_, i) => fromRoots(i.t) }),
  growth: view<Tries>({ controls: (d) => text(d.tries, 'Your own, such as 5, −6; 1, 2'), make: (_, i) => growth(i.t) }),
  digits: view<Tries & { rule?: string }>({ controls: (d) => [...text(d.tries, 'Your own number, 1 to 127', 3), { kind: 'choice', key: 'r', label: 'Rule', options: [['circle', '2f − 1, 2f + 1'], ['ones', 'f, f + 1'], ['length', 'f + 1, f + 1']], value: d.rule ?? 'circle' }], make: (_, i) => digits(i.t, i.r) }),
  josephus: view<{ n: number }>({ controls: (d) => [number('People', 3, 10, d.n)], make: (_, i) => josephus(+i.n) }),
  forced: view<Tries>({ controls: (d) => text(d.tries, 'Your own, such as 3a + 2n; 1'), make: (_, i) => forced(i.t) }),
  pieces: view<Tries>({ controls: (d) => text(d.tries, 'Your own, such as 2n + 3 or 3^n − 1', 24), make: (_, i) => pieces(i.t) }),
  moves: view<{ moves: string[][] }>({ controls: (d) => (d.moves.length > 1 ? [{ kind: 'choice', key: 'm', label: 'Goal', options: d.moves.map((x, i) => [String(i), movesForm(x)]) }] : []), make: (d, i) => moves(d.moves[Number(i.m ?? 0)]) }),
  product: view<Tries>({ controls: (d) => text(d.tries, 'Your own two rows, such as 1 2, 1 1 1'), make: (_, i) => product(i.t) }),
  coefficient: view<Tries>({ controls: (d) => text(d.tries, 'Your own, such as 0+ 0+ 2+ = 6'), make: (_, i) => coefficient(i.t) }),
  convolve: view<Tries>({ controls: (d) => text(d.tries, 'Your own, such as 0-1 0-2 0+ = 5'), make: (_, i) => convolve(i.t) }),
  over: view<Tries>({ controls: (d) => text(d.tries, 'Your own: top; power below, such as 1 1; 3', 16), make: (_, i) => over1(i.t) }),
  whole: view<Tries>({ controls: (d) => text(d.tries, 'Your own, such as 3a + 2; 1 or 1, 1; 0, 1'), make: (_, i) => whole1(i.t) }),
  split: view<Tries>({ controls: (d) => text(d.tries, 'Your own: top; two factors, such as 1 0; 2 3', 16), make: (_, i) => split(i.t) }),
  gaps: view<Gaps>({ task: (d) => gapTask(d, views) }),
}
