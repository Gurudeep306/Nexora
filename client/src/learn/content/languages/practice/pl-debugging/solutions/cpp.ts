import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  weeks: prog`
#include <iostream>

int main() {
    int total = 0, days = 0;
    for (int steps; std::cin >> steps; ) {
        total += steps;
        days++;
        if (days == 7) {
            std::cout << total << "\n";
            total = 0;
            days = 0;
        }
    }
    if (days > 0) {
        std::cout << total << "\n";
    }
}
`,
  order: prog`
#include <cstddef>
#include <iostream>
#include <vector>

bool in_order(const std::vector<int> &xs) {
    bool ok = true;
    for (std::size_t i = 1; i < xs.size(); i++) {
        if (xs[i] < xs[i - 1]) {
            ok = false;
        }
    }
    return ok;
}

int main() {
    std::vector<int> row;
    for (int x; std::cin >> x; ) row.push_back(x);
    std::cout << (in_order(row) ? "yes" : "no") << "\n";
}
`,
  votes: prog`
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
            most = counts[name];
        }
    }
    std::cout << best << " " << counts[best] << "\n";
}
`,
  middle: prog`
#include <iostream>

int middle(int a, int b, int c) {
    if (a <= b && b <= c) return b;
    if (a <= c && c <= b) return c;
    if (b <= a && a <= c) return a;
    if (b <= c && c <= a) return c;
    if (c <= a && a <= b) return a;
    return b;
}

int main() {
    int a, b, c;
    std::cin >> a >> b >> c;
    std::cout << middle(a, b, c) << "\n";
}
`,
}
export default solutions
