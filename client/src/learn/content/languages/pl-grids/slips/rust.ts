import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('for c in 0..cols', 'for r in 0..ROWS').replace('for r in 0..rows', 'for c in 0..cols').replace('ROWS', 'rows'),
    'runs-on': right['col-sums'].replace('    for c in 0..cols {\n        let mut total = 0;', '    let mut total = 0;\n    for c in 0..cols {'),
    'one-total': swap(right['col-sums'], ['    for c in 0..cols {\n        let mut total = 0;', '    let mut total = 0;\n    for c in 0..cols {'], ['        println!("{total}");\n    }', '    }\n    println!("{total}");']),
    'every-step': swap(right['col-sums'], ['            total += g[r][c];\n        }\n        println!("{total}");', '            total += g[r][c];\n            println!("{total}");\n        }']),
  },
  reshape: {
    'breaks-early': right.reshape.replace('(i + 1) % width', 'i % width'),
    'one-line': right.reshape.replace('(i + 1) % width == 0', 'i < 0'),
    'line-first': swap(right.reshape, ['        print!("{x} ");\n        if (i + 1) % width == 0 {\n            println!();\n        }', '        if (i + 1) % width == 0 {\n            println!();\n        }\n        print!("{x} ");']),
  },
  peak: {
    'later-tie': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] >= g[br][bc]'),
    'from-zero': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] > g[br][bc] && g[r][c] > 0'),
    'column-first': swap(right.peak, ['println!("{br} {bc}")', 'println!("{bc} {br}")']),
    'from-one': swap(right.peak, ['println!("{br} {bc}")', 'println!("{} {}", br + 1, bc + 1)']),
    height: swap(right.peak, ['println!("{br} {bc}")', 'println!("{}", g[br][bc])']),
    'by-columns': swap(right.peak, ['    for r in 0..rows {\n        for c in 0..cols {', '    for c in 0..cols {\n        for r in 0..rows {']),
  },
}
export default slips
