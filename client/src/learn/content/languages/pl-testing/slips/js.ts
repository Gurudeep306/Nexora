import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

const slips: PackSlips = {
  changed: {
    overlap: swap(right.changed, ['i < numbers.length; i += 2', 'i < numbers.length - 1; i += 1']),
    agree: swap(right.changed, ['!== numbers', '=== numbers']),
    zero: swap(right.changed, ["changed === 0 ? 'safe' : `${changed} changed`", '`${changed} changed`']),
    first: swap(right.changed, [' changed += 1', ' {\n    changed += 1\n    break\n  }']),
  },
  differ: {
    newest: swap(right.differ, ['    answer = n\n    break\n', '    answer = n\n']),
    every: swap(right.differ, ['    answer = n\n    break\n  }\n}\nconsole.log(answer)', "    console.log(n)\n    answer = ''\n  }\n}\nif (answer) console.log(answer)"]),
    soon: swap(right.differ, ['    break\n  }\n', '  }\n  break\n']),
    short: swap(right.differ, ['n <= top', 'n < top']),
    top: swap(right.differ, ['let n = 0;', 'let n = top;']),
  },
  ago: {
    nothing: swap(right.ago, ["  if (minutes === 0) return 'just now'\n", '']),
    parts: swap(right.ago, ['Math.floor(minutes / 60)', 'minutes / 60']),
    plural: swap(right.ago, ["number === 1 ? '' : 's'", "'s'"]),
    late: swap(right.ago, ['minutes < 60', 'minutes <= 60']),
  },
  carts: {
    shared: swap(right.carts, ['\'new\') {\n    total = 0\n', '\'new\') {\n']),
    only: swap(right.carts, ['total += Number', 'total = Number']),
  },
  report: {
    always: swap(right.report, ['`)\n  }\n}\nconsole.log(', '`)\n  }\n  console.log('], ['} passed`)', '} passed`)\n}']),
    stops: swap(right.report, ['not ${want}`)\n', 'not ${want}`)\n    break\n']),
    turned: swap(right.report, ['${got}, not ${want}', '${want}, not ${got}']),
  },
}
export default slips
