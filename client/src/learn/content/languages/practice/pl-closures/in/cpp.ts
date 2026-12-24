import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    'two-ways': {
      starter: prog`
#include <functional>
#include <iostream>
#include <vector>

void show_all(const std::vector<int> &xs, const std::function<int(int)> &f) {
    // your code here
}

int main() {
    // This part reads xs.
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);

    show_all(xs, [](int n) { return n * 2; });
    // and once more, with a function that squares
}
`,
      idiom: 'In C++20 a pipe does it: `xs | std::views::transform(f)`.',
    },
    'two-counters': {
      starter: prog`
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
    for (int person : people) {
        // everybody asks the same counter
        std::cout << (person > 0 ? one() : 0) << "\n";
    }
}
`,
      idiom: '`mutable` lets the lambda change its own copy of `last`. Each one has its own.',
    },
    'first-above': {
      starter: prog`
#include <functional>
#include <iostream>
#include <vector>

void find_first(const std::vector<int> &xs, const std::function<bool(int)> &test) {
    // your code here
    std::cout << "none\n";
}

int main() {
    // This part reads limit and xs.
    int limit;
    std::cin >> limit;
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);

    find_first(xs, [limit](int x) { return true; }); // not always
}
`,
      idiom: 'The library has it: `std::find_if(xs.begin(), xs.end(), test)`.',
    },
    recipe: {
      starter: prog`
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
    // your code here
    std::cout << x << "\n";
}
`,
      idiom: '`const auto &f` spares you the long type and copies no function.',
    },
  },
}
export default pack
