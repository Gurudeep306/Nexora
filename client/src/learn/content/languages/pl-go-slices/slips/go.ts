import { goImports } from '../../gotrack'
import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  windows: {
    'one-less': swap(right.windows, ['i+k <= len(xs)', 'i+k < len(xs)']),
    beyond: swap(right.windows, ['i+k <= len(xs)', 'i < len(xs)']),
    grows: swap(right.windows, ['xs[i : i+k]', 'xs[:i+k]']),
  },
  'head-zero': {
    overwritten: swap(right['head-zero'], ['slices.Clone(xs[:k])', 'xs[:k]'], goImports(['slices'], [])),
    'one-more': swap(right['head-zero'], ['xs[:k]', 'xs[:k+1]']),
  },
  'add-new': {
    always: swap(right['add-new'], ['\tif slices.Contains(s, x) {\n\t\treturn s\n\t}\n', ''], goImports(['slices'], [])),
    forgets: swap(right['add-new'], ['\t\treturn s\n', '\t\treturn []int{}\n']),
  },
  'no-repeats': {
    'first-gone': swap(right['no-repeats'], ['for _, x := range xs {\n\t\tif len(kept) == 0 || x != kept[len(kept)-1]', 'for i, x := range xs {\n\t\tif i > 0 && x != xs[i-1]']),
    singles: swap(right['no-repeats'], ['kept := xs[:0]', 'kept := []int{}'], ['for _, x := range xs {\n\t\tif len(kept) == 0 || x != kept[len(kept)-1]', 'for i, x := range xs {\n\t\tif (i == 0 || x != xs[i-1]) && (i == len(xs)-1 || x != xs[i+1])']),
  },
}
export default slips
