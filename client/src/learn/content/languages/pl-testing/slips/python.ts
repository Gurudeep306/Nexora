import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/python'

const slips: PackSlips = {
  changed: {
    overlap: swap(right.changed, ['range(0, len(numbers), 2)', 'range(len(numbers) - 1)']),
    agree: swap(right.changed, ['!= numbers', '== numbers']),
    zero: swap(right.changed, ['"safe" if changed == 0 else f"{changed} changed"', 'f"{changed} changed"']),
    first: swap(right.changed, ['        changed += 1\n', '        changed += 1\n        break\n']),
  },
  differ: {
    newest: swap(right.differ, ['        answer = n\n        break\n', '        answer = n\n']),
    every: swap(right.differ, ['        answer = n\n        break\nprint(answer)', '        print(n)\n        answer = ""\nif answer:\n    print(answer)']),
    soon: swap(right.differ, ['        break\n', '    break\n']),
    short: swap(right.differ, ['range(top + 1)', 'range(top)']),
    top: swap(right.differ, ['range(top + 1)', '[top]']),
  },
  ago: {
    nothing: swap(right.ago, ['    if minutes == 0:\n        return "just now"\n', '']),
    point: swap(right.ago, ['minutes // 60', 'minutes / 60']),
    plural: swap(right.ago, ['"" if number == 1 else "s"', '"s"']),
    late: swap(right.ago, ['minutes < 60', 'minutes <= 60']),
  },
  carts: {
    shared: swap(right.carts, ['        total = 0\n', '        pass\n']),
    only: swap(right.carts, ['total += int(word)', 'total = int(word)']),
  },
  report: {
    always: swap(right.report, ['not {want}")\nprint(', 'not {want}")\n    print(']),
    stops: swap(right.report, ['not {want}")\n', 'not {want}")\n        break\n']),
    turned: swap(right.report, ['{got}, not {want}', '{want}, not {got}']),
  },
}
export default slips
