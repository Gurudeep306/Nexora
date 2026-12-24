import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the tasks solved in C++. */
const solutions: PackSolutions = {
  result: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    if (marks >= 40) {
        std::cout << "pass\n";
    } else {
        std::cout << "needs " << 40 - marks << " more\n";
    }
}
`,
  fare: prog`
#include <iostream>

int main() {
    int age;
    std::cin >> age;
    if (age < 5) {
        std::cout << "0\n";
    } else if (age < 18) {
        std::cout << "10\n";
    } else if (age < 60) {
        std::cout << "20\n";
    } else {
        std::cout << "10\n";
    }
}
`,
  days: prog`
#include <iostream>

int main() {
    int day;
    std::cin >> day;
    switch (day) {
    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
        std::cout << "weekday\n";
        break;
    case 6:
    case 7:
        std::cout << "weekend\n";
        break;
    default:
        std::cout << "no such day\n";
    }
}
`,
  bigger: prog`
#include <iostream>

int main() {
    int a, b;
    std::cin >> a >> b;
    int bigger = a > b ? a : b;
    std::cout << bigger << "\n";
}
`,
  door: prog`
#include <iostream>

int main() {
    int ticket, age;
    std::cin >> ticket >> age;
    if (ticket == 1) {
        if (age >= 18) {
            std::cout << "come in\n";
        } else {
            std::cout << "too young\n";
        }
    } else {
        std::cout << "buy a ticket\n";
    }
}
`,
}
export default solutions
