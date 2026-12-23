import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

const slips: PackSlips = {
  total: {
    count: swap(right.total, ['std::accumulate(amounts.begin(), amounts.end(), 0)', 'static_cast<int>(amounts.size())'], ['#include <numeric>\n', '']),
    last: swap(right.total, ['std::accumulate(amounts.begin(), amounts.end(), 0)', 'amounts.back()'], ['#include <numeric>\n', '']),
  },
  refuse: {
    counted: swap(right.refuse, ['"\\n";\n            continue;\n', '"\\n";\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['expenses.pop_back()', 'expenses.erase(expenses.begin())']),
    all: swap(right.undo, ['if (!expenses.empty()) expenses.pop_back();', 'expenses.clear();']),
  },
  groups: {
    rows: swap(right.groups, ['Sums sums = by_category(expenses);', 'const Sums& sums = expenses;']),
    newest: swap(right.groups, ['second += amount', 'second = amount']),
  },
  order: {
    small: swap(right.order, ['a.second > b.second', 'a.second < b.second']),
    equal: swap(right.order, ['    std::stable_sort(sums', '    std::reverse(sums.begin(), sums.end());\n    std::stable_sort(sums']),
  },
  limits: {
    at: swap(right.limits, ['sum > limits[category]', 'sum >= limits[category]']),
    first: swap(right.limits, ['limits[name] = amount', 'limits.insert({name, amount})']),
  },
  count: {
    spaces: swap(right.count, ['        std::istringstream in(line);\n        for (std::string word; in >> word;) words++;', '        words++;\n        for (char c : line) {\n            if (c == \' \') words++;\n        }'], ['#include <sstream>\n', '']),
    empty: swap(right.count, ['        lines++;', '        if (line.empty()) continue;\n        lines++;']),
  },
  clean: {
    case: swap(right.clean, ['static_cast<char>(std::tolower(c))', 'static_cast<char>(c)']),
    dash: swap(right.clean, ['if (!word.empty()) ', '']),
  },
  top: {
    reverse: swap(right.top, ['    std::stable_sort(', '    std::reverse(names.begin(), names.end());\n    std::stable_sort(']),
    all: swap(right.top, ['    if (names.size() > TOP) names.resize(TOP);\n', ''], ['const size_t TOP = 3;\n', '']),
  },
  ignore: {
    late: swap(right.ignore, ['if (!ignored.count(word)) names', 'names'], ['names.resize(TOP);\n', 'names.resize(TOP);\n    std::erase_if(names, [&](const auto& word) { return ignored.count(word) > 0; });\n']),
    gone: swap(right.ignore, ['            words++;', '            if (ignored.count(word)) continue;\n            words++;']),
    titled: swap(right.ignore, ['    const std::set<std::string> ignored(first.begin(), first.end());', '    const std::set<std::string> ignored(first.begin(), first.end());\n    lines++;\n    for (const std::string& word : first) {\n        words++;\n        counts[word]++;\n    }']),
  },
  where: {
    twice: swap(right.where, ['std::map<std::string, std::set<int>>', 'std::map<std::string, std::multiset<int>>']),
    zero: swap(right.where, ['insert(lines)', 'insert(lines - 1)']),
  },
  lengths: {
    different: swap(right.lengths, ['            lengths[word.size()]++', '            if (counts[word] == 1) lengths[word.size()]++']),
    gaps: swap(right.lengths, ['    for (const auto& [length, count] : lengths) {\n        std::cout << length << " " << std::string(count, \'#\')', '    for (size_t length = 1; length <= lengths.rbegin()->first; length++) {\n        std::cout << length << " " << std::string(lengths[length], \'#\')']),
  },
  place: {
    turned: swap(right.place, ['r + 1 << " " << c + 1', 'c + 1 << " " << r + 1']),
    zero: swap(right.place, ['r + 1 << " " << c + 1', 'r << " " << c']),
  },
  walk: {
    through: swap(right.walk, ['        if (!can_enter(grid, r + down, c + right)) continue;\n', '']),
    stops: swap(right.walk, [') continue;', ') break;']),
  },
  coins: {
    again: swap(right.coins, ['        grid[r][c] = \'.\';\n', '']),
    floor: swap(right.coins, ["        if (grid[r][c] == 'o') coins++;", '        coins++;']),
  },
  door: {
    once: swap(right.door, ["if (grid[r][c] == 'k') has_key = true;\n", "if (grid[r][c] == 'k') has_key = true;\n        if (grid[r][c] == 'D') has_key = false;\n"]),
    open: swap(right.door, ['return has_key', 'return true || has_key']),
    wall: swap(right.door, ['return has_key', 'return false && has_key']),
  },
  lamp: {
    bumps: swap(right.lamp, ['        if (!can_enter', '        steps++;\n        if (!can_enter'], ['        c += right;\n        steps++;\n', '        c += right;\n']),
    last: swap(right.lamp, ["        if (grid[r][c] == 'X') {", '        if (steps == oil) {\n            end = "dark";\n            break;\n        }\n        if (grid[r][c] == \'X\') {']),
  },
  draw: {
    trail: swap(right.draw, ['    grid[r][c] = \'.\';\n    int', '    int']),
    hidden: swap(right.draw, ['    grid[r][c] = \'@\';\n', '']),
  },
}
export default slips
