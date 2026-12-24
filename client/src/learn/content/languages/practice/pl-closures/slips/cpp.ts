import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  'two-ways': {
    same: swap(s['two-ways'], ['n * n', 'n * 2']),
    plain: swap(s['two-ways'], ['f(x)', 'x']),
  },
  'two-counters': {
    shared: swap(s['two-counters'], ['<< two()', '<< one()'], ['auto two = make_counter();\n', '']),
    fresh: prog`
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

    for (int person : people) {
        auto counter = make_counter();
        std::cout << (person > 0 ? counter() : 0) << "\n";
    }
}
`,
  },
  'first-above': {
    last: prog`
#include <functional>
#include <iostream>
#include <vector>

void find_first(const std::vector<int> &xs, const std::function<bool(int)> &test) {
    int found = -1;
    for (int i = 0; i < (int)xs.size(); i++) {
        if (test(xs[i])) {
            found = i;
        }
    }
    if (found >= 0) {
        std::cout << xs[found] << "\n";
    } else {
        std::cout << "none\n";
    }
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
    equal: swap(s['first-above'], ['x > limit', 'x >= limit']),
  },
  recipe: {
    fresh: swap(s.recipe, ['x = f(x);', 'result = f(x);'], ['std::vector<std::function<int(int)>> recipe;', 'std::vector<std::function<int(int)>> recipe;\n    int result = x;'], ['<< x << "\\n"', '<< result << "\\n"']),
    backwards: swap(s.recipe, ['for (const auto &f : recipe) {\n        x = f(x);\n    }', 'for (int i = recipe.size() - 1; i >= 0; i--) {\n        x = recipe[i](x);\n    }']),
  },
}
export default slips
