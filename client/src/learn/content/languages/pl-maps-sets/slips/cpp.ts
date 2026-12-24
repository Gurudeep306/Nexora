import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  'phone-book': {
    'first-stays': right['phone-book'].replace('book[name] = number', 'book.insert({name, number})'),
    'prints-key': right['phone-book'].replace('<< book[name]', '<< name'),
    'says-zero': swap(right['phone-book'], ['    if (book.contains(name)) {\n        std::cout << book[name] << "\\n";\n    } else {\n        std::cout << "none\\n";\n    }', '    std::cout << book[name] << "\\n";']),
  },
  'no-repeats': {
    neighbours: right['no-repeats'].replace('std::unordered_set<int> seen;', 'int last = -1;').replace('!seen.contains(x)', 'x != last').replace('seen.insert(x)', 'last = x'),
    sorted: right['no-repeats'].replace('            std::cout << x << "\\n";\n', '').replace('            seen.insert(x);\n        }\n    }', '            seen.insert(x);\n        }\n    }\n    for (int k = 0; k < 100; k++) {\n        if (seen.contains(k)) std::cout << k << "\\n";\n    }'),
    'only-single': swap(right['no-repeats'], ['#include <unordered_set>\n', '#include <algorithm>\n#include <vector>\n'], ['    std::unordered_set<int> seen;\n    int x;\n    while (std::cin >> x) {\n        if (!seen.contains(x)) {\n            std::cout << x << "\\n";\n            seen.insert(x);\n        }\n    }', '    std::vector<int> xs;\n    for (int x; std::cin >> x; ) xs.push_back(x);\n    for (int x : xs) {\n        if (std::ranges::count(xs, x) == 1) std::cout << x << "\\n";\n    }']),
    'only-repeats': swap(right['no-repeats'], ['        if (!seen.contains(x)) {\n            std::cout << x << "\\n";\n            seen.insert(x);\n        }', '        if (seen.contains(x)) std::cout << x << "\\n";\n        seen.insert(x);']),
  },
  anagram: {
    'only-looks': right.anagram.replace('count[c]--', 'count[c] = 0'),
    'one-way': right.anagram.replace('n != 0', 'n > 0'),
    'letters-and-length': swap(right.anagram, ['#include <unordered_map>\n', '#include <set>\n'], ['    std::unordered_map<char, int> count;\n    for (char c : a) count[c]++;\n    for (char c : b) count[c]--;\n    bool same = true;\n    for (const auto& [c, n] : count) {\n        if (n != 0) same = false;\n    }', '    bool same = a.size() == b.size() && std::set<char>(a.begin(), a.end()) == std::set<char>(b.begin(), b.end());']),
  },
  'word-count': {
    'words-only': right['word-count'].replace('<< word << " " << n <<', '<< word <<'),
    'one-short': right['word-count'].replace('<< n <<', '<< n - 1 <<'),
  },
  walk: {
    'no-start': right.walk.replace(' = {{0, 0}}', ''),
    'counts-moves': right.walk.replace('seen.size()', 'moves.size() + 1'),
    'moves-only': swap(right.walk, ['seen.size()', 'moves.size()']),
    'sum-as-key': swap(right.walk, ['#include <utility>\n', ''], ['std::set<std::pair<int, int>> seen = {{0, 0}}', 'std::set<int> seen = {0}'], ['seen.insert({x, y})', 'seen.insert(x + y)']),
    glued: swap(right.walk, ['#include <utility>\n', '#include <string>\n'], ['std::set<std::pair<int, int>> seen = {{0, 0}}', 'std::set<std::string> seen = {"00"}'], ['seen.insert({x, y})', 'seen.insert(std::to_string(x) + std::to_string(y))']),
  },
}
export default slips
