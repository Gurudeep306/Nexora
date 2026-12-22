import type { PackSlips } from '../../pack'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('let c = 0; c < cols; c++', 'let r = 0; r < ROWS; r++').replace('let r = 0; r < rows; r++', 'let c = 0; c < cols; c++').replace('ROWS', 'rows'),
    'runs-on': right['col-sums'].replace('for (let c = 0; c < cols; c++) {\n  let total = 0;', 'let total = 0;\nfor (let c = 0; c < cols; c++) {'),
  },
  reshape: {
    'breaks-early': right.reshape.replace('(i + 1) % width', 'i % width'),
    'one-line': right.reshape.replace('(i + 1) % width === 0', 'i < 0'),
  },
  peak: {
    'later-tie': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] >= g[br][bc]'),
    'from-zero': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] > g[br][bc] && g[r][c] > 0'),
  },
}
export default slips
