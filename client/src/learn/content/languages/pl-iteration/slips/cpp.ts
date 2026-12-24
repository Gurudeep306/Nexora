import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

/* The known wrong programs: each is the solution with one thing wrong. */
const slips: PackSlips = {
  groups: {
    'counts-itself': right.groups.replace('int sum = 0', 'int sum = many'),
    'one-group': right.groups.replace('<< sum << "\\n";', '<< sum << "\\n";\n        break;'),
    'runs-on': swap(right.groups, ['    while (it', '    int sum = 0;\n    while (it'], ['        int sum = 0;\n', '']),
    'no-empty': swap(right.groups, ['        std::cout << sum', '        if (many > 0) std::cout << sum']),
  },
  winners: {
    'worst-first': right.winners.replace('a.second > b.second', 'a.second < b.second'),
    'from-zero': right.winners.replace('<< i + 1 <<', '<< i <<'),
    'ties-turned': swap(right.winners, ['return a.second > b.second; });', 'return a.second < b.second; });\n    std::ranges::reverse(rows);']),
    'marks-alone': swap(right.winners, ['#include <utility>\n', ''], ['std::vector<std::pair<std::string, int>> rows(n);', 'std::vector<std::string> names(n);\n    std::vector<int> marks(n);'], ['for (auto &row : rows) std::cin >> row.first;', 'for (auto &name : names) std::cin >> name;'], ['for (auto &row : rows) std::cin >> row.second;', 'for (auto &mark : marks) std::cin >> mark;'], ['std::ranges::stable_sort(rows, [](const auto &a, const auto &b) { return a.second > b.second; });', 'std::ranges::sort(marks, std::greater{});'], ['rows[i].first', 'names[i]'], ['#include <algorithm>\n', '#include <algorithm>\n#include <functional>\n']),
  },
  sale: {
    'old-sum': right.sale.replace('total += price - 10', 'total += price'),
    'sale-first': right.sale.replace('price < 100', 'price - 10 < 100'),
    'above-only': right.sale.replace('< 100', '<= 100'),
  },
  mirror: {
    'n-too': right.mirror.replace('iota(n + 1)', 'iota(n)'),
    'k-tries': right.mirror.replace('std::views::filter(mirror) | std::views::take(k)', 'std::views::take(k) | std::views::filter(mirror)'),
    'one-too-many': swap(right.mirror, ['views::take(k)', 'views::take(k + 1)']),
    'ends-only': swap(right.mirror, ['s == std::string(s.rbegin(), s.rend())', 's.front() == s.back()']),
  },
  turns: {
    'one-by-one': right.turns.replace('int y = second()', 'int y = x != 0 ? 0 : second()'),
    'stop-together': right.turns.replace('x == 0 && y == 0', 'x == 0 || y == 0'),
    'no-last-one': swap(right.turns, ['            x = 0;\n', '            x = 0;\n            return 0;\n']),
  },
}
export default slips
