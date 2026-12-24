import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'col-sums': {
    rows: right['col-sums'].replace('c := 0; c < cols; c++', 'r := 0; r < ROWS; r++').replace('r := 0; r < rows; r++', 'c := 0; c < cols; c++').replace('ROWS', 'rows'),
    'runs-on': right['col-sums'].replace('\tfor c := 0; c < cols; c++ {\n\t\ttotal := 0', '\ttotal := 0\n\tfor c := 0; c < cols; c++ {'),
    'one-total': swap(right['col-sums'], ['\tfor c := 0; c < cols; c++ {\n\t\ttotal := 0', '\ttotal := 0\n\tfor c := 0; c < cols; c++ {'], ['\t\tfmt.Println(total)\n\t}', '\t}\n\tfmt.Println(total)']),
    'every-step': swap(right['col-sums'], ['\t\t\ttotal += g[r][c]\n\t\t}\n\t\tfmt.Println(total)', '\t\t\ttotal += g[r][c]\n\t\t\tfmt.Println(total)\n\t\t}']),
  },
  reshape: {
    'breaks-early': right.reshape.replace('(i+1)%width', 'i%width'),
    'one-line': right.reshape.replace('(i+1)%width == 0', 'i < 0'),
    'line-first': swap(right.reshape, ['\t\tfmt.Print(x, " ")\n\t\tif (i+1)%width == 0 {\n\t\t\tfmt.Println()\n\t\t}', '\t\tif (i+1)%width == 0 {\n\t\t\tfmt.Println()\n\t\t}\n\t\tfmt.Print(x, " ")']),
  },
  peak: {
    'later-tie': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] >= g[br][bc]'),
    'from-zero': right.peak.replace('g[r][c] > g[br][bc]', 'g[r][c] > g[br][bc] && g[r][c] > 0'),
    'column-first': swap(right.peak, ['Println(br, bc)', 'Println(bc, br)']),
    'from-one': swap(right.peak, ['Println(br, bc)', 'Println(br+1, bc+1)']),
    height: swap(right.peak, ['Println(br, bc)', 'Println(g[br][bc])']),
    'by-columns': swap(right.peak, ['\tfor r := 0; r < rows; r++ {\n\t\tfor c := 0; c < cols; c++ {\n\t\t\tif', '\tfor c := 0; c < cols; c++ {\n\t\tfor r := 0; r < rows; r++ {\n\t\t\tif']),
  },
}
export default slips
