import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

const slips: PackSlips = {
  changed: {
    overlap: swap(right.changed, ['    while (std::cin >> was >> now) {\n        if (was != now) changed++;\n', '    std::cin >> was;\n    while (std::cin >> now) {\n        if (was != now) changed++;\n        was = now;\n']),
    agree: swap(right.changed, ['was != now', 'was == now']),
    zero: swap(right.changed, ['    if (changed == 0) {\n        std::cout << "safe\\n";\n    } else {\n        std::cout << changed << " changed\\n";\n    }', '    std::cout << changed << " changed\\n";']),
    first: swap(right.changed, [' changed++;', ' {\n            changed++;\n            break;\n        }']),
  },
  differ: {
    newest: swap(right.differ, ['    for (int n = 0', '    int last = -1;\n    for (int n = 0'], ['            std::cout << n << "\\n";\n            return 0;\n        }\n    }\n    std::cout << "same\\n";', '            last = n;\n        }\n    }\n    if (last >= 0) std::cout << last << "\\n";\n    else std::cout << "same\\n";']),
    every: swap(right.differ, ['    for (int n = 0', '    int found = 0;\n    for (int n = 0'], ['            std::cout << n << "\\n";\n            return 0;\n        }\n    }\n    std::cout << "same\\n";', '            std::cout << n << "\\n";\n            found = 1;\n        }\n    }\n    if (!found) std::cout << "same\\n";']),
    soon: swap(right.differ, ['            std::cout << n << "\\n";\n            return 0;\n        }\n    }\n    std::cout << "same\\n";', '            std::cout << n << "\\n";\n            return 0;\n        }\n        std::cout << "same\\n";\n        return 0;\n    }']),
    short: swap(right.differ, ['n <= top', 'n < top']),
    top: swap(right.differ, ['int n = 0;', 'int n = top;']),
  },
  ago: {
    nothing: swap(right.ago, ['    if (minutes == 0) return "just now";\n', '']),
    plural: swap(right.ago, ['number == 1 ? "" : "s"', '"s"']),
    late: swap(right.ago, ['minutes >= 60', 'minutes > 60']),
  },
  carts: {
    shared: swap(right.carts, ['            total = 0;\n', '']),
    only: swap(right.carts, ['total += std', 'total = std']),
  },
  report: {
    always: swap(right.report, ['        }\n    }\n    std::cout << passed << " of " << tests << " passed\\n";', '        }\n        std::cout << passed << " of " << tests << " passed\\n";\n    }']),
    stops: swap(right.report, ['want << "\\n";\n', 'want << "\\n";\n            break;\n']),
    turned: swap(right.report, ['got << ", not " << want', 'want << ", not " << got']),
  },
}
export default slips
