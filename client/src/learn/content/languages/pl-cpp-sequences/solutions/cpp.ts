import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  undo: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) {
        if (x != 0) v.push_back(x);
        else if (!v.empty()) v.pop_back();
    }
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
  'sorted-insert': prog`
#include <iostream>
#include <vector>

int main() {
    int x;
    std::cin >> x;
    std::vector<int> v;
    for (int n; std::cin >> n; ) v.push_back(n);
    auto it = v.begin();
    while (it != v.end() && *it < x) ++it;
    v.insert(it, x);
    for (int n : v) std::cout << n << " ";
    std::cout << "\n";
}
`,
  'last-k': prog`
#include <deque>
#include <iostream>

int main() {
    size_t k;
    std::cin >> k;
    std::deque<int> d;
    for (int x; std::cin >> x; ) {
        d.push_back(x);
        if (d.size() > k) d.pop_front();
    }
    for (int x : d) std::cout << x << " ";
    std::cout << "\n";
}
`,
  pads: prog`
#include <iostream>
#include <iterator>
#include <list>

int main() {
    std::list<int> xs;
    for (int n; std::cin >> n; ) xs.push_back(n);
    for (auto it = xs.begin(); it != xs.end(); ++it) {
        if (*it < 0) xs.insert(std::next(it), 0);
    }
    for (int x : xs) std::cout << x << " ";
    std::cout << "\n";
}
`,
  dice: prog`
#include <array>
#include <iostream>

int main() {
    std::array<int, 6> count{};
    for (int d; std::cin >> d; ) count[d - 1]++;
    for (int c : count) std::cout << c << "\n";
}
`,
}
export default solutions
