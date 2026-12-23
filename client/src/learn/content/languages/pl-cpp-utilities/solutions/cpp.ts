import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  results: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<int, std::string>> v;
    std::string name;
    int mark;
    while (std::cin >> name >> mark) v.push_back({-mark, name});
    std::sort(v.begin(), v.end());
    for (const auto& [m, who] : v) std::cout << who << "\n";
}
`,
  earliest: prog`
#include <algorithm>
#include <iostream>
#include <tuple>
#include <vector>

int main() {
    std::vector<std::tuple<int, int, int>> v;
    int h, m, s;
    while (std::cin >> h >> m >> s) v.push_back({h, m, s});
    auto [bh, bm, bs] = *std::min_element(v.begin(), v.end());
    std::cout << bh << " " << bm << " " << bs << "\n";
}
`,
  repeat: prog`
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
    if (auto r = first_repeat(v)) std::cout << *r << "\n";
    else std::cout << "none\n";
}
`,
  'even-squares': prog`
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
    for (int x : v | std::views::filter(even) | std::views::take(n) | std::views::transform(square))
        std::cout << x << " ";
    std::cout << "\n";
}
`,
}
export default solutions
