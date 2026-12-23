import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

const slips: PackSlips = {
  changed: {
    zero: swap(right.changed, ['\tif changed == 0 {\n\t\tfmt.Println("safe")\n\t} else {\n\t\tfmt.Println(changed, "changed")\n\t}', '\tfmt.Println(changed, "changed")']),
    first: swap(right.changed, ['\t\t\tchanged++\n', '\t\t\tchanged++\n\t\t\tbreak\n']),
  },
  differ: {
    short: swap(right.differ, ['n <= top', 'n < top']),
    top: swap(right.differ, ['n := 0;', 'n := top;']),
  },
  ago: {
    plural: swap(right.ago, ['\tif number != 1 {\n\t\tunit += "s"\n\t}', '\tunit += "s"']),
    late: swap(right.ago, ['minutes >= 60', 'minutes > 60']),
  },
  carts: {
    shared: swap(right.carts, ['\t\t\ttotal = 0\n', '']),
    only: swap(right.carts, ['total += price', 'total = price']),
  },
  report: {
    stops: swap(right.report, ['name, got, want)\n', 'name, got, want)\n\t\t\tbreak\n']),
    turned: swap(right.report, ['name, got, want)\n', 'name, want, got)\n']),
  },
}
export default slips
