import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* The known mistakes of each make, one program each. Only the checker reads this file. */
const slips: PackSlips = {
  doubling: {
    'one-more': prog`
#include <iostream>

int main() {
    int goal;
    std::cin >> goal;

    int money = 1;
    int days = 0;
    while (money <= goal) {
        money *= 2;
        days++;
    }
    std::cout << days << "\n";
}
`,
    'prints-money': prog`
#include <iostream>

int main() {
    int goal;
    std::cin >> goal;

    int money = 1;
    int days = 0;
    while (money < goal) {
        money *= 2;
        days++;
    }
    std::cout << money << "\n";
}
`,
    'no-update': prog`
#include <iostream>

int main() {
    int goal;
    std::cin >> goal;

    int money = 1;
    int days = 0;
    while (money < goal) {
        days++;
    }
    std::cout << days << "\n";
}
`,
  },
  table: {
    'stops-early': prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;

    for (int i = 1; i <= 4; i++) {
        std::cout << n * i << "\n";
    }
}
`,
    'from-zero': prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;

    for (int i = 0; i <= 4; i++) {
        std::cout << n * i << "\n";
    }
}
`,
    'six-lines': prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;

    for (int i = 0; i <= 5; i++) {
        std::cout << n * i << "\n";
    }
}
`,
  },
  above: {
    'with-30': prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> temps;
    for (int x; std::cin >> x; ) temps.push_back(x);

    for (int t : temps) {
        if (t >= 30) {
            std::cout << t << "\n";
        }
    }
}
`,
    'first-only': prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> temps;
    for (int x; std::cin >> x; ) temps.push_back(x);

    for (int t : temps) {
        if (t > 30) {
            std::cout << t << "\n";
            break;
        }
    }
}
`,
    positions: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> temps;
    for (int x; std::cin >> x; ) temps.push_back(x);

    for (int i = 0; i < (int)temps.size(); i++) {
        if (temps[i] > 30) {
            std::cout << i << "\n";
        }
    }
}
`,
  },
  'first-negative': {
    value: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);

    int at = 0;
    for (int x : xs) {
        if (x < 0) {
            at = x;
            break;
        }
    }
    if (at != 0) {
        std::cout << at << "\n";
    } else {
        std::cout << "none" << "\n";
    }
}
`,
    last: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);

    int at = -1;
    for (int i = 0; i < (int)xs.size(); i++) {
        if (xs[i] < 0) {
            at = i;
        }
    }
    if (at >= 0) {
        std::cout << at << "\n";
    } else {
        std::cout << "none" << "\n";
    }
}
`,
    'from-one': prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);

    int at = -1;
    for (int i = 0; i < (int)xs.size(); i++) {
        if (xs[i] < 0) {
            at = i + 1;
            break;
        }
    }
    if (at >= 0) {
        std::cout << at << "\n";
    } else {
        std::cout << "none" << "\n";
    }
}
`,
    'none-each': prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);

    for (int i = 0; i < (int)xs.size(); i++) {
        if (xs[i] < 0) {
            std::cout << i << "\n";
            break;
        } else {
            std::cout << "none" << "\n";
        }
    }
}
`,
    'none-after': prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    for (int x; std::cin >> x; ) xs.push_back(x);

    for (int i = 0; i < (int)xs.size(); i++) {
        if (xs[i] < 0) {
            std::cout << i << "\n";
            break;
        }
    }
    std::cout << "none" << "\n";
}
`,
  },
  streak: {
    'all-days': prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> days;
    for (int x; std::cin >> x; ) days.push_back(x);

    int now = 0;
    for (int d : days) {
        if (d == 1) {
            now++;
        }
    }
    std::cout << now << "\n";
}
`,
    'last-one': prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> days;
    for (int x; std::cin >> x; ) days.push_back(x);

    int now = 0;
    for (int d : days) {
        if (d == 1) {
            now++;
        } else {
            now = 0;
        }
    }
    std::cout << now << "\n";
}
`,
  },
}
export default slips
