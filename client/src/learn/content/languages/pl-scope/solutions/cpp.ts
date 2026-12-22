import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  add: prog`
#include <iostream>

int total = 0;

void add(int n) {
    total += n;
}

int main() {
    int n;
    while (std::cin >> n) add(n);
    std::cout << total << "\n";
}
`,
  best: prog`
#include <iostream>

int main() {
    int best = 0;
    int n;
    while (std::cin >> n) {
        if (n > best) best = n;
    }
    std::cout << best << "\n";
}
`,
  highest: prog`
#include <iostream>

int highest(int n) {
    static int top = 0;
    if (n > top) top = n;
    return top;
}

int main() {
    int n;
    while (std::cin >> n) std::cout << highest(n) << "\n";
}
`,
}
export default solutions
