import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/cpp'

const slips: PackSlips = {
  century: {
    late: prog`
#include <iostream>

int main() {
    // This part reads days.
    int days;
    std::cin >> days;

    long long seconds = days * 24 * 60 * 60;
    std::cout << seconds << "\n";
}
`,
    minutes: prog`
#include <iostream>

int main() {
    // This part reads days.
    int days;
    std::cin >> days;

    long long seconds = static_cast<long long>(days) * 24 * 60;
    std::cout << seconds << "\n";
}
`,
    hours: prog`
#include <iostream>

int main() {
    // This part reads days.
    int days;
    std::cin >> days;

    std::cout << days * 24 << "\n";
}
`,
  },
  hours: {
    swapped: prog`
#include <iostream>

int main() {
    // This part reads minutes.
    int minutes;
    std::cin >> minutes;

    std::cout << minutes % 60 << " " << minutes / 60 << "\n";
}
`,
    all: prog`
#include <iostream>

int main() {
    // This part reads minutes.
    int minutes;
    std::cin >> minutes;

    std::cout << minutes / 60 << " " << minutes << "\n";
}
`,
  },
  average: {
    part: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads a, b and c.
    double a, b, c;
    std::cin >> a >> b >> c;

    std::cout << std::fixed << std::setprecision(1) << a + b + c / 3 << "\n";
}
`,
    two: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads a, b and c.
    double a, b, c;
    std::cin >> a >> b >> c;

    std::cout << std::fixed << std::setprecision(2) << (a + b + c) / 3 << "\n";
}
`,
    'digits-cpp': swap(solutions.average, ['std::fixed << std::setprecision(1) << ', ''], ['#include <iomanip>\n', '']),
    whole: swap(solutions.average, ['setprecision(1)', 'setprecision(0)']),
  },
  'two-orders': {
    books: prog`
#include <iostream>

int main() {
    // This part reads price and delivery.
    int price, delivery;
    std::cin >> price >> delivery;

    std::cout << price * 3 * 2 + delivery << "\n";
}
`,
    one: prog`
#include <iostream>

int main() {
    // This part reads price and delivery.
    int price, delivery;
    std::cin >> price >> delivery;

    std::cout << price * 3 + delivery << "\n";
}
`,
  },
  percent: {
    early: prog`
#include <iostream>

int main() {
    // This part reads right and total.
    int right, total;
    std::cin >> right >> total;

    std::cout << right / total * 100 << "\n";
}
`,
    upside: prog`
#include <iostream>

int main() {
    // This part reads right and total.
    int right, total;
    std::cin >> right >> total;

    std::cout << total * 100 / right << "\n";
}
`,
  },
}
export default slips
