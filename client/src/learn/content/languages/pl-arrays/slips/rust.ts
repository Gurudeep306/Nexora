import type { PackSlips } from '../../pack'
import right from '../solutions/rust'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('(0..', '(1..'),
    forwards: right.backwards.replace('(0..xs.len()).rev()', '0..xs.len()'),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && (i as usize) < xs.len()', 'i >= 1 && (i as usize) <= xs.len()').replace('xs[i as usize]', 'xs[i as usize - 1]'),
    'last-missing': right.lookup.replace('(i as usize) < xs.len()', '(i as usize) + 1 < xs.len()'),
  },
  undo: {
    'only-skips': right.undo.replace('kept.pop();', ''),
    'from-the-front': right.undo.replace('} else {\n            kept.pop();', '} else if !kept.is_empty() {\n            kept.remove(0);'),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
  },
}
export default slips
