import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('i >= 0', 'i > 0'),
    forwards: right.backwards.replace('int i = n - 1; i >= 0; i--', 'int i = 0; i < n; i++'),
    positions: swap(right.backwards, ['printf("%d\\n", xs[i])', 'printf("%d\\n", i)']),
    'last-lost': swap(right.backwards, ['int i = n - 1', 'int i = n - 2']),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && i < n', 'i >= 1 && i <= n').replace('xs[i]);\n    } else', 'xs[i - 1]);\n    } else'),
    'last-missing': right.lookup.replace('i < n)', 'i < n - 1)'),
  },
  undo: {
    'only-skips': right.undo.replace(' else if (k > 0) {\n            k--;\n        }', ''),
    'from-the-front': right.undo.replace('            k--;', '            k--;\n            for (int j = 0; j < k; j++) kept[j] = kept[j + 1];'),
    empties: swap(right.undo, ['k--', 'k = 0']),
    'two-gone': swap(right.undo, ['k--', 'k = k > 2 ? k - 2 : 0']),
    'keeps-zero': swap(right.undo, ['xs[i] != 0', 'xs[i] != 0 || k == 0']),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
    'is-n': swap(right.room, ['printf("%d\\n", capacity)', 'printf("%d\\n", n)']),
    once: swap(right.room, ['while (capacity', 'if (capacity']),
    'from-one': swap(right.room, ['capacity = 4', 'capacity = 1']),
  },
}
export default slips
