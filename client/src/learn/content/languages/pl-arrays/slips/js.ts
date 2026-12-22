import type { PackSlips } from '../../pack'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('i >= 0', 'i > 0'),
    forwards: right.backwards.replace('let i = xs.length - 1; i >= 0; i--', 'let i = 0; i < xs.length; i++'),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && i < xs.length', 'i >= 1 && i <= xs.length').replace('xs[i]', 'xs[i - 1]'),
    'last-missing': right.lookup.replace('i < xs.length', 'i < xs.length - 1'),
    undefined: right.lookup.replace('if (i >= 0 && i < xs.length) {', 'if (true) {'),
  },
  undo: {
    'only-skips': right.undo.replace('kept.pop();', ''),
    'from-the-front': right.undo.replace('kept.pop()', 'kept.shift()'),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
  },
}
export default slips
