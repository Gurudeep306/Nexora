import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  backwards: {
    'stops-early': right.backwards.replace('(0..', '(1..'),
    forwards: right.backwards.replace('(0..xs.len()).rev()', '0..xs.len()'),
    positions: swap(right.backwards, ['println!("{}", xs[i])', 'println!("{i}")']),
    'last-lost': swap(right.backwards, ['(0..xs.len())', '(0..xs.len() - 1)']),
  },
  lookup: {
    'from-one': right.lookup.replace('i >= 0 && (i as usize) < xs.len()', 'i >= 1 && (i as usize) <= xs.len()').replace('xs[i as usize]', 'xs[i as usize - 1]'),
    'last-missing': right.lookup.replace('(i as usize) < xs.len()', '(i as usize) + 1 < xs.len()'),
  },
  undo: {
    'only-skips': right.undo.replace('kept.pop();', ''),
    'from-the-front': right.undo.replace('} else {\n            kept.pop();', '} else if !kept.is_empty() {\n            kept.remove(0);'),
    empties: swap(right.undo, ['kept.pop();               // on an empty list it does nothing', 'kept.clear();']),
    'two-gone': swap(right.undo, ['kept.pop();               // on an empty list it does nothing', 'kept.pop();\n            kept.pop();']),
    'keeps-zero': swap(right.undo, ['x != 0', 'x != 0 || kept.is_empty()']),
  },
  room: {
    'too-early': right.room.replace('capacity < n', 'capacity <= n'),
    'adds-four': right.room.replace('capacity *= 2', 'capacity += 4'),
    'is-n': swap(right.room, ['{capacity}', '{n}']),
    once: swap(right.room, ['while capacity', 'if capacity']),
    'from-one': swap(right.room, ['capacity = 4', 'capacity = 1']),
  },
}
export default slips
