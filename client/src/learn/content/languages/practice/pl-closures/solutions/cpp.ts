import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'two-ways': prog`
#include <functional>
#include <iostream>
#include <vector>

void show_all(const std::vector<int> &xs, const std::function<int(int)> &f) {
    for (int x : xs) {
        std::cout << f(x) << "\n";
    }
}

int main() {
    // This part reads xs.
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);

    show_all(xs, [](int n) { return n * 2; });
    show_all(xs, [](int n) { return n * n; });
}
`,
  'two-counters': prog`
#include <functional>
#include <iostream>
#include <vector>

std::function<int()> make_counter() {
    int last = 0;
    return [last]() mutable {
        last++;
        return last;
    };
}

int main() {
    // This part reads people.
    std::vector<int> people;
    for (int x; std::cin >> x; ) people.push_back(x);

    auto one = make_counter();
    auto two = make_counter();
    for (int person : people) {
        if (person == 1) {
            std::cout << one() << "\n";
        } else {
            std::cout << two() << "\n";
        }
    }
}
`,
  'first-above': prog`
#include <functional>
#include <iostream>
#include <vector>

void find_first(const std::vector<int> &xs, const std::function<bool(int)> &test) {
    for (int x : xs) {
        if (test(x)) {
            std::cout << x << "\n";
            return;
        }
    }
    std::cout << "none\n";
}

int main() {
    // This part reads limit and xs.
    int limit;
    std::cin >> limit;
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);

    find_first(xs, [limit](int x) { return x > limit; });
}
`,
  recipe: prog`
#include <functional>
#include <iostream>
#include <vector>

int main() {
    // This part reads x and steps.
    int x;
    std::cin >> x;
    std::vector<int> steps;
    for (int x; std::cin >> x; ) steps.push_back(x);

    std::vector<std::function<int(int)>> recipe;
    for (int step : steps) {
        if (step == 1) {
            recipe.push_back([](int n) { return n + 3; });
        } else if (step == 2) {
            recipe.push_back([](int n) { return n * 2; });
        } else {
            recipe.push_back([](int n) { return n * n; });
        }
    }
    for (const auto &f : recipe) {
        x = f(x);
    }
    std::cout << x << "\n";
}
`,
}
export default solutions
