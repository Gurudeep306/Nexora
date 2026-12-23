import type { PackSlips } from '../../pack'
import right from '../solutions/c'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('i >= 0', 'i > 0'),
    forwards: right.backwards.replace('int i = n - 1; i >= 0; i--', 'int i = 0; i < n; i++'),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && i < n', 'i >= 1 && i <= n').replace('xs[i]);\n    } else', 'xs[i - 1]);\n    } else'),
    'last-missing': right.lookup.replace('i < n)', 'i < n - 1)'),
  },
  undo: {
    'only-skips': right.undo.replace(' else if (k > 0) {\n            k--;\n        }', ''),
    'from-the-front': right.undo.replace('            k--;', '            k--;\n            for (int j = 0; j < k; j++) kept[j] = kept[j + 1];'),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
  },
}
export default slips
