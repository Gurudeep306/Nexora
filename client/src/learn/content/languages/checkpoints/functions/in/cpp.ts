import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'cpp',
  starter: prog`
#include <iostream>

int energy(int units) {
    return 0;
}

int main() {
    int units;
    std::cin >> units;

    std::cout << "Energy: " << energy(units) << "\n";
}
`,
  idioms: {
    energy: 'With a `return` in every case, no `else` is needed.',
    total: 'A text that is only read goes in as `const std::string&`.',
    late: 'Two lines are enough: the simplest case, and one month plus the rest.',
    offer: 'Small functions can be written on the spot: `[](int amount) { return amount - 100; }`.',
    tiles: 'The library has it too: `std::gcd` from `<numeric>`.',
    repair: 'The `&` in `std::vector<int>& xs` makes it the caller’s own list.',
  },
  tasks: {
    tiles: { starter: prog`
#include <iostream>

int main() {
    int w, h;
    std::cin >> w >> h;

    std::cout << w << " " << h << "\n";
}
` },
    repair: { starter: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> readings;
    for (int x; std::cin >> x; ) readings.push_back(x);

    for (int x : readings) std::cout << x << " ";
    std::cout << "\n";
}
` },
  },
  questions: {
    inner: { top: 'int twice(int n) { return n * 2; }\nint more(int n) { return n + 1; }', code: 'std::cout << {=f}({=g}({=n})) << "\\n";' },
    fresh: { top: 'int add(int n) {\n    int total = 0;\n    total += n;\n    return total;\n}', code: 'add({=a});\nstd::cout << add({=b}) << "\\n";' },
    steps: { top: 'int f(int n) {\n    if (n == 0) return 0;\n    return n + f(n - 2);\n}', code: 'std::cout << f({=n}) << "\\n";' },
    lost: { top: 'int add_tax(int p) { return p + 18; }', code: 'int price = {=p};\nadd_tax(price);\nstd::cout << price << "\\n";', line: 4, fix: 'price = add_tax(price);', why: 'The function hands the new price back, but nobody keeps it. `price` is still {=p}.' },
    twice: { top: 'int double_it(int n) { return n * 2; }\nint again(int (*f)(int), int n) { return f(f(n)); }', code: 'std::cout << again(double_it, {=n}) << "\\n";' },
    leave: { top: 'int size(int n) {\n    if (n > 10) return 1;\n    if (n > 5) return 2;\n    return 3;\n}', code: 'std::cout << size({=a}) + size({=b}) << "\\n";' },
    shared: { top: 'void fix(std::vector<int>& xs) { xs[0] = {=k}; }', code: 'std::vector<int> nums = {{=a}, {=b}};\nfix(nums);\nstd::cout << nums[0] + nums[1] << "\\n";' },
    end: { top: 'int up_to(int n) {\n    if (n == 0) return 1;\n    return n + up_to(n - 1);\n}', code: 'std::cout << up_to({=n}) << "\\n";', line: 2, fix: '    if (n == 0) return 0;', why: 'The last call adds a 1 that belongs to nobody. The sum of no numbers is 0.' },
    'same-name': { top: 'int twice(int x) { return x * 2; }', code: 'int x = {=x};\nstd::cout << twice({=a}) + x << "\\n";' },
    counters: { top: 'auto make() {\n    return [count = 0]() mutable { return count += {=k}; };\n}', code: 'auto a = make();\nauto b = make();\na();\na();\nstd::cout << a() << " " << b() << "\\n";' },
  },
}
export default pack
