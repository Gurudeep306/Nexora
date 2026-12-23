import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/cpp'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  times: {
    once: prog`
#include <iostream>

int add_three(int n) { return n + 3; }

int apply_times(int (*f)(int), int n, int x) {
    if (n > 0) x = f(x);
    return x;
}

int main() {
    int n, x;
    std::cin >> n >> x;
    std::cout << apply_times(add_three, n, x) << "\n";
}
`,
    'one-more': prog`
#include <iostream>

int add_three(int n) { return n + 3; }

int apply_times(int (*f)(int), int n, int x) {
    for (int i = 0; i <= n; i++) x = f(x);
    return x;
}

int main() {
    int n, x;
    std::cin >> n >> x;
    std::cout << apply_times(add_three, n, x) << "\n";
}
`,
    lost: swap(solutions.times, ['i < n; i++) x = f(x);', 'i < n; i++) f(x);']),
  },
  big: {
    zero: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    std::cout << std::count_if(xs.begin(), xs.end(), [](int k) { return k > 0; }) << "\n";
}
`,
    'ten-too': prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    std::cout << std::count_if(xs.begin(), xs.end(), [](int k) { return k >= 10; }) << "\n";
}
`,
    small: swap(solutions.big, ['k > 10', 'k < 10']),
  },
  running: {
    echo: prog`
#include <iostream>

auto make_total() {
    return [sum = 0](int x) mutable { return sum + x; };
}

int main() {
    auto add = make_total();
    int x;
    while (std::cin >> x) std::cout << add(x) << "\n";
}
`,
    behind: prog`
#include <iostream>

auto make_total() {
    return [sum = 0](int x) mutable { int was = sum; sum += x; return was; };
}

int main() {
    auto add = make_total();
    int x;
    while (std::cin >> x) std::cout << add(x) << "\n";
}
`,
  },
  table: {
    after: prog`
#include <functional>
#include <iostream>
#include <vector>

int main() {
    int x, k;
    std::cin >> x;
    std::vector<std::function<int(int)>> all;
    for (k = 1; k <= 3; k++) all.push_back([&k](int n) { return n * k; });
    for (auto& times : all) std::cout << times(x) << "\n";
}
`,
    'from-zero': prog`
#include <functional>
#include <iostream>
#include <vector>

int main() {
    int x, k;
    std::cin >> x;
    std::vector<std::function<int(int)>> all;
    for (k = 0; k < 3; k++) all.push_back([k](int n) { return n * k; });
    for (auto& times : all) std::cout << times(x) << "\n";
}
`,
    'two-only': swap(solutions.table, ['k <= 3', 'k < 3']),
    plus: swap(solutions.table, ['n * k', 'n + k']),
  },
  evens: {
    all: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    auto squares = xs
        | std::views::transform([](int n) { return n * n; });
    int total = 0;
    for (int n : squares) total += n;
    std::cout << total << "\n";
}
`,
    plain: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> xs;
    int x;
    while (std::cin >> x) xs.push_back(x);
    auto squares = xs
        | std::views::filter([](int n) { return n % 2 == 0; })
        | std::views::transform([](int n) { return n; });
    int total = 0;
    for (int n : squares) total += n;
    std::cout << total << "\n";
}
`,
    odd: swap(solutions.evens, ['n % 2 == 0', 'n % 2 != 0']),
    'how-many': swap(solutions.evens, ['total += n', 'total++']),
  },
}
export default slips
