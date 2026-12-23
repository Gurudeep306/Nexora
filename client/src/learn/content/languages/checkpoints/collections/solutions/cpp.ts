import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const sum = prog`
#include <iostream>
#include <string>

int main() {
    int n;
    std::cin >> n;

    int total = 0;
    for (int i = 0; i < n; i++) {
        std::string item;
        int pieces, price;
        std::cin >> item >> pieces >> price;
        int money = pieces * price;
        total += money;
    }
    std::cout << n << " sales, " << total << " rupees\n";
}
`
const biggest = more(
  swap(sum, ['    int total = 0;\n', '    int total = 0;\n    int best = 0;\n    std::string best_item;\n'], ['        total += money;\n', `        total += money;
        if (money > best) {
            best = money;
            best_item = item;
        }
`]),
  String.raw`    std::cout << "Biggest: " << best_item << ", " << best << "\n";
`,
)
const items = more(
  swap(
    biggest,
    ['#include <string>\n', '#include <string>\n#include <unordered_map>\n#include <vector>\n'],
    ['    std::string best_item;\n', '    std::string best_item;\n    std::unordered_map<std::string, int> sold;\n    std::vector<std::string> names;\n'],
    ['        total += money;\n', '        total += money;\n        if (!sold.contains(item)) names.push_back(item);\n        sold[item] += money;\n'],
  ),
  String.raw`    for (const std::string& name : names) std::cout << name << " " << sold[name] << "\n";
`,
)
const top = more(
  swap(items, ['#include <iostream>\n', '#include <algorithm>\n#include <iostream>\n']),
  String.raw`
    std::ranges::stable_sort(names, [&](const auto& a, const auto& b) { return sold[a] > sold[b]; });
    for (int i = 0; i < (int)names.size() && i < 3; i++) {
        std::cout << i + 1 << ". " << names[i] << " " << sold[names[i]] << "\n";
    }
`,
)

const solutions: PackSolutions = {
  sum,
  biggest,
  items,
  top,
  seats: prog`
#include <iostream>
#include <string>

int main() {
    int rows, k;
    std::cin >> rows >> k;
    std::string wanted(k, '.');

    for (int r = 1; r <= rows; r++) {
        std::string row;
        std::cin >> row;
        if (row.find(wanted) != std::string::npos) {
            std::cout << r << "\n";
            return 0;
        }
    }
    std::cout << "none\n";
}
`,
  both: prog`
#include <iostream>
#include <set>
#include <sstream>
#include <string>

std::set<std::string> read_words() {
    std::string line, word;
    std::getline(std::cin, line);
    std::istringstream in(line);
    std::set<std::string> words;
    while (in >> word) words.insert(word);
    return words;
}

int main() {
    std::set<std::string> first = read_words();
    std::set<std::string> second = read_words();

    for (const std::string& thing : first) {
        if (second.contains(thing)) std::cout << thing << "\n";
    }
}
`,
}
export default solutions
