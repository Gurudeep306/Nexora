import type { PackSlips } from '../../pack'
import right from '../solutions/java'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('for (int c = 0; c < cols; c++) {\n            int total', 'for (int r = 0; r < rows; r++) {\n            int total').replace('            for (int r = 0; r < rows; r++) {\n                total', '            for (int c = 0; c < cols; c++) {\n                total'),
    'runs-on': right['col-sums'].replace('        for (int c = 0; c < cols; c++) {\n            int total = 0;', '        int total = 0;\n        for (int c = 0; c < cols; c++) {'),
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
