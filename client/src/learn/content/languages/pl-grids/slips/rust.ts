import type { PackSlips } from '../../pack'
import right from '../solutions/rust'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('for c in 0..cols', 'for r in 0..ROWS').replace('for r in 0..rows', 'for c in 0..cols').replace('ROWS', 'rows'),
    'runs-on': right['col-sums'].replace('    for c in 0..cols {\n        let mut total = 0;', '    let mut total = 0;\n    for c in 0..cols {'),
  },
  reshape: {
    'breaks-early': right.reshape.replace('(i + 1) % width', 'i % width'),
    'one-line': right.reshape.replace('(i + 1) % width == 0', 'i < 0'),
  },
  peak: {
    'later-tie': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] >= g[br][bc]'),
    'from-zero': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] > g[br][bc] && g[r][c] > 0'),
  },
}
export default slips
