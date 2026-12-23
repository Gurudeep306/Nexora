import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  results: {
    'worst-first': prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<int, std::string>> v;
    std::string name;
    int mark;
    while (std::cin >> name >> mark) v.push_back({mark, name});
    std::sort(v.begin(), v.end());
    for (const auto& [m, who] : v) std::cout << who << "\n";
}
`,
    'names-back': prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<int, std::string>> v;
    std::string name;
    int mark;
    while (std::cin >> name >> mark) v.push_back({mark, name});
    std::sort(v.rbegin(), v.rend());
    for (const auto& [m, who] : v) std::cout << who << "\n";
}
`,
  },
  earliest: {
    'each-part': prog`
#include <algorithm>
#include <iostream>
#include <tuple>
#include <vector>

int main() {
    std::vector<int> hs, ms, ss;
    int h, m, s;
    while (std::cin >> h >> m >> s) {
        hs.push_back(h);
        ms.push_back(m);
        ss.push_back(s);
    }
    std::cout << *std::min_element(hs.begin(), hs.end()) << " "
              << *std::min_element(ms.begin(), ms.end()) << " "
              << *std::min_element(ss.begin(), ss.end()) << "\n";
}
`,
    'hours-only': prog`
#include <algorithm>
#include <iostream>
#include <tuple>
#include <vector>

int main() {
    std::vector<std::tuple<int, int, int>> v;
    int h, m, s;
    while (std::cin >> h >> m >> s) v.push_back({h, m, s});
    auto [bh, bm, bs] = *std::min_element(v.begin(), v.end(),
        [](const auto& a, const auto& b) { return std::get<0>(a) < std::get<0>(b); });
    std::cout << bh << " " << bm << " " << bs << "\n";
}
`,
  },
  repeat: {
    zero: prog`
#include <iostream>
#include <optional>
#include <set>
#include <vector>

std::optional<int> first_repeat(const std::vector<int>& v) {
    std::set<int> seen;
    for (int x : v) {
        if (seen.contains(x)) return x;
        seen.insert(x);
    }
    return std::nullopt;
}

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    if (int r = first_repeat(v).value_or(0)) std::cout << r << "\n";
    else std::cout << "none\n";
}
`,
    last: prog`
#include <iostream>
#include <optional>
#include <set>
#include <vector>

std::optional<int> first_repeat(const std::vector<int>& v) {
    std::set<int> seen;
    std::optional<int> found;
    for (int x : v) {
        if (seen.contains(x)) found = x;
        seen.insert(x);
    }
    return found;
}

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    if (auto r = first_repeat(v)) std::cout << *r << "\n";
    else std::cout << "none\n";
}
`,
  },
  'even-squares': {
    'take-first': prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    int n;
    std::cin >> n;
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    auto even = [](int x) { return x % 2 == 0; };
    auto square = [](int x) { return x * x; };
    for (int x : v | std::views::take(n) | std::views::filter(even) | std::views::transform(square))
        std::cout << x << " ";
    std::cout << "\n";
}
`,
    drop: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    int n;
    std::cin >> n;
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    auto even = [](int x) { return x % 2 == 0; };
    auto square = [](int x) { return x * x; };
    for (int x : v | std::views::filter(even) | std::views::drop(n) | std::views::transform(square))
        std::cout << x << " ";
    std::cout << "\n";
}
`,
  },
}
export default slips
