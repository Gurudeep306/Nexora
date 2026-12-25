import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('for c in range(cols)', 'for r in range(ROWS)').replace('for r in range(rows):\n        total', 'for c in range(cols):\n        total').replace('ROWS', 'rows'),
    'runs-on': right['col-sums'].replace('for c in range(cols):\n    total = 0', 'total = 0\nfor c in range(cols):'),
    'one-total': swap(right['col-sums'], ['for c in range(cols):\n    total = 0', 'total = 0\nfor c in range(cols):'], ['    print(total)', 'print(total)']),
    'every-step': swap(right['col-sums'], ['    print(total)', '        print(total)']),
  },
  reshape: {
    'breaks-early': right.reshape.replace('(i + 1) % width', 'i % width'),
    'one-line': right.reshape.replace('(i + 1) % width == 0', 'False'),
    'line-first': swap(right.reshape, ['    print(x, end=" ")\n    if (i + 1) % width == 0:\n        print()', '    if (i + 1) % width == 0:\n        print()\n    print(x, end=" ")']),
  },
  peak: {
    'later-tie': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] >= g[br][bc]'),
    'from-zero': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] > g[br][bc] and g[r][c] > 0'),
    'column-first': swap(right.peak, ['print(br, bc)', 'print(bc, br)']),
    'from-one': swap(right.peak, ['print(br, bc)', 'print(br + 1, bc + 1)']),
    height: swap(right.peak, ['print(br, bc)', 'print(g[br][bc])']),
    'by-columns': swap(right.peak, ['for r in range(rows):\n    for c in range(cols):', 'for c in range(cols):\n    for r in range(rows):']),
  },
}
export default slips
