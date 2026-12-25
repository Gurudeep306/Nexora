import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  edge: {
    corners: swap(s.edge, ['                if (r == 0 || r == rows - 1 || c == 0 || c == cols - 1) {\n                    flowers += g[r][c];\n                }', '                if (r == 0 || r == rows - 1) flowers += g[r][c];\n                if (c == 0 || c == cols - 1) flowers += g[r][c];']),
    'two-walls': swap(s.edge, ['1 || c == 0 || c == cols - 1)', '1)']),
    all: swap(s.edge, ['                if (r == 0 || r == rows - 1 || c == 0 || c == cols - 1) {\n                    flowers += g[r][c];\n                }', '                flowers += g[r][c];']),
  },
  snake: {
    straight: swap(s.snake, ['                int house = r * cols + c + 1;\n                if (r % 2 == 1) {\n                    house = r * cols + (cols - c);\n                }', '                int house = r * cols + c + 1;']),
    'turned-first': swap(s.snake, ['2 == 1)', '2 == 0)']),
  },
  around: {
    yourself: swap(s.around, ['                boolean own = r == row && c == col;\n                if (inside && !own) {', '                if (inside) {']),
    four: swap(s.around, ['                boolean own = r == row && c == col;\n                if (inside && !own) {', '                boolean own = r != row && c != col;\n                if (inside && !own && !(r == row && c == col)) {']),
    edges: swap(s.around, ['>= 0 && r < rows && c >=', '> 0 && r < rows && c >']),
  },
  photo: {
    mirrored: swap(s.photo, ['rows - 1; r >= 0; r--)', '0; r < rows; r++)']),
    left: swap(s.photo, ['        for (int c = 0; c < cols; c++) {\n            for (int r = rows - 1; r >= 0; r--) {', '        for (int c = cols - 1; c >= 0; c--) {\n            for (int r = 0; r < rows; r++) {']),
  },
}
export default slips
