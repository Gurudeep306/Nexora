import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/java'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  sum: {
    stops: swap(right.sum, ['                bad++;\n', '                bad++;\n                break;\n']),
    'counts-all': swap(right.sum, ['            try {\n', '            bad++;\n            try {\n'], ['                bad++;\n', '']),
    'counts-good': swap(right.sum, ['parseInt(word);', 'parseInt(word);\n                bad++;'], ['e) {\n                bad++;', 'e) {\n                continue;']),
    uncaught: swap(right.sum, ['            try {\n                total += Integer.parseInt(word);\n            } catch (NumberFormatException e) {\n                bad++;\n            }', '            total += Integer.parseInt(word);']),
  },
  order: {
    skips: swap(right.order, ['items) result += price(item);', 'items) if (MENU.containsKey(item)) result += price(item);']),
    both: swap(right.order, ['        for (String item : items) result += price(item);', '        for (String item : items) {\n            try {\n                result += price(item);\n            } catch (IllegalArgumentException e) {\n                System.out.println("no bill");\n            }\n        }']),
    uncaught: swap(right.order, ['        try {\n            System.out.println(total(items));\n        } catch (IllegalArgumentException e) {\n            System.out.println("no bill");\n        }', '        System.out.println(total(items));']),
  },
  withdraw: {
    negative: swap(right.withdraw, ['n <= 0 || ', '']),
    edge: swap(right.withdraw, ['n > balance', 'n >= balance']),
    zero: swap(right.withdraw, ['n <= 0', 'n < 0']),
  },
  average: {
    'as-zero': swap(right.average, ['skipped++;', 'skipped++;\n                count++;']),
    'zero-if-none': swap(right.average, ['"no marks"', '"0 " + skipped']),
    'by-nothing': swap(right.average, ['        if (count == 0) System.out.println("no marks");\n        else System', '        System']),
  },
}
export default slips
