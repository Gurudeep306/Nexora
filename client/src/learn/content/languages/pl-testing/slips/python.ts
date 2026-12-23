import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

const slips: PackSlips = {
  changed: {
    zero: swap(right.changed, ['"safe" if changed == 0 else f"{changed} changed"', 'f"{changed} changed"']),
    first: swap(right.changed, ['        changed += 1\n', '        changed += 1\n        break\n']),
  },
  differ: {
    short: swap(right.differ, ['range(top + 1)', 'range(top)']),
    top: swap(right.differ, ['range(top + 1)', '[top]']),
  },
  ago: {
    plural: swap(right.ago, ['"" if number == 1 else "s"', '"s"']),
    late: swap(right.ago, ['minutes < 60', 'minutes <= 60']),
  },
  carts: {
    shared: swap(right.carts, ['        total = 0\n', '        pass\n']),
    only: swap(right.carts, ['total += int(word)', 'total = int(word)']),
  },
  report: {
    stops: swap(right.report, ['not {want}")\n', 'not {want}")\n        break\n']),
    turned: swap(right.report, ['{got}, not {want}', '{want}, not {got}']),
  },
}
export default slips
