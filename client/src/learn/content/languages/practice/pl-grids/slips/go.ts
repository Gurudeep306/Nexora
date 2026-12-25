import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  edge: {
    corners: swap(s.edge, ['\t\t\tif r == 0 || r == rows-1 || c == 0 || c == cols-1 {', '\t\t\tif r == 0 || r == rows-1 {\n\t\t\t\tflowers += x\n\t\t\t}\n\t\t\tif c == 0 || c == cols-1 {']),
    'two-walls': swap(s.edge, ['\t\tfor c, x := range row {\n\t\t\tif r == 0 || r == rows-1 || c == 0 || c == cols-1 {', '\t\tfor _, x := range row {\n\t\t\tif r == 0 || r == rows-1 {']),
    all: swap(s.edge, ['\tfor r, row := range g {\n\t\tfor c, x := range row {\n\t\t\tif r == 0 || r == rows-1 || c == 0 || c == cols-1 {\n\t\t\t\tflowers += x\n\t\t\t}', '\tfor _, row := range g {\n\t\tfor _, x := range row {\n\t\t\tflowers += x']),
  },
  snake: {
    straight: swap(s.snake, ['\t\t\thouse := r*cols + c + 1\n\t\t\tif r%2 == 1 {\n\t\t\t\thouse = r*cols + (cols - c)\n\t\t\t}', '\t\t\thouse := r*cols + c + 1']),
    'turned-first': swap(s.snake, ['r%2 == 1', 'r%2 == 0']),
  },
  around: {
    yourself: swap(s.around, ['\t\t\town := r == row && c == col\n\t\t\tif inside && !own {', '\t\t\tif inside {']),
    four: swap(s.around, ['\t\t\town := r == row && c == col\n\t\t\tif inside && !own {', '\t\t\town := r != row && c != col\n\t\t\tif inside && !own && !(r == row && c == col) {']),
    edges: swap(s.around, ['>= 0 && r < rows && c >=', '> 0 && r < rows && c >']),
  },
  photo: {
    mirrored: swap(s.photo, ['rows - 1; r >= 0; r--', '0; r < rows; r++']),
    left: swap(s.photo, ['\tfor c := 0; c < cols; c++ {\n\t\tfor r := rows - 1; r >= 0; r-- {', '\tfor c := cols - 1; c >= 0; c-- {\n\t\tfor r := 0; r < rows; r++ {']),
  },
}
export default slips
