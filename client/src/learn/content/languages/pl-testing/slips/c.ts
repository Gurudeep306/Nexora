import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

const slips: PackSlips = {
  changed: {
    zero: swap(right.changed, ['    if (changed == 0) {\n        printf("safe\\n");\n    } else {\n        printf("%d changed\\n", changed);\n    }', '    printf("%d changed\\n", changed);']),
    first: swap(right.changed, [' changed++;', ' {\n            changed++;\n            break;\n        }']),
  },
  differ: {
    short: swap(right.differ, ['n <= top', 'n < top']),
    top: swap(right.differ, ['int n = 0;', 'int n = top;']),
  },
  ago: {
    plural: swap(right.ago, ['number == 1 ? "" : "s"', '"s"']),
    late: swap(right.ago, ['minutes >= 60', 'minutes > 60']),
  },
  carts: {
    shared: swap(right.carts, ['"new") == 0) {\n            total = 0;\n', '"new") == 0) {\n']),
    only: swap(right.carts, ['total += atoi', 'total = atoi']),
  },
  report: {
    stops: swap(right.report, ['name, got, want);\n        }', 'name, got, want);\n            break;\n        }']),
    turned: swap(right.report, ['name, got, want);\n', 'name, want, got);\n']),
  },
}
export default slips
