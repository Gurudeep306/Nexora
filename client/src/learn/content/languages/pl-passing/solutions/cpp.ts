import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  thrice: prog`
#include <iostream>

int grow(int n) {
    return n + 10;
}

int main() {
    int x;
    std::cin >> x;
    x = grow(x);
    x = grow(x);
    x = grow(x);
    std::cout << x << "\n";
}
`,
  swap: prog`
#include <iostream>

void swap_them(int& p, int& q) {
    int old = p;
    p = q;
    q = old;
}

int main() {
    int a, b;
    std::cin >> a >> b;
    swap_them(a, b);
    std::cout << a << " " << b << "\n";
}
`,
  raise: prog`
#include <iostream>
#include <vector>

void raise_all(std::vector<int>& xs, int k) {
    for (int& x : xs) x += k;
}

int main() {
    int k, x;
    std::cin >> k;
    std::vector<int> xs;
    while (std::cin >> x) xs.push_back(x);
    raise_all(xs, k);
    for (std::size_t i = 0; i < xs.size(); i++) std::cout << (i ? " " : "") << xs[i];
    std::cout << "\n";
}
`,
}
export default solutions
