import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  cube: prog`
#include <iostream>

int cube(int n) {
    return n * n * n;
}

int main() {
    int n;
    std::cin >> n;
    std::cout << cube(n) << "\n";
}
`,
  order: prog`
#include <iostream>
#include <utility>

std::pair<int, int> order(int a, int b) {
    if (a < b) return {a, b};
    return {b, a};
}

int main() {
    int a, b;
    std::cin >> a >> b;
    auto [low, high] = order(a, b);
    std::cout << low << " " << high << "\n";
}
`,
  total: prog`
#include <iostream>

int total(int price, int percent = 18) {
    return price + price * percent / 100;
}

int main() {
    int price, percent;
    std::cin >> price;
    if (std::cin >> percent) std::cout << total(price, percent) << "\n";
    else std::cout << total(price) << "\n";
}
`,
}
export default solutions
