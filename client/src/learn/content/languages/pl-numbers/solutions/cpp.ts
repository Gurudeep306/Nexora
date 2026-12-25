import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
#include <iostream>

int main() {
    // This part reads days.
    int days;
    std::cin >> days;

    long long seconds = static_cast<long long>(days) * 24 * 60 * 60;
    std::cout << seconds << "\n";
}
`,
  hours: prog`
#include <iostream>

int main() {
    // This part reads minutes.
    int minutes;
    std::cin >> minutes;

    std::cout << minutes / 60 << " " << minutes % 60 << "\n";
}
`,
  average: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads a, b and c.
    double a, b, c;
    std::cin >> a >> b >> c;

    std::cout << std::fixed << std::setprecision(1) << (a + b + c) / 3 << "\n";
}
`,
  'two-orders': prog`
#include <iostream>

int main() {
    // This part reads price and delivery.
    int price, delivery;
    std::cin >> price >> delivery;

    std::cout << (price * 3 + delivery) * 2 << "\n";
}
`,
  percent: prog`
#include <iostream>

int main() {
    // This part reads right and total.
    int right, total;
    std::cin >> right >> total;

    std::cout << right * 100 / total << "\n";
}
`,
}
export default solutions
