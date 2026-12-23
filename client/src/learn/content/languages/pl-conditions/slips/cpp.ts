import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Conditions: the wrong programs each task has a reply for, in C++. Only the checker reads them. */
const slips: PackSlips = {
  pass: {
    edge: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    bool passed = marks > 40;
    std::cout << (passed ? "yes" : "no") << "\n";
}
`,
    reversed: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    bool passed = marks < 40;
    std::cout << (passed ? "yes" : "no") << "\n";
}
`,
  },
  digits: {
    ends: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    bool two = n > 10 && n < 99;
    std::cout << (two ? "yes" : "no") << "\n";
}
`,
    or: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    bool two = n >= 10 || n <= 99;
    std::cout << (two ? "yes" : "no") << "\n";
}
`,
  },
  leap: {
    four: prog`
#include <iostream>

int main() {
    int year;
    std::cin >> year;
    bool leap = year % 4 == 0;
    std::cout << (leap ? "yes" : "no") << "\n";
}
`,
    century: prog`
#include <iostream>

int main() {
    int year;
    std::cin >> year;
    bool leap = year % 4 == 0 && year % 100 != 0;
    std::cout << (leap ? "yes" : "no") << "\n";
}
`,
  },
  average: {
    above: prog`
#include <iostream>

int main() {
    int total, count;
    std::cin >> total >> count;
    bool good = count != 0 && total / count > 40;
    std::cout << (good ? "yes" : "no") << "\n";
}
`,
    zero: prog`
#include <iostream>

int main() {
    int total, count;
    std::cin >> total >> count;
    bool good = count == 0 || total / count >= 40;
    std::cout << (good ? "yes" : "no") << "\n";
}
`,
  },
  left: {
    none: prog`
#include <iostream>

int main() {
    int left;
    std::cin >> left;
    bool some = left >= 0;
    std::cout << (some ? "yes" : "no") << "\n";
}
`,
    two: prog`
#include <iostream>

int main() {
    int left;
    std::cin >> left;
    bool some = left > 1;
    std::cout << (some ? "yes" : "no") << "\n";
}
`,
    minus: prog`
#include <iostream>

int main() {
    int left;
    std::cin >> left;
    bool some = left != 0;
    std::cout << (some ? "yes" : "no") << "\n";
}
`,
  },
}
export default slips
