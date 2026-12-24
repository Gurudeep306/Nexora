import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  lock: {
    'never-locks': swap(s.lock, ['(tries == 3)', '(tries == -1)']),
    'no-restart': swap(s.lock, ['            if (number == CODE) {\n                tries = 0;', '            if (number == CODE) {']),
    'too-soon': swap(s.lock, ['"wrong";', 'tries == 3 ? "locked" : "wrong";']),
  },
  clash: {
    'same-module': swap(s.clash, ['if (!owner.get(name).equals(module)) {', '{']),
    'each-time': swap(s.clash, ['                clash.add(name);', '                clash.add(name);\n                System.out.println(name);'], ['\n        for (String name : owner.keySet()) {\n            if (clash.contains(name)) System.out.println(name);\n        }', '']),
  },
  newer: {
    'as-text': swap(s.newer, ['        String[] x = a.split("\\\\.");\n        String[] y = b.split("\\\\.");\n        for (int i = 0; i < 3; i++) {\n            int difference = Integer.parseInt(x[i]) - Integer.parseInt(y[i]);\n            if (difference != 0) {\n                return difference;\n            }\n        }\n        return 0;', '        return a.compareTo(b);']),
    'last-part': swap(s.newer, ['    static int compare(String a, String b) {', '    static int compare(String a, String b) {\n        int last = 0;'], ['         return', '         last ='], ['return 0;', 'return last;']),
    'no-dots': swap(s.newer, ['        String[] x = a.split("\\\\.");\n        String[] y = b.split("\\\\.");\n        for (int i = 0; i < 3; i++) {\n            int difference = Integer.parseInt(x[i]) - Integer.parseInt(y[i]);\n            if (difference != 0) {\n                return difference;\n            }\n        }\n        return 0;', '        return Integer.parseInt(a.replace(".", "")) - Integer.parseInt(b.replace(".", ""));']),
  },
  'load-order': {
    'itself-first': swap(s['load-order'], ['        }\n        for (String other : needs.getOrDefault(name, List.of())) {\n            load(other);\n        }\n        System.out.println(name);\n        loaded.add(name);', '        }\n        System.out.println(name);\n        loaded.add(name);\n        for (String other : needs.getOrDefault(name, List.of())) {\n            load(other);\n        }']),
    twice: swap(s['load-order'], ['        System.out.println(name);\n        loaded.add(name);', '        System.out.println(name);']),
    'one-step': swap(s['load-order'], ['load(other);', 'System.out.println(other);']),
  },
}
export default slips
