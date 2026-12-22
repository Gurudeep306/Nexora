import type { PackSlips } from '../../pack'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('let sum = 0', 'let sum = n'),
    'one-group': right.groups.replace('console.log(sum);', 'console.log(sum);\n  break;'),
  },
  winners: {
    'worst-first': right.winners.replace('b[1] - a[1]', 'a[1] - b[1]'),
    'from-zero': right.winners.replace('i + 1, name', 'i, name'),
  },
  sale: {
    'old-sum': right.sale.replace('fresh.reduce', 'prices.filter((p) => p >= 100).reduce'),
    'sale-first': right.sale.replace('.filter((p) => p >= 100).map((p) => p - 10)', '.map((p) => p - 10).filter((p) => p >= 100)'),
    'above-only': right.sale.replace('>= 100', '> 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('from(n + 1)', 'from(n)'),
    'k-tries': right.mirror.replace('  .take(k)\n', '').replace('from(n + 1)\n', 'from(n + 1)\n  .take(k)\n'),
  },
  turns: {
    'one-by-one': right.turns.replace('    going = true;\n', '    going = true;\n    break;\n'),
    'stop-together': right.turns.replace('  for (const it of both) {\n    const { value, done } = it.next();', '  const round = both.map((it) => it.next());\n  if (round.some((r) => r.done)) break;\n  for (const { value, done } of round) {'),
  },
}
export default slips
