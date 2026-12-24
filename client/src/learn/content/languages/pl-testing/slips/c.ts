import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/c'

const slips: PackSlips = {
  changed: {
    overlap: swap(right.changed, ['    while (scanf("%d %d", &was, &now) == 2) {\n        if (was != now) changed++;\n', '    scanf("%d", &was);\n    while (scanf("%d", &now) == 1) {\n        if (was != now) changed++;\n        was = now;\n']),
    agree: swap(right.changed, ['was != now', 'was == now']),
    zero: swap(right.changed, ['    if (changed == 0) {\n        printf("safe\\n");\n    } else {\n        printf("%d changed\\n", changed);\n    }', '    printf("%d changed\\n", changed);']),
    first: swap(right.changed, [' changed++;', ' {\n            changed++;\n            break;\n        }']),
  },
  differ: {
    newest: swap(right.differ, ['    for (int n = 0', '    int last = -1;\n    for (int n = 0'], ['            printf("%d\\n", n);\n            return 0;\n        }\n    }\n    printf("same\\n");', '            last = n;\n        }\n    }\n    if (last >= 0) printf("%d\\n", last);\n    else printf("same\\n");']),
    every: swap(right.differ, ['    for (int n = 0', '    int found = 0;\n    for (int n = 0'], ['            printf("%d\\n", n);\n            return 0;\n        }\n    }\n    printf("same\\n");', '            printf("%d\\n", n);\n            found = 1;\n        }\n    }\n    if (!found) printf("same\\n");']),
    soon: swap(right.differ, ['            printf("%d\\n", n);\n            return 0;\n        }\n    }\n    printf("same\\n");', '            printf("%d\\n", n);\n            return 0;\n        }\n        printf("same\\n");\n        return 0;\n    }']),
    short: swap(right.differ, ['n <= top', 'n < top']),
    top: swap(right.differ, ['int n = 0;', 'int n = top;']),
  },
  ago: {
    nothing: swap(right.ago, ['    if (minutes == 0) {\n        printf("just now\\n");\n        return;\n    }\n', '']),
    plural: swap(right.ago, ['number == 1 ? "" : "s"', '"s"']),
    late: swap(right.ago, ['minutes >= 60', 'minutes > 60']),
  },
  carts: {
    shared: swap(right.carts, ['"new") == 0) {\n            total = 0;\n', '"new") == 0) {\n']),
    only: swap(right.carts, ['total += atoi', 'total = atoi']),
  },
  report: {
    always: swap(right.report, ['        }\n    }\n    printf("%d of %d passed\\n", passed, tests);', '        }\n        printf("%d of %d passed\\n", passed, tests);\n    }']),
    stops: swap(right.report, ['name, got, want);\n        }', 'name, got, want);\n            break;\n        }']),
    turned: swap(right.report, ['name, got, want);\n', 'name, want, got);\n']),
  },
}
export default slips
