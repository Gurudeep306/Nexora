import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('i >= 0', 'i > 0'),
    forwards: right.backwards.replace('let i = xs.length - 1; i >= 0; i--', 'let i = 0; i < xs.length; i++'),
    positions: swap(right.backwards, ['console.log(xs[i])', 'console.log(i)']),
    'last-lost': swap(right.backwards, ['xs.length - 1', 'xs.length - 2']),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && i < xs.length', 'i >= 1 && i <= xs.length').replace('xs[i]', 'xs[i - 1]'),
    'last-missing': right.lookup.replace('i < xs.length', 'i < xs.length - 1'),
    undefined: right.lookup.replace('if (i >= 0 && i < xs.length) {', 'if (true) {'),
  },
  undo: {
    'only-skips': right.undo.replace('kept.pop();', ''),
    'from-the-front': right.undo.replace('kept.pop()', 'kept.shift()'),
    empties: swap(right.undo, ['kept.pop()', 'kept.length = 0']),
    'two-gone': swap(right.undo, ['kept.pop();', 'kept.pop();\n    kept.pop();']),
    'keeps-zero': swap(right.undo, ['x !== 0', 'x !== 0 || kept.length === 0']),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
    'is-n': swap(right.room, ['console.log(capacity)', 'console.log(n)']),
    once: swap(right.room, ['while (capacity', 'if (capacity']),
    'from-one': swap(right.room, ['capacity = 4', 'capacity = 1']),
  },
}
export default slips
