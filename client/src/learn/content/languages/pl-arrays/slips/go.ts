import type { PackSlips } from '../../pack'
import right from '../solutions/go'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('i >= 0', 'i > 0'),
    forwards: right.backwards.replace('i := len(xs) - 1; i >= 0; i--', 'i := 0; i < len(xs); i++'),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && i < len(xs)', 'i >= 1 && i <= len(xs)').replace('xs[i]', 'xs[i-1]'),
    'last-missing': right.lookup.replace('i < len(xs)', 'i < len(xs)-1'),
  },
  undo: {
    'only-skips': right.undo.replace(' else if len(kept) > 0 {\n\t\t\tkept = kept[:len(kept)-1]\n\t\t}', ''),
    'from-the-front': right.undo.replace('kept[:len(kept)-1]', 'kept[1:]'),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
  },
}
export default slips
