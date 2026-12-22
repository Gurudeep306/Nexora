import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions: the tasks solved in C++. */
const solutions: PackSolutions = {
  pass: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    bool passed = marks >= 40;
    std::cout << (passed ? "yes" : "no") << "\n";
}
`,
  leap: prog`
#include <iostream>

int main() {
    int year;
    std::cin >> year;
    bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    std::cout << (leap ? "yes" : "no") << "\n";
}
`,
  average: prog`
#include <iostream>

int main() {
    int total, count;
    std::cin >> total >> count;
    bool good = count != 0 && total / count >= 40;
    std::cout << (good ? "yes" : "no") << "\n";
}
`,
  digits: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    bool two = n >= 10 && n <= 99;
    std::cout << (two ? "yes" : "no") << "\n";
}
`,
  left: prog`
#include <iostream>

int main() {
    int left;
    std::cin >> left;
    bool some = left > 0;
    std::cout << (some ? "yes" : "no") << "\n";
}
`,
}
export default solutions
