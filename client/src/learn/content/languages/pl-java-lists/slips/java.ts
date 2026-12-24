import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  'stay-sorted': {
    'at-end': swap(right['stay-sorted'], ['xs.add(i, x)', 'xs.add(x)']),
    descending: swap(right['stay-sorted'], ['xs.get(i) < x', 'xs.get(i) > x']),
  },
  'after-stop': {
    before: swap(right['after-stop'], ['if (it.next().equals("stop")) it.add("wait");', 'if (it.next().equals("stop")) {\n                it.previous();\n                it.add("wait");\n                it.next();\n            }']),
    once: swap(right['after-stop'], ['        while (it.hasNext()) {\n            if (it.next().equals("stop")) it.add("wait");\n        }\n', '        int i = xs.indexOf("stop");\n        if (i >= 0) xs.add(i + 1, "wait");\n'], ['        ListIterator<String> it = xs.listIterator();\n', '']),
  },
  'no-minus': {
    skips: swap(right['no-minus'], ['xs.removeIf(x -> x < 0);', 'for (int i = 0; i < xs.size(); i++) {\n            if (xs.get(i) < 0) xs.remove(i);\n        }']),
    'zero-too': swap(right['no-minus'], ['x < 0', 'x <= 0']),
  },
  rotate: {
    lost: swap(right.rotate, ['        xs.addAll(head);\n', '']),
    'other-way': swap(right.rotate, ['new ArrayList<>(xs.subList(0, k))', 'new ArrayList<>(xs.subList(xs.size() - k, xs.size()))'], ['xs.subList(0, k).clear()', 'xs.subList(xs.size() - k, xs.size()).clear()'], ['xs.addAll(head)', 'xs.addAll(0, head)']),
  },
}
export default slips
