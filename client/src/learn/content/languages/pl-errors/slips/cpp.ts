import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  sum: {
    stops: swap(right.sum, ['            bad++;\n', '            bad++;\n            break;\n']),
    'counts-all': swap(right.sum, ['        try {\n', '        bad++;\n        try {\n'], ['            bad++;\n', '']),
    'counts-good': swap(right.sum, ['std::stoi(word);', 'std::stoi(word);\n            bad++;'], ['{\n            bad++;\n        }\n    }', '{\n            continue;\n        }\n    }']),
    uncaught: swap(right.sum, ['        try {\n            total += std::stoi(word);\n        } catch (const std::invalid_argument&) {\n            bad++;\n        }', '        total += std::stoi(word);']),
  },
  order: {
    skips: swap(right.order, ['items) result += price(item);', 'items) if (menu.count(item)) result += price(item);']),
    both: swap(right.order, ['    for (const auto& item : items) result += price(item);', '    for (const auto& item : items) {\n        try {\n            result += price(item);\n        } catch (const std::out_of_range&) {\n            std::cout << "no bill\\n";\n        }\n    }']),
    uncaught: swap(right.order, ['    try {\n        int t = total(items);\n        std::cout << t << "\\n";\n    } catch (const std::out_of_range&) {\n        std::cout << "no bill\\n";\n    }', '    std::cout << total(items) << "\\n";']),
  },
  withdraw: {
    negative: swap(right.withdraw, ['n <= 0 || ', '']),
    edge: swap(right.withdraw, ['n > balance', 'n >= balance']),
    zero: swap(right.withdraw, ['n <= 0', 'n < 0']),
  },
  average: {
    'as-zero': swap(right.average, ['skipped++;', 'skipped++;\n            count++;']),
    'zero-if-none': swap(right.average, ['"no marks\\n"', '"0 " << skipped << "\\n"']),
  },
}
export default slips
