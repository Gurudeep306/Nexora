import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  sum: {
    stops: swap(right.sum, ['    bad++;\n', '    bad++;\n    break;\n']),
    'counts-all': swap(right.sum, ['  try {\n    total', '  bad++;\n  try {\n    total'], ['    bad++;\n', '']),
    'counts-good': swap(right.sum, ['toNumber(word);', 'toNumber(word);\n    bad++;'], ['catch {\n    bad++;', 'catch {\n    continue;']),
    'not-a-number': swap(right.sum, ['    total += toNumber(word);', '    total += Number(word);']),
  },
  order: {
    skips: swap(right.order, ['result += price(item);', 'if (MENU.has(item)) result += price(item);']),
    both: swap(right.order, ['  for (const item of items) result += price(item);', '  for (const item of items) {\n    try {\n      result += price(item);\n    } catch {\n      console.log("no bill");\n    }\n  }']),
    uncaught: swap(right.order, ['try {\n  console.log(total(items));\n} catch {\n  console.log("no bill");\n}', 'console.log(total(items));']),
  },
  withdraw: {
    negative: swap(right.withdraw, ['n <= 0 || ', '']),
    edge: swap(right.withdraw, ['n > balance', 'n >= balance']),
    zero: swap(right.withdraw, ['n <= 0', 'n < 0']),
  },
  average: {
    'as-zero': swap(right.average, ['    skipped++;', '    skipped++;\n    count++;']),
    'zero-if-none': swap(right.average, ['"no marks"', '0, skipped']),
    half: swap(right.average, ['Math.floor(total / count)', 'total / count']),
    nan: swap(right.average, ['if (count === 0) console.log("no marks");\nelse console', 'console']),
  },
}
export default slips
