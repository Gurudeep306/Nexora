import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/cpp'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  cube: {
    square: prog`
#include <iostream>

int cube(int n) {
    return n * n;
}

int main() {
    int n;
    std::cin >> n;
    std::cout << cube(n) << "\n";
}
`,
    'times-three': prog`
#include <iostream>

int cube(int n) {
    return n * 3;
}

int main() {
    int n;
    std::cin >> n;
    std::cout << cube(n) << "\n";
}
`,
  },
  order: {
    'as-given': prog`
#include <iostream>
#include <utility>

std::pair<int, int> order(int a, int b) {
    // give back the smaller, then the larger
    return {a, b};
}

int main() {
    int a, b;
    std::cin >> a >> b;
    auto [low, high] = order(a, b);
    std::cout << low << " " << high << "\n";
}
`,
    'always-swaps': prog`
#include <iostream>
#include <utility>

std::pair<int, int> order(int a, int b) {
    // give back the smaller, then the larger
    return {b, a};
}

int main() {
    int a, b;
    std::cin >> a >> b;
    auto [low, high] = order(a, b);
    std::cout << low << " " << high << "\n";
}
`,
    sign: swap(solutions.order, ['a < b', 'a * a < b * b']),
  },
  four: {
    'first-two': prog`
#include <iostream>

int max2(int a, int b) {
    return a > b ? a : b;
}

int max4(int a, int b, int c, int d) {
    // only call max2 in here
    return max2(a, b);
}

int main() {
    int a, b, c, d;
    std::cin >> a >> b >> c >> d;
    std::cout << max4(a, b, c, d) << "\n";
}
`,
    'first-three': prog`
#include <iostream>

int max2(int a, int b) {
    return a > b ? a : b;
}

int max4(int a, int b, int c, int d) {
    return max2(max2(a, b), c);
}

int main() {
    int a, b, c, d;
    std::cin >> a >> b >> c >> d;
    std::cout << max4(a, b, c, d) << "\n";
}
`,
    'last-two': swap(solutions.four, ['max2(max2(a, b), max2(c, d))', 'max2(c, d)']),
  },
  area: {
    side: prog`
#include <iostream>

int area(int w, int h) {
    return w * h;
}

int area(int side) {
    return side;
}

int main() {
    int w, h;
    std::cin >> w;
    if (std::cin >> h) std::cout << area(w, h) << "\n";
    else std::cout << area(w) << "\n";
}
`,
    around: prog`
#include <iostream>

int area(int w, int h) {
    return w * h;
}

int area(int side) {
    return 4 * side;
}

int main() {
    int w, h;
    std::cin >> w;
    if (std::cin >> h) std::cout << area(w, h) << "\n";
    else std::cout << area(w) << "\n";
}
`,
    twice: swap(solutions.area, ['area(side, side)', '2 * side']),
  },
  total: {
    rupees: prog`
#include <iostream>

int total(int price, int percent = 18) {
    return price + percent;
}

int main() {
    int price, percent;
    std::cin >> price;
    if (std::cin >> percent) std::cout << total(price, percent) << "\n";
    else std::cout << total(price) << "\n";
}
`,
    'tax-only': prog`
#include <iostream>

int total(int price, int percent = 18) {
    return price * percent / 100;
}

int main() {
    int price, percent;
    std::cin >> price;
    if (std::cin >> percent) std::cout << total(price, percent) << "\n";
    else std::cout << total(price) << "\n";
}
`,
    early: swap(solutions.total, ['price * percent / 100', 'price / 100 * percent']),
  },
}
export default slips
