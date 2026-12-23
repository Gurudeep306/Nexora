import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the wrong programs each task has a reply for, in C++. Only the checker reads them. */
const slips: PackSlips = {
  result: {
    edge: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    if (marks > 40) {
        std::cout << "pass\n";
    } else {
        std::cout << "needs " << 40 - marks << " more\n";
    }
}
`,
    minus: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    if (marks >= 40) {
        std::cout << "pass\n";
    } else {
        std::cout << "needs " << marks - 40 << " more\n";
    }
}
`,
    both: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    if (marks >= 40) {
        std::cout << "pass\n";
    }
    std::cout << "needs " << 40 - marks << " more\n";
}
`,
  },
  fare: {
    order: prog`
#include <iostream>

int main() {
    int age;
    std::cin >> age;
    if (age < 60) {
        std::cout << "20\n";
    } else if (age < 18) {
        std::cout << "10\n";
    } else if (age < 5) {
        std::cout << "0\n";
    } else {
        std::cout << "10\n";
    }
}
`,
    apart: prog`
#include <iostream>

int main() {
    int age;
    std::cin >> age;
    if (age < 5) {
        std::cout << "0\n";
    }
    if (age < 18) {
        std::cout << "10\n";
    }
    if (age < 60) {
        std::cout << "20\n";
    } else {
        std::cout << "10\n";
    }
}
`,
  },
  days: {
    six: prog`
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
    case 6:
        std::cout << "weekday\n";
        break;
    case 7:
        std::cout << "weekend\n";
        break;
    default:
        std::cout << "no such day\n";
    }
}
`,
    below: prog`
#include <iostream>

int main() {
    int day;
    std::cin >> day;
    if (day < 6) {
        std::cout << "weekday\n";
    } else if (day < 8) {
        std::cout << "weekend\n";
    } else {
        std::cout << "no such day\n";
    }
}
`,
  },
  bigger: {
    smaller: prog`
#include <iostream>

int main() {
    int a, b;
    std::cin >> a >> b;
    int bigger = a < b ? a : b;
    std::cout << bigger << "\n";
}
`,
    zero: prog`
#include <iostream>

int main() {
    int a, b;
    std::cin >> a >> b;
    int bigger = a > 0 ? a : b;
    std::cout << bigger << "\n";
}
`,
    tie: prog`
#include <iostream>

int main() {
    int a, b;
    std::cin >> a >> b;
    if (a > b) std::cout << a << "\n";
    if (b > a) std::cout << b << "\n";
}
`,
  },
  door: {
    age: prog`
#include <iostream>

int main() {
    int ticket, age;
    std::cin >> ticket >> age;
    if (age < 18) {
        std::cout << "too young\n";
    } else if (ticket == 1) {
        std::cout << "come in\n";
    } else {
        std::cout << "buy a ticket\n";
    }
}
`,
    edge: prog`
#include <iostream>

int main() {
    int ticket, age;
    std::cin >> ticket >> age;
    if (ticket == 1) {
        if (age > 18) {
            std::cout << "come in\n";
        } else {
            std::cout << "too young\n";
        }
    } else {
        std::cout << "buy a ticket\n";
    }
}
`,
  },
}
export default slips
