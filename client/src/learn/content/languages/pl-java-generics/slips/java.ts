import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  reversed: {
    'first-lost': swap(right.reversed, ['i >= 0', 'i > 0']),
    'as-it-was': swap(right.reversed, ['for (int i = xs.size() - 1; i >= 0; i--) out.add(xs.get(i));', 'for (T x : xs) out.add(x);']),
  },
  clamp: {
    'one-end': swap(right.clamp, ['if (x.compareTo(low) < 0) return low;\n        ', '']),
    swapped: swap(right.clamp, ['return low;', 'return high ;'], ['return high;', 'return low;']),
  },
  longest: {
    'from-zero': swap(right.longest, ['double best = xs.get(0).doubleValue();', 'double best = 0;']),
    whole: swap(right.longest, ['xs.get(0).doubleValue()', 'xs.get(0).intValue()'], ['x.doubleValue()', 'x.intValue()']),
  },
  only: {
    others: swap(right.only, ['            if (type.isInstance(x)) out.add(type.cast(x));\n', '            if (!type.isInstance(x)) add(out, x);\n'], ['    static <T> List<T> only', '    @SuppressWarnings("unchecked")\n    static <T> void add(List<T> out, Object x) {\n        out.add((T) x);\n    }\n\n    static <T> List<T> only']),
    'only-first': swap(right.only, ['if (type.isInstance(x)) out.add(type.cast(x));', 'if (out.isEmpty() && type.isInstance(x)) out.add(type.cast(x));']),
  },
}
export default slips
