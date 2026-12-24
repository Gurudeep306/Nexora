import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  edge: {
    corners: swap(s.edge, ['            if r == 0 || r == rows - 1 || c == 0 || c == cols - 1 {', '            if r == 0 || r == rows - 1 {\n                flowers += g[r][c];\n            }\n            if c == 0 || c == cols - 1 {']),
    'two-walls': swap(s.edge, ['|| c == 0 || c == cols - 1 {', '{']),
    all: swap(s.edge, ['            if r == 0 || r == rows - 1 || c == 0 || c == cols - 1 {\n                flowers += g[r][c];\n            }', '            flowers += g[r][c];']),
  },
  snake: {
    straight: swap(s.snake, ['            let house = if r % 2 == 0 {\n                r * cols + c + 1\n            } else {\n                r * cols + (cols - c)\n            };', '            let house = r * cols + c + 1;']),
    'turned-first': swap(s.snake, ['2 == 0', '2 == 1']),
  },
  around: {
    yourself: swap(s.around, ['            let own = r == row && c == col;\n            if near && !own {', '            if near {']),
    four: swap(s.around, ['            let own = r == row && c == col;\n            if near && !own {', '            let own = r != row && c != col;\n            if near && !own && !(r == row && c == col) {']),
    edges: swap(s.around, ['    for r in 0..rows {\n        for c in 0..cols {', '    for r in 1..rows {\n        for c in 1..cols {']),
  },
  photo: {
    mirrored: swap(s.photo, ['(0..rows).rev()', '0..rows']),
    left: swap(s.photo, ['    for c in 0..cols {\n        for r in (0..rows).rev() {', '    for c in (0..cols).rev() {\n        for r in 0..rows {']),
  },
}
export default slips
