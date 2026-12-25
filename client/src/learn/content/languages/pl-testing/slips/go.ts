import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/go'

const slips: PackSlips = {
  changed: {
    overlap: swap(right.changed, ['\tfor {\n', '\tfmt.Scan(&was)\n\tfor {\n'], ['fmt.Scan(&was, &now)', 'fmt.Scan(&now)'], ['\t\t\tchanged++\n\t\t}\n', '\t\t\tchanged++\n\t\t}\n\t\twas = now\n']),
    agree: swap(right.changed, ['was != now', 'was == now']),
    zero: swap(right.changed, ['\tif changed == 0 {\n\t\tfmt.Println("safe")\n\t} else {\n\t\tfmt.Println(changed, "changed")\n\t}', '\tfmt.Println(changed, "changed")']),
    first: swap(right.changed, ['\t\t\tchanged++\n', '\t\t\tchanged++\n\t\t\tbreak\n']),
  },
  differ: {
    newest: swap(right.differ, ['\tfor n := 0', '\tlast := -1\n\tfor n := 0'], ['\t\t\tfmt.Println(n)\n\t\t\treturn\n\t\t}\n\t}\n\tfmt.Println("same")', '\t\t\tlast = n\n\t\t}\n\t}\n\tif last >= 0 {\n\t\tfmt.Println(last)\n\t} else {\n\t\tfmt.Println("same")\n\t}']),
    every: swap(right.differ, ['\tfor n := 0', '\tfound := false\n\tfor n := 0'], ['\t\t\tfmt.Println(n)\n\t\t\treturn\n\t\t}\n\t}\n\tfmt.Println("same")', '\t\t\tfmt.Println(n)\n\t\t\tfound = true\n\t\t}\n\t}\n\tif !found {\n\t\tfmt.Println("same")\n\t}']),
    soon: swap(right.differ, ['\t\t\tfmt.Println(n)\n\t\t\treturn\n\t\t}\n\t}\n\tfmt.Println("same")', '\t\t\tfmt.Println(n)\n\t\t\treturn\n\t\t}\n\t\tfmt.Println("same")\n\t\treturn\n\t}']),
    short: swap(right.differ, ['n <= top', 'n < top']),
    top: swap(right.differ, ['n := 0;', 'n := top;']),
  },
  ago: {
    nothing: swap(right.ago, ['\tif minutes == 0 {\n\t\treturn "just now"\n\t}\n', '']),
    plural: swap(right.ago, ['\tif number != 1 {\n\t\tunit += "s"\n\t}', '\tunit += "s"']),
    late: swap(right.ago, ['minutes >= 60', 'minutes > 60']),
  },
  carts: {
    shared: swap(right.carts, ['\t\t\ttotal = 0\n', '']),
    only: swap(right.carts, ['total += price', 'total = price']),
  },
  report: {
    always: swap(right.report, ['\t\t}\n\t}\n\tfmt.Println(passed, "of", tests, "passed")', '\t\t}\n\t\tfmt.Println(passed, "of", tests, "passed")\n\t}']),
    stops: swap(right.report, ['name, got, want)\n', 'name, got, want)\n\t\t\tbreak\n']),
    turned: swap(right.report, ['name, got, want)\n', 'name, want, got)\n']),
  },
}
export default slips
