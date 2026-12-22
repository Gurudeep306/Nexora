import type { PackSlips } from '../../pack'
import right from '../solutions/go'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('c := 0; c < cols; c++', 'r := 0; r < ROWS; r++').replace('r := 0; r < rows; r++', 'c := 0; c < cols; c++').replace('ROWS', 'rows'),
    'runs-on': right['col-sums'].replace('\tfor c := 0; c < cols; c++ {\n\t\ttotal := 0', '\ttotal := 0\n\tfor c := 0; c < cols; c++ {'),
  },
  reshape: {
    'breaks-early': right.reshape.replace('(i+1)%width', 'i%width'),
    'one-line': right.reshape.replace('(i+1)%width == 0', 'i < 0'),
  },
  peak: {
    'later-tie': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] >= g[br][bc]'),
    'from-zero': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] > g[br][bc] && g[r][c] > 0'),
  },
}
export default slips
