import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace(' - 1, -1, -1', ' - 1, 0, -1'),
    forwards: right.backwards.replace('range(len(xs) - 1, -1, -1)', 'range(len(xs))'),
    positions: swap(right.backwards, ['print(xs[i])', 'print(i)']),
    'last-lost': swap(right.backwards, ['len(xs) - 1, -1, -1', 'len(xs) - 2, -1, -1']),
  },
  lookup: {
    'from-one': right.lookup.replace('0 <= i < len(xs)', '1 <= i <= len(xs)').replace('xs[i]', 'xs[i - 1]'),
    'last-missing': right.lookup.replace('i < len(xs)', 'i < len(xs) - 1'),
    'from-the-end': right.lookup.replace('0 <= i < len(xs)', 'i < len(xs)'),
  },
  undo: {
    'only-skips': right.undo.replace('    elif len(kept) > 0:\n        kept.pop()\n', ''),
    'from-the-front': right.undo.replace('kept.pop()', 'kept.pop(0)'),
    empties: swap(right.undo, ['kept.pop()', 'kept.clear()']),
    'two-gone': swap(right.undo, ['kept.pop()', 'del kept[-2:]']),
    'keeps-zero': swap(right.undo, ['x != 0:', 'x != 0 or len(kept) == 0:']),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
    'is-n': swap(right.room, ['print(capacity)', 'print(n)']),
    once: swap(right.room, ['while capacity', 'if capacity']),
    'from-one': swap(right.room, ['capacity = 4', 'capacity = 1']),
  },
}
export default slips
