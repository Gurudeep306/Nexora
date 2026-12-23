import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns: the tasks solved in C++. */
const solutions: PackSolutions = {
  rect: prog`
#include <iostream>

int main() {
    int rows, cols;
    std::cin >> rows >> cols;
    for (int r = 1; r <= rows; r++) {
        for (int c = 1; c <= cols; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
  down: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r + 1; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
  pyramid: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            std::cout << " ";
        }
        for (int c = 1; c <= 2 * r - 1; c++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
  table: prog`
#include <iomanip>
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            std::cout << std::setw(4) << r * c;
        }
        std::cout << "\n";
    }
}
`,
  frame: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n || c == 1 || c == n) {
                std::cout << "*";
            } else {
                std::cout << " ";
            }
        }
        std::cout << "\n";
    }
}
`,
}
export default solutions
