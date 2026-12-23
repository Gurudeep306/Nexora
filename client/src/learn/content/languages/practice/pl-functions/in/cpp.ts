import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    knob: {
      starter: prog`
#include <iostream>

int clamp(int x, int low, int high) {
    return x;   // not always
}

int main() {
    // This part reads x, low and high.
    int x, low, high;
    std::cin >> x >> low >> high;

    std::cout << clamp(x, low, high) << "\n";
}
`,
      idiom: 'It comes with C++17: `std::clamp(x, low, high)`.',
    },
    milestones: {
      starter: prog`
#include <iostream>

int distance(int x, int y) {
    return 0;   // your code here
}

int main() {
    // This part reads a, b and c.
    int a, b, c;
    std::cin >> a >> b >> c;

    std::cout << distance(a, b) << "\n";
}
`,
      idiom: '`std::abs(a - b)` does the same.',
    },
    primes: {
      starter: prog`
#include <iostream>

bool is_prime(int k) {
    return true;   // your code here
}

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    // your code here
    std::cout << n << "\n";
}
`,
      idiom: '`for (int d = 2; d * d <= k; d++)` is enough: 1,000 steps for a million, not a million.',
    },
    'day-number': {
      starter: prog`
#include <iostream>

int days_in(int month, int year) {
    return 30;   // your code here
}

int main() {
    // This part reads day, month and year.
    int day, month, year;
    std::cin >> day >> month >> year;

    // your code here
    std::cout << day + days_in(month, year) << "\n";
}
`,
      idiom: 'C++20 can take dates apart: `sys_days{…} - sys_days{…}` counts the days between two of them.',
    },
  },
}
export default pack
