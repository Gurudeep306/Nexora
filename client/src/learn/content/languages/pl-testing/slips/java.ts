import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

const slips: PackSlips = {
  changed: {
    zero: swap(right.changed, ['changed == 0 ? "safe" : changed + " changed"', 'changed + " changed"']),
    first: swap(right.changed, [' changed++;', ' {\n                changed++;\n                break;\n            }']),
  },
  differ: {
    short: swap(right.differ, ['n <= top', 'n < top']),
    top: swap(right.differ, ['int n = 0;', 'int n = top;']),
  },
  ago: {
    plural: swap(right.ago, ['number == 1 ? "" : "s"', '"s"']),
    late: swap(right.ago, ['minutes < 60', 'minutes <= 60']),
  },
  carts: {
    shared: swap(right.carts, ['                total = 0;\n', '']),
    only: swap(right.carts, ['total += Integer', 'total = Integer']),
  },
  report: {
    stops: swap(right.report, ['", not " + want);\n', '", not " + want);\n                break;\n']),
    turned: swap(right.report, ['got + ", not " + want', 'want + ", not " + got']),
  },
}
export default slips
