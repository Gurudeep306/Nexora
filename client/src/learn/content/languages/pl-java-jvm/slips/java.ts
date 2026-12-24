import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  machine: {
    'sub-turned': swap(right.machine, ['s.pop() - right', 'right - s.pop()']),
    'mul-adds': swap(right.machine, ['s.pop() * s.pop()', 's.pop() + s.pop()']),
  },
  'warm-up': {
    'all-together': swap(right['warm-up'], ['calls.merge(name,', 'calls.merge("all",']),
    'one-early': swap(right['warm-up'], ['n <= k', 'n < k']),
  },
  collector: {
    'one-step': swap(right.collector, ['while (!todo.isEmpty()) {\n            int x = todo.pop();\n            if (alive.add(x)) for (int y : to.get(x)) todo.push(y);\n        }', 'alive.add(todo.pop());\n        alive.addAll(to.get(1));']),
    'counts-arrows': swap(right.collector, ['while (!todo.isEmpty()) {\n            int x = todo.pop();\n            if (alive.add(x)) for (int y : to.get(x)) todo.push(y);\n        }', 'alive.add(todo.pop());\n        for (List<Integer> arrows : to) alive.addAll(arrows);']),
    round: swap(right.collector, ['if (alive.add(x)) for', 'alive.add(x);\n            for']),
  },
  'young-old': {
    'too-early': swap(right['young-old'], ['            if (young.size() == k) {\n                cleared++;\n                for (String x : young) if (Character.isUpperCase(x.charAt(0))) old.add(x);\n                young.clear();\n            }\n            young.add(o);', '            young.add(o);\n            if (young.size() == k) {\n                cleared++;\n                for (String x : young) if (Character.isUpperCase(x.charAt(0))) old.add(x);\n                young.clear();\n            }']),
    'moves-all': swap(right['young-old'], ['for (String x : young) if (Character.isUpperCase(x.charAt(0))) old.add(x);', 'old.addAll(young);']),
  },
}
export default slips
