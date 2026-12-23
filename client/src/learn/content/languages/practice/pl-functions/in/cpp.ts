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
      idiom: 'It is enough to try while `d * d <= k`. For a million that is 1,000 steps, not a million.',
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
      idiom: 'Small functions can be tried one by one. That makes the hard part easy to check.',
    },
  },
}
export default pack
