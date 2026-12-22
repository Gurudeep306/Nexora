import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  times: prog`
#include <iostream>

int add_three(int n) { return n + 3; }

int apply_times(int (*f)(int), int n, int x) {
    for (int i = 0; i < n; i++) x = f(x);
    return x;
}

int main() {
    int n, x;
    std::cin >> n >> x;
    std::cout << apply_times(add_three, n, x) << "\n";
}
`,
  big: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    std::cout << std::count_if(xs.begin(), xs.end(), [](int k) { return k > 10; }) << "\n";
}
`,
  running: prog`
#include <iostream>

auto make_total() {
    return [sum = 0](int x) mutable { return sum += x; };
}

int main() {
    auto add = make_total();
    int x;
    while (std::cin >> x) std::cout << add(x) << "\n";
}
`,
  table: prog`
#include <functional>
#include <iostream>
#include <vector>

int main() {
    int x, k;
    std::cin >> x;
    std::vector<std::function<int(int)>> all;
    for (k = 1; k <= 3; k++) all.push_back([k](int n) { return n * k; });
    for (auto& times : all) std::cout << times(x) << "\n";
}
`,
  evens: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    auto squares = xs
        | std::views::filter([](int n) { return n % 2 == 0; })
        | std::views::transform([](int n) { return n * n; });
    int total = 0;
    for (int n : squares) total += n;
    std::cout << total << "\n";
}
`,
}
export default solutions
