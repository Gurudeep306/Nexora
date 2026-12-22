import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  backwards: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);
    int n = xs.size();
    for (int i = n - 1; i >= 0; i--) {
        std::cout << xs[i] << "\n";
    }
}
`,
  lookup: prog`
#include <iostream>
#include <vector>

int main() {
    int i;
    std::cin >> i;
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);
    int n = xs.size();
    if (i >= 0 && i < n) {
        std::cout << xs[i] << "\n";
    } else {
        std::cout << "none\n";
    }
}
`,
  undo: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);
    std::vector<int> kept;
    for (int x : xs) {
        if (x != 0) {
            kept.push_back(x);
        } else if (!kept.empty()) {
            kept.pop_back();
        }
    }
    for (int x : kept) {
        std::cout << x << "\n";
    }
}
`,
  room: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    int capacity = 4;
    while (capacity < n) {
        capacity *= 2;
    }
    std::cout << capacity << "\n";
}
`,
}
export default solutions
