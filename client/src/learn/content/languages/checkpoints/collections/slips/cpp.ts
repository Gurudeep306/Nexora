import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/cpp'
import pack from '../in/cpp'

const SHOWN = String.raw`    std::cout << first.size() << " " << second.size() << "\n";
`
/** From the starter, with two plain lists. */
const lists = (lines: string) => swap(pack.tasks.both.starter, ['#include <iostream>\n', '#include <algorithm>\n#include <iostream>\n'], [SHOWN, lines])

const slips: PackSlips = {
  sum: {
    'one-each': swap(s.sum, ['pieces * price', 'price']),
    pieces: swap(s.sum, ['int total = 0;\n', 'int total = 0;\n    int count = 0;\n'], ['        total +=', '        count += pieces;\n        total +='], ['<< n << " sales', '<< count << " sales']),
  },
  biggest: {
    price: swap(s.biggest, ['if (money > best)', 'if (price > best)'], ['best = money', 'best = price']),
    last: swap(s.biggest, ['money > best', 'money >= best']),
  },
  items: {
    overwritten: swap(s.items, ['sold[item] += money', 'sold[item] = money']),
    'every-line': swap(s.items, ['        if (!sold.contains(item)) names.push_back(item);\n', '        names.push_back(item + " " + std::to_string(money));\n'], [' << name << " " << sold[name]', ' << name']),
    alphabet: swap(s.items, ['#include <unordered_map>\n', '#include <map>\n#include <unordered_map>\n'], ['std::unordered_map<', 'std::map<'], ['const std::string& name : names', 'const auto& [name, money] : sold'], ['sold[name] <<', 'money <<']),
  },
  top: {
    smallest: swap(s.top, ['sold[a] > sold[b]', 'sold[a] < sold[b]']),
    all: swap(s.top, [' && i < 3', '']),
    turned: swap(s.top, ['sold[a] > sold[b]; });\n', 'sold[a] < sold[b]; });\n    std::ranges::reverse(names);\n']),
  },
  seats: {
    apart: swap(s.seats, ['row.find(wanted) != std::string::npos', '(int)std::ranges::count(row, wanted[0]) >= k'], ['#include <iostream>\n', '#include <algorithm>\n#include <iostream>\n']),
    'from-zero': swap(s.seats, ['<< r <<', '<< r - 1 <<']),
  },
  both: {
    repeated: lists(prog`
    std::ranges::sort(first);
    for (const std::string& thing : first) {
        if (std::ranges::count(second, thing) > 0) std::cout << thing << "\n";
    }
`),
    unsorted: lists(prog`
    for (int i = 0; i < (int)first.size(); i++) {
        bool before = std::count(first.begin(), first.begin() + i, first[i]) > 0;
        if (!before && std::ranges::count(second, first[i]) > 0) std::cout << first[i] << "\n";
    }
`),
  },
}
export default slips
