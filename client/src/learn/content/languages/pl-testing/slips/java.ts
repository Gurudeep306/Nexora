import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

const slips: PackSlips = {
  changed: {
    overlap: swap(right.changed, ['        while (in.hasNextInt()) {\n            int was = in.nextInt();\n', '        int was = in.nextInt();\n        while (in.hasNextInt()) {\n'], ['changed++;\n', 'changed++;\n            was = now;\n']),
    agree: swap(right.changed, ['was != now', 'was == now']),
    zero: swap(right.changed, ['changed == 0 ? "safe" : changed + " changed"', 'changed + " changed"']),
    first: swap(right.changed, [' changed++;', ' {\n                changed++;\n                break;\n            }']),
  },
  differ: {
    newest: swap(right.differ, ['        for (int n = 0', '        int last = -1;\n        for (int n = 0'], ['                System.out.println(n);\n                return;\n            }\n        }\n        System.out.println("same");', '                last = n;\n            }\n        }\n        System.out.println(last < 0 ? "same" : "" + last);']),
    every: swap(right.differ, ['        for (int n = 0', '        boolean found = false;\n        for (int n = 0'], ['                System.out.println(n);\n                return;\n            }\n        }\n        System.out.println("same");', '                System.out.println(n);\n                found = true;\n            }\n        }\n        if (!found) System.out.println("same");']),
    soon: swap(right.differ, ['                System.out.println(n);\n                return;\n            }\n        }\n        System.out.println("same");', '                System.out.println(n);\n                return;\n            }\n            System.out.println("same");\n            return;\n        }']),
    short: swap(right.differ, ['n <= top', 'n < top']),
    top: swap(right.differ, ['int n = 0;', 'int n = top;']),
  },
  ago: {
    nothing: swap(right.ago, ['        if (minutes == 0) return "just now";\n', '']),
    plural: swap(right.ago, ['number == 1 ? "" : "s"', '"s"']),
    late: swap(right.ago, ['minutes < 60', 'minutes <= 60']),
  },
  carts: {
    shared: swap(right.carts, ['                total = 0;\n', '']),
    only: swap(right.carts, ['total += Integer', 'total = Integer']),
  },
  report: {
    always: swap(right.report, ['            }\n        }\n        System.out.println(passed + " of " + tests + " passed");', '            }\n            System.out.println(passed + " of " + tests + " passed");\n        }']),
    stops: swap(right.report, ['", not " + want);\n', '", not " + want);\n                break;\n']),
    turned: swap(right.report, ['got + ", not " + want', 'want + ", not " + got']),
  },
}
export default slips
