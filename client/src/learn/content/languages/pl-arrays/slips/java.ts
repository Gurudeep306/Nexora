import type { PackSlips } from '../../pack'
import right from '../solutions/java'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('i >= 0', 'i > 0'),
    forwards: right.backwards.replace('int i = xs.size() - 1; i >= 0; i--', 'int i = 0; i < xs.size(); i++'),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && i < xs.size()', 'i >= 1 && i <= xs.size()').replace('xs.get(i)', 'xs.get(i - 1)'),
    'last-missing': right.lookup.replace('i < xs.size()', 'i < xs.size() - 1'),
  },
  undo: {
    'only-skips': right.undo.replace('kept.removeLast();', ''),
    'from-the-front': right.undo.replace('removeLast', 'removeFirst'),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
  },
}
export default slips
