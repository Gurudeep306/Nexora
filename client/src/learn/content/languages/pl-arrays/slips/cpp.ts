import type { PackSlips } from '../../pack'
import right from '../solutions/cpp'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('i >= 0', 'i > 0'),
    forwards: right.backwards.replace('int i = n - 1; i >= 0; i--', 'int i = 0; i < n; i++'),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && i < n', 'i >= 1 && i <= n').replace('<< xs[i]', '<< xs[i - 1]'),
    'last-missing': right.lookup.replace('i < n)', 'i < n - 1)'),
  },
  undo: {
    'only-skips': right.undo.replace(' else if (!kept.empty()) {\n            kept.pop_back();\n        }', ''),
    'from-the-front': right.undo.replace('kept.pop_back()', 'kept.erase(kept.begin())'),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
  },
}
export default slips
