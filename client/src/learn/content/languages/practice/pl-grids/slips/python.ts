import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  edge: {
    corners: swap(s.edge, ['        if r == 0 or r == rows - 1 or c == 0 or c == cols - 1:', '        if r == 0 or r == rows - 1:\n            flowers += g[r][c]\n        if c == 0 or c == cols - 1:']),
    'two-walls': swap(s.edge, ['1 or c == 0 or c == cols - 1:', '1:']),
    all: swap(s.edge, ['        if r == 0 or r == rows - 1 or c == 0 or c == cols - 1:\n            flowers += g[r][c]', '        flowers += g[r][c]']),
  },
  snake: {
    straight: swap(s.snake, ['        house = r * cols + c + 1\n        if r % 2 == 1:\n            house = r * cols + (cols - c)', '        house = r * cols + c + 1']),
    'turned-first': swap(s.snake, ['2 == 1:', '2 == 0:']),
  },
  around: {
    yourself: swap(s.around, ['        own = r == row and c == col\n        if inside and not own:', '        if inside:']),
    four: swap(s.around, ['        own = r == row and c == col\n        if inside and not own:', '        own = r != row and c != col\n        if inside and not own and not (r == row and c == col):']),
    edges: swap(s.around, ['<= r < rows and 0 <=', '< r < rows and 0 <']),
  },
  photo: {
    mirrored: swap(s.photo, ['range(rows - 1, -1, -1):', 'range(rows):']),
    left: swap(s.photo, ['for c in range(cols):\n    for r in range(rows - 1, -1, -1):', 'for c in range(cols - 1, -1, -1):\n    for r in range(rows):']),
  },
}
export default slips
