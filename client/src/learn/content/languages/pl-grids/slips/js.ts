import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('let c = 0; c < cols; c++', 'let r = 0; r < ROWS; r++').replace('let r = 0; r < rows; r++', 'let c = 0; c < cols; c++').replace('ROWS', 'rows'),
    'runs-on': right['col-sums'].replace('for (let c = 0; c < cols; c++) {\n  let total = 0;', 'let total = 0;\nfor (let c = 0; c < cols; c++) {'),
    'one-total': swap(right['col-sums'], ['for (let c = 0; c < cols; c++) {\n  let total = 0;', 'let total = 0;\nfor (let c = 0; c < cols; c++) {'], ['  console.log(total);\n}', '}\nconsole.log(total);']),
    'every-step': swap(right['col-sums'], ['    total += g[r][c];\n  }\n  console.log(total);', '    total += g[r][c];\n    console.log(total);\n  }']),
  },
  reshape: {
    'breaks-early': right.reshape.replace('(i + 1) % width', 'i % width'),
    'one-line': right.reshape.replace('(i + 1) % width === 0', 'i < 0'),
    'line-first': swap(right.reshape, ['  process.stdout.write(xs[i] + " ");\n  if ((i + 1) % width === 0) console.log();', '  if ((i + 1) % width === 0) console.log();\n  process.stdout.write(xs[i] + " ");']),
  },
  peak: {
    'later-tie': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] >= g[br][bc]'),
    'from-zero': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] > g[br][bc] && g[r][c] > 0'),
    'column-first': swap(right.peak, ['console.log(br, bc)', 'console.log(bc, br)']),
    'from-one': swap(right.peak, ['console.log(br, bc)', 'console.log(br + 1, bc + 1)']),
    height: swap(right.peak, ['console.log(br, bc)', 'console.log(g[br][bc])']),
    'by-columns': swap(right.peak, ['for (let r = 0; r < rows; r++) {\n  for (let c = 0; c < cols; c++) {', 'for (let c = 0; c < cols; c++) {\n  for (let r = 0; r < rows; r++) {']),
  },
}
export default slips
