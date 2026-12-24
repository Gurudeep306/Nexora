import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['f << word << "\\n";', 'std::ofstream("list.txt") << word << "\\n";']),
    'one-line': swap(right.save, ['f << word << "\\n"', 'f << word']),
    spaces: swap(right.save, ['f << word << "\\n"', 'f << word << " "']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['        if (line.empty()) continue;', '        if (line.empty()) {\n            items++;\n            continue;\n        }']),
  },
  sum: {
    'not-closed': swap(right.sum, ['    }\n    close(f);', '    }'], ['        std::cout << total << "\\n";', '        std::cout << total << "\\n";\n        close(f);']),
    partial: swap(right.sum, ['while (std::getline(f, line)) total', 'while (std::getline(f, line) && std::isdigit(line[0])) total']),
    'too-early': swap(right.sum, ['    try {\n        int total = total_of(f);\n        std::cout << total << "\\n";', '    std::string result;\n    try {\n        result = std::to_string(total_of(f));'], ['std::cout << "bad line\\n";\n    }\n    close(f);', 'result = "bad line";\n    }\n    close(f);\n    std::cout << result << "\\n";']),
    uncaught: swap(right.sum, ['    try {\n        int total = total_of(f);\n        std::cout << total << "\\n";\n    } catch (const std::invalid_argument&) {\n        std::cout << "bad line\\n";\n    }', '    std::cout << total_of(f) << "\\n";']),
  },
  best: {
    always: swap(right.best, ['if (score > best) ', '']),
    appends: swap(right.best, ['std::ofstream("best.txt") << score', 'std::ofstream("best.txt", std::ios::app) << score']),
    'nothing-saved': swap(right.best, ['best = -1;', 'best = 1000;'], ['if (f) f >> best;', 'if (f) f >> best;']),
    'zero-lost': swap(right.best, ['best = -1;', 'best = 0;']),
  },
}
export default slips
