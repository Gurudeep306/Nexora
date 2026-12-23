import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'number-rows': prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= r; c++) {
            std::cout << r;
        }
        std::cout << "\n";
    }
}
`,
  cross: prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == c || r + c == n + 1) {
                std::cout << "*";
            } else {
                std::cout << ".";
            }
        }
        std::cout << "\n";
    }
}
`,
  bars: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads sold.
    std::vector<int> sold;
    for (int x; std::cin >> x; ) sold.push_back(x);

    for (int books : sold) {
        std::cout << books << " ";
        for (int k = 0; k < books; k++) {
            std::cout << "*";
        }
        std::cout << "\n";
    }
}
`,
  calendar: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads first and days.
    int first, days;
    std::cin >> first >> days;

    for (int blank = 1; blank < first; blank++) {
        std::cout << "   ";
    }
    for (int day = 1; day <= days; day++) {
        std::cout << std::setw(3) << day;
        if ((day + first - 1) % 7 == 0 || day == days) {
            std::cout << "\n";
        }
    }
}
`,
}
export default solutions
