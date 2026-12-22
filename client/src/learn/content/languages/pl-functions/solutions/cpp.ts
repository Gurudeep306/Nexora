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
  four: prog`
#include <iostream>

int max2(int a, int b) {
    return a > b ? a : b;
}

int max4(int a, int b, int c, int d) {
    return max2(max2(a, b), max2(c, d));
}

int main() {
    int a, b, c, d;
    std::cin >> a >> b >> c >> d;
    std::cout << max4(a, b, c, d) << "\n";
}
`,
  area: prog`
#include <iostream>

int area(int w, int h) {
    return w * h;
}

int area(int side) {
    return area(side, side);
}

int main() {
    int w, h;
    std::cin >> w;
    if (std::cin >> h) std::cout << area(w, h) << "\n";
    else std::cout << area(w) << "\n";
}
`,
}
export default solutions
