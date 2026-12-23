import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  marks: {
    keeps: prog`
#include <iostream>

int main() {
    int pupils;
    std::cin >> pupils;
    int sum = 0;
    for (int p = 0; p < pupils; p++) {
        for (int k = 0; k < 3; k++) {
            int mark;
            std::cin >> mark;
            sum += mark;
        }
        std::cout << sum << "\n";
    }
}
`,
    last: prog`
#include <iostream>

int main() {
    int pupils;
    std::cin >> pupils;
    for (int p = 0; p < pupils; p++) {
        int sum = 0;
        for (int k = 0; k < 3; k++) {
            int mark;
            std::cin >> mark;
            sum = mark;
        }
        std::cout << sum << "\n";
    }
}
`,
  },
  add: {
    last: prog`
#include <iostream>

int total = 0;

void add(int n) {
    // make the shared total grow by n
    total = n;
}

int main() {
    int n;
    while (std::cin >> n) add(n);
    std::cout << total << "\n";
}
`,
    counts: prog`
#include <iostream>

int total = 0;

void add(int n) {
    total += 1;
}

int main() {
    int n;
    while (std::cin >> n) add(n);
    std::cout << total << "\n";
}
`,
    own: prog`
#include <iostream>

int total = 0;

void add(int n) {
    int total = 0;
    total += n;
}

int main() {
    int n;
    while (std::cin >> n) add(n);
    std::cout << total << "\n";
}
`,
  },
  best: {
    zero: prog`
#include <iostream>

int main() {
    int best = 0;
    int n;
    while (std::cin >> n) {
        int best = 0;
        if (n > best) best = n;
    }
    std::cout << best << "\n";
}
`,
    last: prog`
#include <iostream>

int main() {
    int best = 0;
    int n;
    while (std::cin >> n) {
        best = n;
    }
    std::cout << best << "\n";
}
`,
  },
  highest: {
    own: prog`
#include <iostream>

int highest(int n) {
    // hand back the largest n of all calls so far
    return n;
}

int main() {
    int n;
    while (std::cin >> n) std::cout << highest(n) << "\n";
}
`,
    late: prog`
#include <iostream>

int highest(int n) {
    static int top = 0;
    int before = top;
    if (n > top) top = n;
    return before;
}

int main() {
    int n;
    while (std::cin >> n) std::cout << highest(n) << "\n";
}
`,
  },
  limit: {
    fifty: prog`
#include <iostream>

int limit = 50;

int above(int speed, int allowed) {
    return speed > allowed ? speed - allowed : 0;
}

int main() {
    int speed, school;
    std::cin >> speed >> school;
    if (school == 1) {
        // in this room the limit is 30
        std::cout << above(speed, limit) << "\n";
    } else {
        std::cout << above(speed, limit) << "\n";
    }
}
`,
    everywhere: prog`
#include <iostream>

int limit = 30;

int above(int speed, int allowed) {
    return speed > allowed ? speed - allowed : 0;
}

int main() {
    int speed, school;
    std::cin >> speed >> school;
    if (school == 1) {
        std::cout << above(speed, limit) << "\n";
    } else {
        std::cout << above(speed, limit) << "\n";
    }
}
`,
  },
}
export default slips
