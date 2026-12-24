import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('let sum = 0', 'let sum = n'),
    'one-group': right.groups.replace('console.log(sum);', 'console.log(sum);\n  break;'),
    'runs-on': swap(right.groups, ['for (const n of it) {\n  let sum = 0;', 'let sum = 0;\nfor (const n of it) {']),
    'no-empty': swap(right.groups, ['  console.log(sum)', '  if (n > 0) console.log(sum)']),
  },
  winners: {
    'worst-first': right.winners.replace('b[1] - a[1]', 'a[1] - b[1]'),
    'from-zero': right.winners.replace('i + 1, name', 'i, name'),
    'ties-turned': swap(right.winners, ['rows.sort((a, b) => b[1] - a[1]);', 'rows.sort((a, b) => a[1] - b[1]).reverse();']),
    'marks-alone': swap(right.winners, ['const rows =', 'marks.sort((a, b) => b - a);\nconst rows ='], ['rows.sort((a, b) => b[1] - a[1]);\n', '']),
  },
  sale: {
    'old-sum': right.sale.replace('fresh.reduce', 'prices.filter((p) => p >= 100).reduce'),
    'sale-first': right.sale.replace('.filter((p) => p >= 100).map((p) => p - 10)', '.map((p) => p - 10).filter((p) => p >= 100)'),
    'above-only': right.sale.replace('>= 100', '> 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('from(n + 1)', 'from(n)'),
    'k-tries': right.mirror.replace('  .take(k)\n', '').replace('from(n + 1)\n', 'from(n + 1)\n  .take(k)\n'),
    'one-too-many': swap(right.mirror, ['.take(k)', '.take(k + 1)']),
    'ends-only': swap(right.mirror, ['String(x) === [...String(x)].reverse().join("")', 'String(x)[0] === String(x).at(-1)']),
  },
  turns: {
    'one-by-one': right.turns.replace('    going = true;\n', '    going = true;\n    break;\n'),
    'stop-together': right.turns.replace('  for (const it of both) {\n    const { value, done } = it.next();', '  const round = both.map((it) => it.next());\n  if (round.some((r) => r.done)) break;\n  for (const { value, done } of round) {'),
    'no-last-one': swap(right.turns, ['  yield 1;\n', '']),
  },
}
export default slips
