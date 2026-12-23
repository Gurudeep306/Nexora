import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['f << word << "\\n";', 'std::ofstream("list.txt") << word << "\\n";']),
    'one-line': swap(right.save, ['f << word << "\\n"', 'f << word']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['        if (line.empty()) continue;', '        if (line.empty()) {\n            items++;\n            continue;\n        }']),
  },
  sum: {
    'not-closed': swap(right.sum, ['    }\n    close(f);', '    }'], ['        std::cout << total << "\\n";', '        std::cout << total << "\\n";\n        close(f);']),
    partial: swap(right.sum, ['while (std::getline(f, line)) total', 'while (std::getline(f, line) && std::isdigit(line[0])) total']),
  },
  best: {
    always: swap(right.best, ['if (score > best) ', '']),
    appends: swap(right.best, ['std::ofstream("best.txt") << score', 'std::ofstream("best.txt", std::ios::app) << score']),
  },
}
export default slips
