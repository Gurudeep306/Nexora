import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/cpp'

const slips: PackSlips = {
  total: {
    each: swap(right.total, ['        expenses.push_back(amount);\n    }\n    std::cout << "total " << total(expenses) << "\\n";\n', '        expenses.push_back(amount);\n        std::cout << "total " << total(expenses) << "\\n";\n    }\n']),
    count: swap(right.total, ['std::accumulate(amounts.begin(), amounts.end(), 0)', 'static_cast<int>(amounts.size())'], ['#include <numeric>\n', '']),
    last: swap(right.total, ['std::accumulate(amounts.begin(), amounts.end(), 0)', 'amounts.back()'], ['#include <numeric>\n', '']),
  },
  refuse: {
    bare: swap(right.refuse, ['"refused " << amount << "\\n"', '"refused\\n"']),
    silent: swap(right.refuse, ['            std::cout << "refused " << amount << "\\n";\n', '']),
    ends: swap(right.refuse, ['continue;', 'break;']),
    counted: swap(right.refuse, ['"\\n";\n            continue;\n', '"\\n";\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['expenses.pop_back()', 'expenses.erase(expenses.begin())']),
    all: swap(right.undo, ['if (!expenses.empty()) expenses.pop_back();', 'expenses.clear();']),
  },
  groups: {
    alphabet: swap(right.groups, ['    Sums sums = by_category(expenses);\n', '    Sums sums = by_category(expenses);\n    std::sort(sums.begin(), sums.end());\n'], ['#include <iostream>\n', '#include <algorithm>\n#include <iostream>\n']),
    rows: swap(right.groups, ['Sums sums = by_category(expenses);', 'const Sums& sums = expenses;']),
    newest: swap(right.groups, ['second += amount', 'second = amount']),
  },
  order: {
    name: swap(right.order, ['return a.second > b.second;', 'return a.first < b.first;']),
    small: swap(right.order, ['a.second > b.second', 'a.second < b.second']),
    equal: swap(right.order, ['    std::stable_sort(sums', '    std::reverse(sums.begin(), sums.end());\n    std::stable_sort(sums']),
  },
  limits: {
    nolimit: swap(right.limits, ['limits.count(category) && sum', 'sum']),
    at: swap(right.limits, ['sum > limits[category]', 'sum >= limits[category]']),
    first: swap(right.limits, ['limits[name] = amount', 'limits.insert({name, amount})']),
  },
  count: {
    extra: swap(right.count, ['int lines = 0;', 'int lines = 1;']),
    letters: swap(right.count, ['        std::istringstream in(line);\n        for (std::string word; in >> word;) words++;', '        words += static_cast<int>(line.size());'], ['#include <sstream>\n', '']),
    spaces: swap(right.count, ['        std::istringstream in(line);\n        for (std::string word; in >> word;) words++;', '        words++;\n        for (char c : line) {\n            if (c == \' \') words++;\n        }'], ['#include <sstream>\n', '']),
    empty: swap(right.count, ['        lines++;', '        if (line.empty()) continue;\n        lines++;']),
  },
  clean: {
    digits: swap(right.clean, ['std::isalpha(', 'std::isalnum(']),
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
    first: swap(right.where, ['            found_on[word].insert(lines);', '            if (found_on[word].empty()) found_on[word].insert(lines);']),
    last: swap(right.where, ['found_on[word].insert(lines)', 'found_on[word] = {lines}']),
    twice: swap(right.where, ['std::map<std::string, std::set<int>>', 'std::map<std::string, std::multiset<int>>']),
    zero: swap(right.where, ['insert(lines)', 'insert(lines - 1)']),
  },
  lengths: {
    number: swap(right.lengths, ['std::string(count, \'#\')', 'count']),
    different: swap(right.lengths, ['            lengths[word.size()]++', '            if (counts[word] == 1) lengths[word.size()]++']),
    gaps: swap(right.lengths, ['    for (const auto& [length, count] : lengths) {\n        std::cout << length << " " << std::string(count, \'#\')', '    for (size_t length = 1; length <= lengths.rbegin()->first; length++) {\n        std::cout << length << " " << std::string(lengths[length], \'#\')']),
  },
  place: {
    turned: swap(right.place, ['r + 1 << " " << c + 1', 'c + 1 << " " << r + 1']),
    zero: swap(right.place, ['r + 1 << " " << c + 1', 'r << " " << c']),
  },
  walk: {
    updown: swap(right.walk, ['{\'n\', {-1, 0}}', '{\'n\', {1, 0}}'], ['{\'s\', {1, 0}}', '{\'s\', {-1, 0}}']),
    through: swap(right.walk, ['        if (!can_enter(grid, r + down, c + right)) continue;\n', '']),
    stops: swap(right.walk, [') continue;', ') break;']),
  },
  coins: {
    all: swap(right.coins, ['        if (grid[r][c] == \'o\') coins++;\n', ''], ['    int coins = 0;\n', '    int coins = 0;\n    for (const std::string& row : grid) {\n        for (char place : row) coins += place == \'o\';\n    }\n']),
    again: swap(right.coins, ['        grid[r][c] = \'.\';\n', '']),
    floor: swap(right.coins, ["        if (grid[r][c] == 'o') coins++;", '        coins++;']),
  },
  door: {
    once: swap(right.door, ["if (grid[r][c] == 'k') has_key = true;\n", "if (grid[r][c] == 'k') has_key = true;\n        if (grid[r][c] == 'D') has_key = false;\n"]),
    open: swap(right.door, ['return has_key', 'return true || has_key']),
    wall: swap(right.door, ['return has_key', 'return false && has_key']),
  },
  lamp: {
    after: swap(right.lamp, ['            end = "dark";\n            break;\n', '            end = "dark";\n']),
    late: swap(right.lamp, ['        if (steps == oil) {\n            end = "dark";\n            break;\n        }\n', ''], ['    for (char move : moves) {\n', '    for (char move : moves) {\n        if (steps == oil) {\n            end = "dark";\n            break;\n        }\n']),
    bumps: swap(right.lamp, ['        if (!can_enter', '        steps++;\n        if (!can_enter'], ['        c += right;\n        steps++;\n', '        c += right;\n']),
    last: swap(right.lamp, ["        if (grid[r][c] == 'X') {", '        if (steps == oil) {\n            end = "dark";\n            break;\n        }\n        if (grid[r][c] == \'X\') {']),
  },
  draw: {
    old: swap(right.draw, ['    grid[r][c] = \'.\';\n    int coins', '    const std::vector<std::string> start = grid;\n    grid[r][c] = \'.\';\n    int coins'], ['for (const std::string& row : grid)', 'for (const std::string& row : start)']),
    trail: swap(right.draw, ['    grid[r][c] = \'.\';\n    int', '    int']),
    hidden: swap(right.draw, ['    grid[r][c] = \'@\';\n', '']),
  },
}
export default slips
