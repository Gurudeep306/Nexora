/* Nexora Motion, discrete: the views of chapter 9. The drawings are in ../inclusion/. How to write one: docs/ui/discrete-figures.md. */
import { view, type Control, type Views } from '../../compiler/view.ts'
import { avoid, fill, friends, pairs, runs, unlucky } from '../inclusion/boxes.ts'
import { blocks, floors, gcds, mesh, strike, totient } from '../inclusion/multiples.ts'
import { exactly, groups, overlap } from '../inclusion/sets.ts'
import { cubes, ends, halves, oddEven, square, stairs, telescope, triangle, turned } from '../inclusion/sums.ts'
import { gapTask, type Gaps } from '../inclusion/tasks.ts'
import { closedWord, fixed, nobody, onto, ontoSum, stirling } from '../inclusion/words.ts'

type Names = Record<string, string>
const text = (tries: string[], label: string, max = 40): Control[] => [{ kind: 'text', key: 't', label, tries, max }]
/** One number the reader sets. */
const number = (label: string, min: number, max: number, value: number, key = 'n'): Control => ({ kind: 'number', key, label, min, max, value })

export const views: Views = {
  groups: view<{ tries: string[]; names?: Names; see?: 'count' | 'fill' }>({
    controls: (d) => [...text(d.tries, 'Your own: A B C, AB AC BC, ABC, everyone'), { kind: 'choice', key: 'see', label: 'What to show', options: [['count', 'How often counted'], ['fill', 'Fill the regions']], value: d.see ?? 'count' }],
    make: (d, i) => groups(d.names, i.t, i.see),
  }),
  exactly: view<{ tries: string[]; names?: Names; ask?: string }>({
    controls: (d) => [...text(d.tries, 'Your own: A B C, AB AC BC, ABC'), { kind: 'choice', key: 'ask', label: 'Which regions', options: [['one', 'Exactly one'], ['two', 'Exactly two'], ['more', 'At least two']], value: d.ask ?? 'two' }],
    make: (d, i) => exactly(d.names, i.t, i.ask),
  }),
  overlap: view<{ sizes: number[] }>({
    controls: (d) => d.sizes.map((s, i) => number('ABC'[i], 1, 9, s, 'abc'[i])),
    make: (d, i) => overlap(d.sizes.map((_, k) => Number(i['abc'[k]]))),
  }),
  strike: view<{ tries: string[] }>({ controls: (d) => text(d.tries, 'Your own, such as 30: 2 3 5'), make: (_, i) => strike(i.t) }),
  floors: view<{ tries: string[]; want?: 'some' | 'none' }>({ controls: (d) => text(d.tries, 'Your own, such as 100: 4 6'), make: (d, i) => floors(i.t, d.want ?? 'some') }),
  blocks: view<{ tries: string[] }>({ controls: (d) => text(d.tries, 'Your own, such as 200: 3 5'), make: (_, i) => blocks(i.t) }),
  totient: view<{ tries: string[] }>({ controls: (d) => text(d.tries, 'Your own number, 2 to 48', 2), make: (_, i) => totient(i.t) }),
  mesh: view<{ tries: string[] }>({ controls: (d) => text(d.tries, 'Your own two numbers, such as 4 5', 5), make: (_, i) => mesh(i.t) }),
  gcds: view<{ tries: string[] }>({ controls: (d) => text(d.tries, 'Your own number, 2 to 24', 2), make: (_, i) => gcds(i.t) }),
  onto: view<{ size?: string }>({
    controls: (d) => [{ kind: 'choice', key: 's', label: 'Inputs and outputs', options: [['3 2', '3 → 2'], ['4 2', '4 → 2'], ['3 3', '3 → 3']], value: d.size ?? '3 3' }],
    make: (_, i) => onto(...(i.s.split(' ').map(Number) as [number, number])),
  }),
  ontoSum: view<{ n: number; k: number }>({ controls: (d) => [number('Inputs', 1, 7, d.n), number('Outputs', 1, 5, d.k, 'k')], make: (_, i) => ontoSum(+i.n, +i.k) }),
  stirling: view<{ n: number; k: number }>({ controls: (d) => [number('Inputs', d.k, 6, d.n), number('Outputs', 1, d.n, d.k, 'k')], make: (_, i) => stirling(+i.n, +i.k) }),
  nobody: view<{ n: number }>({ controls: (d) => [number('People', 3, 5, d.n)], make: (_, i) => nobody(+i.n) }),
  fixed: view<{ n: number }>({ controls: (d) => [number('Numbers', 3, 4, d.n)], make: (_, i) => fixed(+i.n) }),
  closedWord: view<{ tries: string[] }>({ controls: (d) => text(d.tries, 'Your own word, 3 to 5 letters', 5), make: (_, i) => closedWord(i.t) }),
  fill: view<{ kinds: number; goal: number; names?: string[] }>({ controls: (d) => [number('Kinds', 2, 6, d.kinds), number('Alike', 2, 5, d.goal, 'r')], make: (d, i) => fill(+i.n, +i.r, d.names) }),
  unlucky: view<{ tries: string[]; want?: string; goal: number; most: number }>({
    controls: (d) => [...text(d.tries, 'Your own, such as red 3, blue 10'), { kind: 'choice', key: 'w', label: 'What we want', options: [['alike', 'Alike'], ['first', 'The first kind'], ['every', 'One of each']], value: d.want ?? 'alike' }, number('How many', 1, d.most, d.goal, 'r')],
    make: (_, i) => unlucky(i.t, i.w, +i.r),
  }),
  runs: view<{ tries: string[] }>({ controls: (d) => text(d.tries, 'Your own 3 to 6 numbers', 24), make: (_, i) => runs(i.t) }),
  pairs: view<{ tries: string[]; rule: string; n: number }>({ controls: (d) => text(d.tries, `Your own picks from 1 to ${2 * d.n}`, 24), make: (d, i) => pairs(i.t, d.rule, d.n) }),
  friends: view<{ tries: string[] }>({ controls: (d) => text(d.tries, 'Your own friendships, such as ab bc', 44), make: (_, i) => friends(i.t) }),
  avoid: view<{ n: number; rule: string }>({ task: (d) => avoid(d.n, d.rule) }),
  square: view<{ n: number }>({ controls: (d) => [number('n', 2, 6, d.n)], make: (_, i) => square(+i.n) }),
  stairs: view<{ n: number }>({ controls: (d) => [number('n', 2, 5, d.n)], make: (_, i) => stairs(+i.n) }),
  cubes: view({ controls: () => [number('n', 2, 3, 3)], make: (_, i) => cubes(+i.n) }),
  turned: view<{ n: number }>({ controls: (d) => [number('n', 2, 6, d.n)], make: (_, i) => turned(+i.n) }),
  ends: view<{ tries: string[] }>({ controls: (d) => text(d.tries, 'Your own, with equal steps', 30), make: (_, i) => ends(i.t) }),
  oddEven: view<{ n: number }>({ controls: (d) => [number('k', 2, 6, d.n)], make: (_, i) => oddEven(+i.n) }),
  telescope: view<{ kind: string; n: number }>({ controls: (d) => [number('n', 3, 6, d.n)], make: (d, i) => telescope(d.kind, +i.n) }),
  triangle: view<{ kind: string; n: number }>({ controls: (d) => [number('n', 2, 4, d.n)], make: (d, i) => triangle(d.kind, +i.n) }),
  halves: view<{ n: number }>({ controls: (d) => [number('Groups', 2, 4, d.n)], make: (_, i) => halves(+i.n) }),
  gaps: view<Gaps>({ task: (d) => gapTask(d, views) }),
}
