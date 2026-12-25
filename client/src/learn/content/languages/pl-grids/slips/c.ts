import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('for (int c = 0; c < cols; c++) {\n        int total', 'for (int r = 0; r < rows; r++) {\n        int total').replace('        for (int r = 0; r < rows; r++) {\n            total', '        for (int c = 0; c < cols; c++) {\n            total'),
    'runs-on': right['col-sums'].replace('    for (int c = 0; c < cols; c++) {\n        int total = 0;', '    int total = 0;\n    for (int c = 0; c < cols; c++) {'),
    'one-total': swap(right['col-sums'], ['    for (int c = 0; c < cols; c++) {\n        int total = 0;', '    int total = 0;\n    for (int c = 0; c < cols; c++) {'], ['        printf("%d\\n", total);\n    }', '    }\n    printf("%d\\n", total);']),
    'every-step': swap(right['col-sums'], ['            total += g[r][c];\n        }\n        printf("%d\\n", total);', '            total += g[r][c];\n            printf("%d\\n", total);\n        }']),
  },
  reshape: {
    'breaks-early': right.reshape.replace('(i + 1) % width', 'i % width'),
    'one-line': right.reshape.replace('(i + 1) % width == 0', '0'),
    'line-first': swap(right.reshape, ['        printf("%d ", xs[i]);\n        if ((i + 1) % width == 0) printf("\\n");', '        if ((i + 1) % width == 0) printf("\\n");\n        printf("%d ", xs[i]);']),
  },
  peak: {
    'later-tie': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] >= g[br][bc]'),
    'from-zero': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] > g[br][bc] && g[r][c] > 0'),
    'column-first': swap(right.peak, ['printf("%d %d\\n", br, bc)', 'printf("%d %d\\n", bc, br)']),
    'from-one': swap(right.peak, ['printf("%d %d\\n", br, bc)', 'printf("%d %d\\n", br + 1, bc + 1)']),
    height: swap(right.peak, ['printf("%d %d\\n", br, bc)', 'printf("%d\\n", g[br][bc])']),
    'by-columns': swap(right.peak, ['    for (int r = 0; r < rows; r++) {\n        for (int c = 0; c < cols; c++) {\n            if', '    for (int c = 0; c < cols; c++) {\n        for (int r = 0; r < rows; r++) {\n            if']),
  },
}
export default slips
