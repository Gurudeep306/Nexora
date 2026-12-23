import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

const slips: PackSlips = {
  changed: {
    zero: swap(right.changed, ['    if (changed == 0) {\n        std::cout << "safe\\n";\n    } else {\n        std::cout << changed << " changed\\n";\n    }', '    std::cout << changed << " changed\\n";']),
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
    shared: swap(right.carts, ['            total = 0;\n', '']),
    only: swap(right.carts, ['total += std', 'total = std']),
  },
  report: {
    stops: swap(right.report, ['want << "\\n";\n', 'want << "\\n";\n            break;\n']),
    turned: swap(right.report, ['got << ", not " << want', 'want << ", not " << got']),
  },
}
export default slips
