import type { PackSlips } from '../../pack'
import right from '../solutions/python'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('for c in range(cols)', 'for r in range(ROWS)').replace('for r in range(rows):\n        total', 'for c in range(cols):\n        total').replace('ROWS', 'rows'),
    'runs-on': right['col-sums'].replace('for c in range(cols):\n    total = 0', 'total = 0\nfor c in range(cols):'),
  },
  reshape: {
    'breaks-early': right.reshape.replace('(i + 1) % width', 'i % width'),
    'one-line': right.reshape.replace('(i + 1) % width == 0', 'False'),
  },
  peak: {
    'later-tie': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] >= g[br][bc]'),
    'from-zero': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] > g[br][bc] and g[r][c] > 0'),
  },
}
export default slips
