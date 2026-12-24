import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('i >= 0', 'i > 0'),
    forwards: right.backwards.replace('int i = xs.size() - 1; i >= 0; i--', 'int i = 0; i < xs.size(); i++'),
    positions: swap(right.backwards, ['println(xs.get(i))', 'println(i)']),
    'last-lost': swap(right.backwards, ['xs.size() - 1', 'xs.size() - 2']),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && i < xs.size()', 'i >= 1 && i <= xs.size()').replace('xs.get(i)', 'xs.get(i - 1)'),
    'last-missing': right.lookup.replace('i < xs.size()', 'i < xs.size() - 1'),
  },
  undo: {
    'only-skips': right.undo.replace('kept.removeLast();', ''),
    'from-the-front': right.undo.replace('removeLast', 'removeFirst'),
    empties: swap(right.undo, ['kept.removeLast()', 'kept.clear()']),
    'two-gone': swap(right.undo, ['kept.removeLast();', 'kept.removeLast();\n                if (!kept.isEmpty()) kept.removeLast();']),
    'keeps-zero': swap(right.undo, ['x != 0', 'x != 0 || kept.isEmpty()']),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
    'is-n': swap(right.room, ['println(capacity)', 'println(n)']),
    once: swap(right.room, ['while (capacity', 'if (capacity']),
    'from-one': swap(right.room, ['capacity = 4', 'capacity = 1']),
  },
}
export default slips
