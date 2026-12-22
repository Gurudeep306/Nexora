import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
#include <iostream>

int main() {
    long long seconds = 36500LL * 24 * 60 * 60;
    std::cout << seconds << "\n";
}
`,
  hours: prog`
#include <iostream>

int main() {
    int minutes = 500;
    std::cout << minutes / 60 << " " << minutes % 60 << "\n";
}
`,
  average: prog`
#include <iostream>
#include <iomanip>

int main() {
    double a = 70.0;
    double b = 85.0;
    double c = 92.0;
    std::cout << std::fixed << std::setprecision(1) << (a + b + c) / 3 << "\n";
}
`,
  'two-orders': prog`
#include <iostream>

int main() {
    int price = 40;
    int delivery = 25;
    std::cout << (price * 3 + delivery) * 2 << "\n";
}
`,
  percent: prog`
#include <iostream>

int main() {
    int right = 45;
    int total = 60;
    std::cout << right * 100 / total << "\n";
}
`,
}
export default solutions
