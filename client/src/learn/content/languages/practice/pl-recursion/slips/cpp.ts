import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

/** Each note that fits is taken, in the order they come. */
const rush = prog`
#include <iostream>
#include <vector>

bool can_pay(const std::vector<int> &notes, int i, int price) {
    if (price == 0) {
        return true;
    }
    if (i == (int)notes.size()) {
        return false;
    }
    if (notes[i] <= price) {
        return can_pay(notes, i + 1, price - notes[i]);
    }
    return can_pay(notes, i + 1, price);
}

int main() {
    // This part reads price and notes.
    int price;
    std::cin >> price;
    std::vector<int> notes;
    for (int x; std::cin >> x; ) notes.push_back(x);

    bool paid = can_pay(notes, 0, price);
    std::cout << (paid ? "yes" : "no") << "\n";
}
`

const slips: PackSlips = {
  rounds: {
    'one-more': swap(s.rounds, ['        return 0;', '        return 1;']),
    'odd-one': swap(s.rounds, ['    return 1 + rounds((n + 1) / 2);', '    return 1 + rounds(n / 2);']),
  },
  brackets: {
    'open-only': swap(s.brackets, ['    draw(n - 1);\n    std::cout << ")";', '    draw(n - 1);']),
    'side-by-side': swap(s.brackets, ['    draw(n - 1);\n    std::cout << ")";', '    std::cout << ")";\n    draw(n - 1);']),
  },
  mirror: {
    'ends-only': swap(s.mirror, [' && same(word, left + 1, right - 1)', '']),
    turned: swap(s.mirror, ['"yes" : "no"', '"no" : "yes"']),
  },
  'exact-change': {
    rush,
    enough: swap(s['exact-change'], ['    if (price == 0) {\n        return true;\n    }\n    if (i == (int)notes.size() || price < 0) {', '    if (price <= 0) {\n        return true;\n    }\n    if (i == (int)notes.size()) {']),
    'small-first': swap(rush, ['    bool paid = can_pay(notes, 0, price);', '    std::sort(notes.begin(), notes.end());\n    bool paid = can_pay(notes, 0, price);'], ['#include <iostream>', '#include <algorithm>\n#include <iostream>']),
    neighbours: swap(s['exact-change'], ['    if (price == 0) {\n        return true;\n    }\n    if (i == (int)notes.size() || price < 0) {\n        return false;\n    }\n    return can_pay(notes, i + 1, price - notes[i]) || can_pay(notes, i + 1, price);', '    for (int from = i; from < (int)notes.size(); from++) {\n        int sum = 0;\n        for (int k = from; k < (int)notes.size(); k++) {\n            sum += notes[k];\n            if (sum == price) {\n                return true;\n            }\n        }\n    }\n    return false;']),
  },
}
export default slips
