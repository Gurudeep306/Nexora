import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  closest: {
    unsorted: prog`
#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    int best = std::abs(v[1] - v[0]);
    for (size_t i = 2; i < v.size(); i++) best = std::min(best, std::abs(v[i] - v[i - 1]));
    std::cout << best << "\n";
}
`,
    largest: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    std::sort(v.begin(), v.end());
    int best = v[1] - v[0];
    for (size_t i = 2; i < v.size(); i++) best = std::max(best, v[i] - v[i - 1]);
    std::cout << best << "\n";
}
`,
  },
  'last-digit': {
    'one-key': prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    std::stable_sort(v.begin(), v.end(), [](int a, int b) {
        return a % 10 < b % 10;
    });
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
    and: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    std::stable_sort(v.begin(), v.end(), [](int a, int b) {
        return a % 10 < b % 10 && a > b;
    });
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
  },
  rank: {
    lower: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n;
    std::cin >> n;
    std::vector<int> v(n);
    for (int& x : v) std::cin >> x;
    std::sort(v.begin(), v.end());
    for (int x; std::cin >> x; ) {
        auto it = std::lower_bound(v.begin(), v.end(), x);
        std::cout << v.end() - it + 1 << "\n";
    }
}
`,
    'from-front': prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n;
    std::cin >> n;
    std::vector<int> v(n);
    for (int& x : v) std::cin >> x;
    std::sort(v.begin(), v.end());
    for (int x; std::cin >> x; ) {
        auto it = std::upper_bound(v.begin(), v.end(), x);
        std::cout << it - v.begin() + 1 << "\n";
    }
}
`,
  },
  clean: {
    keep: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    auto gone = std::erase_if(v, [](int x) { return x >= 0 && x <= 100; });
    std::cout << gone << "\n";
    if (v.empty()) std::cout << "none";
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
    edges: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    auto gone = std::erase_if(v, [](int x) { return x <= 0 || x >= 100; });
    std::cout << gone << "\n";
    if (v.empty()) std::cout << "none";
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
  },
  below: {
    'whole-average': prog`
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    int avg = std::accumulate(v.begin(), v.end(), 0) / (int)v.size();
    std::cout << std::count_if(v.begin(), v.end(), [=](int x) { return x < avg; }) << "\n";
}
`,
    'equal-too': prog`
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    double avg = std::accumulate(v.begin(), v.end(), 0.0) / v.size();
    std::cout << std::count_if(v.begin(), v.end(), [=](int x) { return x <= avg; }) << "\n";
}
`,
  },
}
export default slips
