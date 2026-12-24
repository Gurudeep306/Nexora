import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    weeks: {
      starter: prog`
#include <iostream>

int main() {
    int total = 0, days = 0;
    for (int steps; std::cin >> steps; ) {
        total += steps;
        days++;
        if (days == 7) {
            std::cout << total << "\n";
            days = 0;
        }
    }
    if (days > 0) {
        std::cout << total << "\n";
    }
}
`,
      idiom: 'In gdb, `break 9` stops at the line that prints, so only at the end of a week.',
    },
    order: {
      starter: prog`
#include <cstddef>
#include <iostream>
#include <vector>

bool in_order(const std::vector<int> &xs) {
    bool ok = true;
    for (std::size_t i = 1; i < xs.size(); i++) {
        ok = xs[i] >= xs[i - 1];
    }
    return ok;
}

int main() {
    std::vector<int> row;
    for (int x; std::cin >> x; ) row.push_back(x);
    std::cout << (in_order(row) ? "yes" : "no") << "\n";
}
`,
      idiom: 'The library has this one: `std::ranges::is_sorted(row)`.',
    },
    votes: {
      starter: prog`
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> names;    // in the order of their first vote
    std::map<std::string, int> counts;
    for (std::string vote; std::cin >> vote; ) {
        if (!counts.contains(vote)) names.push_back(vote);
        counts[vote]++;
    }

    std::string best;
    int most = 0;
    for (const std::string &name : names) {
        if (counts[name] > most) {
            best = name;
        }
    }
    std::cout << best << " " << counts[best] << "\n";
}
`,
      idiom: "With `counts[name] > counts[best]` you don't need `most` at all: one thing less that can be forgotten.",
    },
    middle: {
      starter: prog`
#include <iostream>

int middle(int a, int b, int c) {
    if (a <= b && b <= c) return b;
    if (a <= c && c <= b) return c;
    if (b <= a && a <= c) return a;
    if (b <= c && c <= a) return b;
    if (c <= a && a <= b) return a;
    return c;
}

int main() {
    int a, b, c;
    std::cin >> a >> b >> c;
    std::cout << middle(a, b, c) << "\n";
}
`,
      idiom: 'No branch at all: `std::max(std::min(a, b), std::min(std::max(a, b), c))`.',
    },
  },
}
export default pack
